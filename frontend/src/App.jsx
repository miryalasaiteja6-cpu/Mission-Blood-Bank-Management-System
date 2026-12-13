import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, AuthProvider } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { apiFetch } from './services/api';
import InventoryManagement from './components/InventoryManagement';

const DashboardCharts = lazy(() => import('./components/DashboardCharts'));
const ReportsCharts = lazy(() => import('./components/ReportsCharts'));
const emptyRequestForm = {
  patientName: '',
  age: '',
  hospitalName: '',
  hospitalContact: '',
  bloodGroup: 'O+',
  component: 'Packed Red Blood Cells',
  units: 1,
  requiredDate: '',
  emergencyLevel: 'Medium',
  doctor: ''
};

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </AuthProvider>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main className="page"><h2>Checking your sign-in...</h2></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function AppShell() {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState(() => {
    const savedColor = localStorage.getItem('bbms-background');
    return /^#[0-9a-f]{6}$/i.test(savedColor || '') ? savedColor : '#f5f1f1';
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--bg', backgroundColor);
    document.body.style.backgroundColor = backgroundColor;
    localStorage.setItem('bbms-background', backgroundColor);
  }, [backgroundColor]);

  const navItems = useMemo(() => [
    { path: '/', label: t('home') },
    { path: '/dashboard', label: t('dashboard') },
    { path: '/donors', label: t('donors') },
    { path: '/inventory', label: t('inventory') },
    { path: '/requests', label: t('requests') },
    { path: '/hospitals', label: t('hospitals') },
    { path: '/reports', label: t('reports') }
  ], [t]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-mark" aria-label="Blood drop">
            <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
              <path d="M12 2.25C9.15 6.1 5 10.37 5 14.25a7 7 0 1 0 14 0c0-3.88-4.15-8.15-7-12Z" />
              <path className="drop-highlight" d="M8.2 14.15c.18-1.6 1.5-3.48 2.75-5" />
            </svg>
          </div>
          <div>
            <div className="brand-name">Blood Bank IMS</div>
            <small>LifeLink Healthcare</small>
          </div>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="settings-wrap">
            <button
              type="button"
              className="btn btn-secondary settings-toggle"
              aria-expanded={settingsOpen}
              onClick={() => setSettingsOpen((open) => !open)}
            >
              <span aria-hidden="true">⚙</span> {t('settings')}
            </button>
            {settingsOpen && (
              <SettingsMenu
                user={user}
                language={language}
                setLanguage={setLanguage}
                backgroundColor={backgroundColor}
                setBackgroundColor={(color) => {
                  if (!/^#[0-9a-f]{6}$/i.test(color)) return;
                  document.documentElement.style.setProperty('--bg', color);
                  document.body.style.backgroundColor = color;
                  localStorage.setItem('bbms-background', color);
                  setBackgroundColor(color);
                }}
                t={t}
              />
            )}
          </div>
          {!user ? (
            <>
              <Link to="/login" className="btn btn-secondary">{t('login')}</Link>
              <Link to="/register" className="btn btn-primary">{t('register')}</Link>
            </>
          ) : (
            <>
              <span className="user-badge">
                {user.fullName || user.role}
              </span>
              <Link to="/reset-password" className="btn btn-secondary">{t('resetPassword')}</Link>
              <button type="button" className="btn btn-primary" onClick={handleLogout}>{t('logout')}</button>
            </>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ProtectedRoute><ResetPasswordPage /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/donors" element={<ProtectedRoute><DonorsPage /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
        <Route path="/requests" element={<ProtectedRoute><RequestsPage /></ProtectedRoute>} />
        <Route path="/hospitals" element={<ProtectedRoute><HospitalsPage /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
      </Routes>
    </>
  );
}

function SettingsMenu({ user, language, setLanguage, backgroundColor, setBackgroundColor, t }) {
  const fileInput = useRef(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleExport = async () => {
    setMessage('');
    setError('');
    try {
      const data = await apiFetch('/data/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `blood-bank-data-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(downloadUrl);
      setMessage(t('exportComplete'));
    } catch (requestError) {
      setError(`${t('dataError')}: ${requestError.message}`);
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage('');
    setError('');
    try {
      const data = JSON.parse(await file.text());
      const result = await apiFetch('/data/import', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      setMessage(`${t('importComplete')} ${result.inserted} added, ${result.skipped} skipped.`);
    } catch (requestError) {
      setError(`${t('dataError')}: ${requestError.message}`);
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="settings-menu">
      <div className="settings-section">
        <label htmlFor="language-select">{t('language')}</label>
        <select id="language-select" value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option value="en">English</option>
          <option value="te">తెలుగు (Telugu)</option>
        </select>
      </div>
      <div className="settings-section">
        <label htmlFor="background-color">{t('backgroundColor')}</label>
        <div className="color-control">
          <input
            id="background-color"
            type="color"
            value={backgroundColor}
            onChange={(event) => setBackgroundColor(event.target.value)}
            onInput={(event) => setBackgroundColor(event.currentTarget.value)}
          />
          <span>{backgroundColor.toUpperCase()}</span>
        </div>
        <div className="background-presets" aria-label={t('backgroundPresets')}>
          {[
            ['#f5f1f1', t('warm')],
            ['#f1f6fb', t('cool')],
            ['#eef7f0', t('mint')],
            ['#fff8e9', t('cream')]
          ].map(([color, label]) => (
            <button
              key={color}
              type="button"
              className={`background-swatch ${backgroundColor.toLowerCase() === color ? 'selected' : ''}`}
              style={{ '--swatch-color': color }}
              aria-label={label}
              title={label}
              onClick={() => setBackgroundColor(color)}
            />
          ))}
        </div>
      </div>
      {user?.role === 'admin' && (
        <div className="settings-section data-tools">
          <strong>{t('importExport')}</strong>
          <button type="button" className="btn btn-secondary" onClick={handleExport}>{t('exportData')}</button>
          <button type="button" className="btn btn-primary" onClick={() => fileInput.current?.click()}>{t('importData')}</button>
          <input ref={fileInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={handleImport} />
          <small>{t('importHint')}</small>
          {message && <small className="settings-message" role="status">{message}</small>}
          {error && <small className="settings-error" role="alert">{error}</small>}
        </div>
      )}
    </div>
  );
}

function HeroMetrics({ stats, t }) {
  const cards = [
    { label: t('registeredDonors'), value: stats?.totalDonors ?? 0 },
    { label: t('donationsReceived'), value: stats?.totalDonations ?? 0 },
    { label: t('bloodUnits'), value: stats?.totalBloodUnits ?? 0 },
    { label: t('partnerHospitals'), value: stats?.registeredHospitals ?? 0 }
  ];

  return (
    <div className="hero-metrics">
      {cards.map((card) => (
        <div key={card.label} className="metric-card">
          <span>{card.label}</span>
          <strong>{card.value}</strong>
        </div>
      ))}
    </div>
  );
}

function HomePage() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/public/summary')
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, []);

  return (
    <main className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">{t('reliableAccess')}</span>
          <h1>{t('donateSaveLives')}</h1>
          <p>{t('homeIntro')}</p>
          {error && <div className="alert error" role="alert">{error}</div>}
          <div className="cta-row">
            <Link to="/reports" className="btn btn-primary">{t('findBlood')}</Link>
            <Link to="/register" className="btn btn-secondary">{t('becomeDonor')}</Link>
          </div>
          <HeroMetrics stats={stats} t={t} />
        </div>

        <div className="hero-panel">
          <div className="mini-card">
            <h3>{t('bloodAvailability')}</h3>
            <ul>
              {stats?.inventoryByGroup?.length
                ? stats.inventoryByGroup.map((item) => <li key={item.bloodGroup}>{item.bloodGroup}: {item.available} {t('units')}</li>)
                : <li>{t('noRecords')}</li>}
            </ul>
          </div>
        </div>
      </section>

      <section className="info-grid">
        <div className="feature-block">
          <h3>{t('aboutUs')}</h3>
          <p>{t('aboutText')}</p>
        </div>
        <div className="feature-block">
          <h3>{t('availableBlood')}</h3>
          <p>{t('availableBloodText')}</p>
        </div>
        <div className="feature-block">
          <h3>{t('findDonors')}</h3>
          <p>{t('findDonorsText')}</p>
        </div>
      </section>

      <section className="section-grid">
        <div className="panel">
          <h3>{t('donationProcess')}</h3>
          <ol className="timeline">
            <li>{t('screening')}</li>
            <li>{t('donationCenter')}</li>
            <li>{t('safeCollection')}</li>
            <li>{t('emergencyMatching')}</li>
          </ol>
        </div>

        <div className="panel">
          <h3>{t('donationAwareness')}</h3>
          <p>{t('donationAwarenessText')}</p>
        </div>
      </section>
    </main>
  );
}

function LoginPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <h2>{t('loginTitle')}</h2>
        {location.state?.from && <div className="alert">Sign in to continue to {location.state.from.pathname}.</div>}
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleSubmit} className="stack-form">
          <label>
            {t('email')}
            <input type="email" name="email" autoComplete="username" required value={form.email} onChange={handleChange} />
          </label>
          <label>
            {t('password')}
            <input type="password" name="password" autoComplete="current-password" required value={form.password} onChange={handleChange} />
          </label>
          <button type="submit" className="btn btn-primary full-width">{t('signIn')}</button>
        </form>
        <p className="auth-footnote">{t('passwordResetSignInNote')}</p>
      </div>
    </main>
  );
}

function RegisterPage() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    dateOfBirth: '',
    gender: 'Female',
    bloodGroup: 'A+',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    role: 'donor'
  });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await register(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-card wide">
        <h2>{t('createAccount')}</h2>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={handleSubmit} className="stack-form grid-two">
          <label>{t('fullName')}<input name="fullName" autoComplete="name" required value={form.fullName} onChange={handleChange} /></label>
          <label>{t('email')}<input type="email" name="email" autoComplete="email" required value={form.email} onChange={handleChange} /></label>
          <label>{t('mobile')}<input type="tel" name="mobile" autoComplete="tel" required value={form.mobile} onChange={handleChange} /></label>
          <label>{t('password')}<input type="password" name="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={handleChange} /></label>
          <label>{t('role')}<select name="role" required value={form.role} onChange={(event) => { handleChange(event); setError(''); }}>
            <option value="donor">{t('donorRole')}</option>
            <option value="patient">{t('patientRole')}</option>
            <option value="doctor">{t('doctorRole')}</option>
            <option value="admin">{t('adminRole')}</option>
          </select></label>
          <label>{t('dateOfBirth')}<input type="date" name="dateOfBirth" required value={form.dateOfBirth} onChange={handleChange} /></label>
          <label>{t('gender')}<select name="gender" value={form.gender} onChange={handleChange}><option value="Female">{language === 'te' ? 'స్త్రీ' : 'Female'}</option><option value="Male">{language === 'te' ? 'పురుషుడు' : 'Male'}</option><option value="Other">{language === 'te' ? 'ఇతర' : 'Other'}</option></select></label>
          <label>{t('bloodGroup')}<select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></label>
          <label className="span-two">{t('address')}<input name="address" autoComplete="street-address" required value={form.address} onChange={handleChange} /></label>
          <label>{t('city')}<input name="city" autoComplete="address-level2" required value={form.city} onChange={handleChange} /></label>
          <label>{t('state')}<input name="state" autoComplete="address-level1" required value={form.state} onChange={handleChange} /></label>
          <label>{t('pinCode')}<input name="pinCode" autoComplete="postal-code" required value={form.pinCode} onChange={handleChange} /></label>
          <button type="submit" className="btn btn-primary full-width span-two">{t('register')}</button>
        </form>
      </div>
    </main>
  );
}

function ResetPasswordPage() {
  const { t } = useLanguage();
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (form.newPassword !== form.confirmPassword) {
      setError(t('passwordsDoNotMatch'));
      return;
    }

    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess(t('passwordChanged'));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <h2>{t('resetPassword')}</h2>
        <p className="auth-footnote">{t('passwordResetSignInNote')}</p>
        {error && <div className="alert error" role="alert">{error}</div>}
        {success && <div className="alert success" role="status">{success}</div>}
        <form onSubmit={handleSubmit} className="stack-form">
          <label>{t('currentPassword')}<input type="password" autoComplete="current-password" required value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} /></label>
          <label>{t('newPassword')}<input type="password" autoComplete="new-password" minLength="8" required value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} /></label>
          <label>{t('confirmPassword')}<input type="password" autoComplete="new-password" minLength="8" required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} /></label>
          <button type="submit" className="btn btn-primary full-width">{t('saveChanges')}</button>
        </form>
      </div>
    </main>
  );
}

function DashboardPage() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const today = useMemo(() => new Intl.DateTimeFormat(language === 'te' ? 'te-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date()), [language]);
  const doctors = useMemo(() => ['Venkatesh Sir', 'Priyavardhana', 'Manohar', 'Lokesh'], []);

  useEffect(() => {
    apiFetch('/dashboard')
      .then((payload) => setData(payload))
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (error) {
    return <main className="page"><div className="alert error">{t('dashboardError')}: {error}</div></main>;
  }

  if (!data) return <main className="page"><h2>{t('loading')}</h2></main>;

  const adminName = user?.fullName || 'Team member';

  return (
    <main className="page dashboard">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">{t('operations')}</span>
          <h1>{t('welcome')}, {adminName}</h1>
          <p>{t('dashboardSubtitle')}</p>
        </div>
        <div className="dashboard-welcome-side">
          <span>{today}</span>
          <Link to="/requests" className="btn dashboard-action">{t('reviewRequests')} <span aria-hidden="true">→</span></Link>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard label={t('registeredDonors')} value={data.totalDonors} icon="D" tone="red" />
        <StatCard label={t('donationsReceived')} value={data.totalDonations} icon="+" tone="rose" />
        <StatCard label={t('bloodUnits')} value={data.totalBloodUnits} icon="B" tone="plum" />
        <StatCard label={t('pendingRequests')} value={data.pendingRequests} icon="!" tone="amber" />
        <StatCard label={t('approvedRequests')} value={data.approvedRequests} icon="✓" tone="green" />
        <StatCard label={t('partnerHospitals')} value={data.registeredHospitals} icon="H" tone="blue" />
      </div>

      <div className="chart-grid">
        <Suspense fallback={<div className="panel chart-panel">{t('loadingCharts')}</div>}>
          <DashboardCharts data={data} t={t} />
        </Suspense>

        <div className="panel">
          <h3>{t('notifications')}</h3>
          <ul className="simple-list">
            {data.notifications?.map((notification) => (
              <li key={notification.id}>
                <span>{notification.title}</span>
                <small>{notification.message}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="list-grid">
        <div className="panel">
          <div className="panel-heading">
            <div><span className="panel-kicker">{t('latestActivity')}</span><h3>{t('recentDonations')}</h3></div>
            <Link to="/donors" className="text-link">{t('viewDonors')}</Link>
          </div>
          <ul className="simple-list">
            {data.recentDonations.map((donation) => (
              <li key={donation.id}><span>{donation.donorName}</span><span>{donation.bloodGroup}</span></li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div><span className="panel-kicker">{t('needsAttention')}</span><h3>{t('lowStockAlerts')}</h3></div>
            <Link to="/inventory" className="text-link">{t('openInventory')}</Link>
          </div>
          <ul className="simple-list">
            {data.lowStockAlerts.map((item) => (
              <li key={item.id}><span>{item.bloodGroup}</span><span>{item.units} units</span></li>
            ))}
          </ul>
        </div>
      </div>

      <section className="panel doctors-panel">
        <div className="panel-heading">
          <div><span className="panel-kicker">{t('careTeam')}</span><h3>{t('doctors')}</h3></div>
          <span className="team-count">{doctors.length} {t('teamMembers')}</span>
        </div>
        <div className="doctor-list">
          {doctors.map((doctor, index) => (
            <div className="doctor-card" key={doctor}>
              <span className={`doctor-avatar doctor-avatar-${index + 1}`}>{doctor.charAt(0)}</span>
              <span><strong>{doctor === 'Venkatesh Sir' ? doctor : `Dr. ${doctor}`}</strong><small>{t('medicalTeam')}</small></span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value, icon, tone }) {
  return (
    <div className="stat-card dashboard-stat-card">
      <span className={`stat-icon ${tone}`}>{icon}</span>
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function DonorsPage() {
  const { t } = useLanguage();
  const [donors, setDonors] = useState([]);
  const [filters, setFilters] = useState({ bloodGroup: '', city: '', status: '' });

  const loadDonors = () => {
    apiFetch('/donors')
      .then((payload) => setDonors(payload))
      .catch((error) => console.error(error));
  };

  useEffect(() => { loadDonors(); }, []);

  const filteredDonors = useMemo(() => donors.filter((donor) => {
    const matchBlood = !filters.bloodGroup || donor.bloodGroup === filters.bloodGroup;
    const matchCity = !filters.city || donor.city.toLowerCase().includes(filters.city.toLowerCase());
    const matchStatus = !filters.status || donor.status === filters.status;
    return matchBlood && matchCity && matchStatus;
  }), [donors, filters]);

  const handleFilterChange = (event) => {
    setFilters((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  return (
    <main className="page">
      <div className="section-head">
        <h1>{t('donorManagement')}</h1>
      </div>

      <div className="panel filter-panel">
        <h3>{t('searchFilter')}</h3>
        <div className="stack-form grid-two">
          <label>{t('bloodGroup')}<select name="bloodGroup" value={filters.bloodGroup} onChange={handleFilterChange}>
            <option value="">{t('all')}</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
          </select></label>
          <label>{t('city')}<input name="city" value={filters.city} onChange={handleFilterChange} /></label>
          <label>{t('status')}<select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">{t('all')}</option><option value="Available">{t('available')}</option><option value="Unavailable">{t('unavailable')}</option>
          </select></label>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr><th>ID</th><th>{t('name')}</th><th>{t('blood')}</th><th>{t('city')}</th><th>{t('status')}</th><th>{t('eligibility')}</th></tr>
          </thead>
          <tbody>
            {filteredDonors.map((donor) => (
              <tr key={donor.id}>
                <td>{donor.id}</td>
                <td>{donor.name}</td>
                <td>{donor.bloodGroup}</td>
                <td>{donor.city}</td>
                <td>{donor.status === 'Available' ? t('available') : t('unavailable')}</td>
                <td>{donor.eligible ? t('eligible') : t('notEligible')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function InventoryPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <main className="page">
      <h1>{t('inventoryManagement')}</h1>
      <InventoryManagement t={t} role={user?.role} />
    </main>
  );
}

function RequestsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'staff';
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(emptyRequestForm);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadRequests = async () => {
    try {
      setRequests(await apiFetch('/requests'));
      setError('');
    } catch (requestError) {
      setError(`${t('managementLoadError')}: ${requestError.message}`);
    }
  };

  useEffect(() => { loadRequests(); }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiFetch('/requests', {
        method: 'POST',
        body: JSON.stringify({ ...form, age: Number(form.age), units: Number(form.units) })
      });
      setForm(emptyRequestForm);
      setNotice(t('recordSaved'));
      await loadRequests();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  const updateStatus = async (id, status) => {
    setError('');
    setNotice('');
    try {
      await apiFetch(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setNotice(t('recordSaved'));
      await loadRequests();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  return (
    <main className="page">
      <h1>{t('requestManagement')}</h1>
      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      <div className="panel form-panel">
        <h3>{t('submitRequest')}</h3>
        <form onSubmit={handleSubmit} className="stack-form grid-two">
          <label>{t('patientName')}<input required name="patientName" value={form.patientName} onChange={handleChange} /></label>
          <label>{t('age')}<input required min="1" max="120" name="age" type="number" value={form.age} onChange={handleChange} /></label>
          <label>{t('hospitalName')}<input required name="hospitalName" value={form.hospitalName} onChange={handleChange} /></label>
          <label>{t('hospitalContact')}<input required name="hospitalContact" value={form.hospitalContact} onChange={handleChange} /></label>
          <label>{t('bloodGroup')}<select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option><option>O+</option><option>O-</option></select></label>
          <label>{t('component')}<select name="component" value={form.component} onChange={handleChange}><option value="Whole Blood">{t('wholeBlood')}</option><option value="Packed Red Blood Cells">{t('packedRbc')}</option><option value="Platelets">{t('platelets')}</option><option value="Plasma">{t('plasma')}</option></select></label>
          <label>{t('units')}<input required min="1" name="units" type="number" value={form.units} onChange={handleChange} /></label>
          <label>{t('requiredDate')}<input required name="requiredDate" type="date" value={form.requiredDate} onChange={handleChange} /></label>
          <label>{t('emergencyLevel')}<select name="emergencyLevel" value={form.emergencyLevel} onChange={handleChange}><option value="Low">{t('low')}</option><option value="Medium">{t('medium')}</option><option value="High">{t('high')}</option></select></label>
          <label>{t('doctorInfo')}<input name="doctor" value={form.doctor} onChange={handleChange} /></label>
          <button type="submit" className="btn btn-primary full-width span-two">{t('submitRequest')}</button>
        </form>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr><th>{t('patient')}</th><th>{t('hospital')}</th><th>{t('blood')}</th><th>{t('units')}</th><th>{t('status')}</th><th>{t('actions')}</th></tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>{request.patientName}</td>
                <td>{request.hospitalName}</td>
                <td>{request.bloodGroup}</td>
                <td>{request.units}</td>
                <td>{request.status === 'Pending' ? t('pending') : request.status === 'Under Review' ? t('underReview') : request.status === 'Approved' ? t('approved') : request.status === 'Reserved' ? t('reservedStatus') : request.status === 'Issued' ? t('issued') : request.status}</td>
                <td>
                  <div className="inline-actions">
                    {canManage && <>
                      <button type="button" className="btn btn-secondary" onClick={() => updateStatus(request.id, 'Approved')}>{t('approve')}</button>
                      <button type="button" className="btn btn-primary" onClick={() => updateStatus(request.id, 'Reserved')}>{t('reserve')}</button>
                    </>}
                  </div>
                </td>
              </tr>
            ))}
            {!requests.length && <tr><td colSpan="6">{t('noRecords')}</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function HospitalsPage() {
  const { t } = useLanguage();
  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/hospitals')
      .then((payload) => setHospitals(payload))
      .catch((requestError) => setError(requestError.message));
  }, []);

  return (
    <main className="page">
      <h1>{t('hospitals')}</h1>
      {error && <div className="alert error" role="alert">{t('managementLoadError')}: {error}</div>}
      <div className="card-grid">
        {hospitals.map((hospital) => (
          <div key={hospital.id} className="info-card">
            <h3>{hospital.name}</h3>
            <p>{hospital.city}</p>
            <p>{hospital.contactPerson}</p>
            <p>{hospital.phone}</p>
            <p>{hospital.address}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

function ReportsPage() {
  const { t } = useLanguage();
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/reports')
      .then((payload) => setReports(payload))
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (error) return <main className="page"><h1>{t('reportsAnalytics')}</h1><div className="alert error" role="alert">{t('managementLoadError')}: {error}</div></main>;
  if (!reports) return <main className="page"><h1>{t('loading')}</h1></main>;

  const reportData = {
    labels: reports.daily.map((entry) => entry.date),
    datasets: [{
      label: t('dailyDonations'),
      data: reports.daily.map((entry) => entry.donations),
      backgroundColor: '#d32f2f'
    }]
  };

  const donut = {
    labels: reports.inventorySummary.map((entry) => entry.bloodGroup),
    datasets: [{
      data: reports.inventorySummary.map((entry) => entry.available),
      backgroundColor: ['#d32f2f', '#ef5350', '#f48fb1', '#ffab91', '#b39ddb', '#90caf9', '#80cbc4', '#aed581']
    }]
  };

  return (
    <main className="page">
      <h1>{t('reportsAnalytics')}</h1>
      <div className="chart-grid">
        <Suspense fallback={<div className="panel chart-panel">{t('loading')}</div>}>
          <ReportsCharts reportData={reportData} inventoryData={donut} t={t} />
        </Suspense>
      </div>

      <div className="panel">
        <h3>{t('summary')}</h3>
        <ul className="simple-list">
          {reports.inventorySummary.map((item) => (
            <li key={item.bloodGroup}><span>{item.bloodGroup}</span><span>{item.available} {t('availableUnits')}</span></li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default App;
