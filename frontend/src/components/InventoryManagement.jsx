import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

const emptyDonor = { name: '', bloodGroup: 'O+', city: '', status: 'Available' };
const emptyInventory = {
  bloodGroup: 'O+',
  units: 1,
  reserved: 0,
  expiryDate: '',
  storageLocation: '',
  component: 'Whole Blood',
  status: 'Healthy'
};
const emptyRequest = {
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
const emptyAccount = {
  fullName: '',
  email: '',
  mobile: '',
  password: '',
  role: 'donor',
  bloodGroup: 'O+'
};

function downloadCsv(filename, rows, columns) {
  const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [
    columns.map(([, label]) => quote(label)).join(','),
    ...rows.map((row) => columns.map(([key]) => quote(row[key])).join(','))
  ].join('\r\n');
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function InventoryManagement({ t, role }) {
  const canManage = role === 'admin' || role === 'staff';
  const isAdmin = role === 'admin';
  const [donors, setDonors] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [donorForm, setDonorForm] = useState(emptyDonor);
  const [inventoryForm, setInventoryForm] = useState(emptyInventory);
  const [requestForm, setRequestForm] = useState(emptyRequest);
  const [accountForm, setAccountForm] = useState(emptyAccount);
  const [editingDonor, setEditingDonor] = useState(null);
  const [editingInventory, setEditingInventory] = useState(null);
  const [editingRequest, setEditingRequest] = useState(null);
  const [editingAccount, setEditingAccount] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [donorData, inventoryData, requestData, userData] = await Promise.all([
        apiFetch('/donors'),
        apiFetch('/inventory'),
        apiFetch('/requests'),
        isAdmin ? apiFetch('/users') : Promise.resolve([])
      ]);
      setDonors(donorData);
      setInventory(inventoryData);
      setRequests(requestData);
      setUsers(userData);
      setError('');
    } catch (requestError) {
      setError(`${t('managementLoadError')}: ${requestError.message}`);
    }
  }, [isAdmin, t]);

  useEffect(() => { loadData(); }, [loadData]);

  const submitDonor = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const payload = {
        ...donorForm,
        phone: donorForm.phone || '+91 9000000000',
        email: donorForm.email || `${donorForm.name.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
        address: donorForm.address || donorForm.city,
        district: donorForm.city,
        pincode: donorForm.pincode || '',
        weight: Number(donorForm.weight) || 0,
        lastDonationDate: donorForm.lastDonationDate || '',
        eligible: donorForm.eligible ?? true
      };
      if (editingDonor) {
        await apiFetch(`/donors/${encodeURIComponent(editingDonor)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        await apiFetch('/donors', { method: 'POST', body: JSON.stringify(payload) });
      }
      setDonorForm(emptyDonor);
      setEditingDonor(null);
      setNotice(t('recordSaved'));
      await loadData();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  const editDonor = (donor) => {
    setEditingDonor(donor.id);
    setDonorForm({
      name: donor.name || '',
      bloodGroup: donor.bloodGroup || 'O+',
      city: donor.city || '',
      status: donor.status || 'Available',
      phone: donor.phone || '',
      email: donor.email || '',
      address: donor.address || '',
      pincode: donor.pincode || '',
      weight: donor.weight || '',
      lastDonationDate: donor.lastDonationDate || '',
      eligible: donor.eligible ?? true
    });
  };

  const deleteDonor = async (donor) => {
    if (!window.confirm(`${t('confirmDelete')} ${donor.name}?`)) return;
    setError('');
    try {
      await apiFetch(`/donors/${encodeURIComponent(donor.id)}`, { method: 'DELETE' });
      setNotice(t('recordDeleted'));
      await loadData();
    } catch (requestError) {
      setError(`${t('deleteFailed')}: ${requestError.message}`);
    }
  };

  const submitInventory = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const payload = { ...inventoryForm, units: Number(inventoryForm.units), reserved: Number(inventoryForm.reserved) || 0 };
      await apiFetch(editingInventory ? `/inventory/${encodeURIComponent(editingInventory)}` : '/inventory', {
        method: editingInventory ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      setInventoryForm(emptyInventory);
      setEditingInventory(null);
      setNotice(t('recordSaved'));
      await loadData();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  const editInventory = (item) => {
    setEditingInventory(item.id);
    setInventoryForm({
      bloodGroup: item.bloodGroup || 'O+',
      units: item.units ?? 1,
      reserved: item.reserved ?? 0,
      expiryDate: item.expiryDate || '',
      storageLocation: item.storageLocation || '',
      component: item.component || 'Whole Blood',
      status: item.status || 'Healthy'
    });
  };

  const deleteInventory = async (item) => {
    if (!window.confirm(`${t('confirmDelete')} ${item.bloodGroup} ${t('bloodGroup')}?`)) return;
    setError('');
    try {
      await apiFetch(`/inventory/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      setNotice(t('recordDeleted'));
      await loadData();
    } catch (requestError) {
      setError(`${t('deleteFailed')}: ${requestError.message}`);
    }
  };

  const updateRequest = async (request, status) => {
    setError('');
    setNotice('');
    try {
      await apiFetch(`/requests/${encodeURIComponent(request.id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setNotice(t('recordSaved'));
      await loadData();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  const deleteRequest = async (request) => {
    if (!window.confirm(`${t('confirmDelete')} ${request.patientName}?`)) return;
    setError('');
    try {
      await apiFetch(`/requests/${encodeURIComponent(request.id)}`, { method: 'DELETE' });
      setNotice(t('recordDeleted'));
      await loadData();
    } catch (requestError) {
      setError(`${t('deleteFailed')}: ${requestError.message}`);
    }
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const payload = {
        ...requestForm,
        age: Number(requestForm.age),
        units: Number(requestForm.units)
      };
      await apiFetch(editingRequest ? `/requests/${encodeURIComponent(editingRequest)}` : '/requests', {
        method: editingRequest ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      setRequestForm(emptyRequest);
      setEditingRequest(null);
      setNotice(t('recordSaved'));
      await loadData();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  const editRequest = (request) => {
    setEditingRequest(request.id);
    setRequestForm({
      patientName: request.patientName || '',
      age: request.age || '',
      hospitalName: request.hospitalName || '',
      hospitalContact: request.hospitalContact || '',
      bloodGroup: request.bloodGroup || 'O+',
      component: request.component || 'Packed Red Blood Cells',
      units: request.units ?? 1,
      requiredDate: request.requiredDate || '',
      emergencyLevel: request.emergencyLevel || 'Medium',
      doctor: request.doctor || ''
    });
  };

  const submitAccount = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const payload = { ...accountForm };
      if (editingAccount && !payload.password) delete payload.password;
      await apiFetch(editingAccount ? `/users/${encodeURIComponent(editingAccount)}` : '/users', {
        method: editingAccount ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      setAccountForm(emptyAccount);
      setEditingAccount(null);
      setNotice(t('recordSaved'));
      await loadData();
    } catch (requestError) {
      setError(`${t('saveFailed')}: ${requestError.message}`);
    }
  };

  const editAccount = (account) => {
    setEditingAccount(account.id);
    setAccountForm({
      fullName: account.fullName || '',
      email: account.email || '',
      mobile: account.mobile || '',
      password: '',
      role: account.role || 'donor',
      bloodGroup: account.bloodGroup || 'O+'
    });
  };

  const deleteAccount = async (account) => {
    if (!window.confirm(`${t('confirmDelete')} ${account.fullName}?`)) return;
    setError('');
    try {
      await apiFetch(`/users/${encodeURIComponent(account.id)}`, { method: 'DELETE' });
      setNotice(t('recordDeleted'));
      await loadData();
    } catch (requestError) {
      setError(`${t('deleteFailed')}: ${requestError.message}`);
    }
  };

  return (
    <section className="inventory-admin panel">
      <div className="inventory-admin-heading">
        <div>
          <span className="panel-kicker">{t('inventory')}</span>
          <h2>{t('manageDonorsAndBlood')}</h2>
          <p className="inventory-guide">{t(isAdmin ? 'inventoryGuide' : canManage ? 'inventoryStaffGuide' : 'inventoryReadOnlyGuide')}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadData}>{t('refresh')}</button>
      </div>
      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      <div className="home-management-grid">
        <div className="management-section">
          <div className="management-heading">
            <h3>{isAdmin && editingDonor ? t('editDonor') : t('donors')}</h3>
            {isAdmin && <button type="button" className="btn btn-secondary" onClick={() => downloadCsv('blood-bank-donors.csv', donors, [
              ['id', t('id')], ['name', t('name')], ['bloodGroup', t('bloodGroup')], ['city', t('city')], ['status', t('status')]
            ])}>{t('generateDonorTable')}</button>}
          </div>
          {canManage && <form className="management-form" onSubmit={submitDonor}>
            <label>{t('name')}<input required value={donorForm.name} onChange={(event) => setDonorForm({ ...donorForm, name: event.target.value })} /></label>
            <label>{t('bloodGroup')}<select value={donorForm.bloodGroup} onChange={(event) => setDonorForm({ ...donorForm, bloodGroup: event.target.value })}>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
            </select></label>
            <label>{t('city')}<input required value={donorForm.city} onChange={(event) => setDonorForm({ ...donorForm, city: event.target.value })} /></label>
            <label>{t('status')}<select value={donorForm.status} onChange={(event) => setDonorForm({ ...donorForm, status: event.target.value })}>
              <option value="Available">{t('available')}</option><option value="Unavailable">{t('unavailable')}</option>
            </select></label>
            <div className="management-form-actions">
              <button className="btn btn-primary" type="submit">{editingDonor ? t('saveChanges') : t('addDonor')}</button>
              {editingDonor && <button className="btn btn-secondary" type="button" onClick={() => { setEditingDonor(null); setDonorForm(emptyDonor); }}>{t('cancel')}</button>}
            </div>
          </form>}
          <div className="table-card management-table">
            <table>
              <thead><tr><th>{t('id')}</th><th>{t('name')}</th><th>{t('bloodGroup')}</th><th>{t('city')}</th><th>{t('actions')}</th></tr></thead>
              <tbody>
                {donors.map((donor) => (
                  <tr key={donor.id}>
                    <td>{donor.id}</td><td>{donor.name}</td><td>{donor.bloodGroup}</td><td>{donor.city}</td>
                    <td><div className="inline-actions">
                      {isAdmin && <>
                        <button type="button" className="btn btn-secondary" onClick={() => editDonor(donor)}>{t('edit')}</button>
                        <button type="button" className="btn btn-danger" onClick={() => deleteDonor(donor)}>{t('delete')}</button>
                      </>}
                    </div></td>
                  </tr>
                ))}
                {!donors.length && <tr><td colSpan="5">{t('noRecords')}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="management-section">
          <div className="management-heading">
            <h3>{editingInventory ? t('editBloodStock') : t('manageBloodStock')}</h3>
            {isAdmin && <button type="button" className="btn btn-secondary" onClick={() => downloadCsv('blood-bank-inventory.csv', inventory, [
              ['id', t('id')], ['bloodGroup', t('bloodGroup')], ['units', t('units')], ['reserved', t('reserved')], ['expiryDate', t('expiryDate')], ['component', t('component')], ['status', t('status')]
            ])}>{t('generateInventoryTable')}</button>}
          </div>
          {canManage && <form className="management-form" onSubmit={submitInventory}>
            <label>{t('bloodGroup')}<select value={inventoryForm.bloodGroup} onChange={(event) => setInventoryForm({ ...inventoryForm, bloodGroup: event.target.value })}>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
            </select></label>
            <label>{t('units')}<input required min="0" type="number" value={inventoryForm.units} onChange={(event) => setInventoryForm({ ...inventoryForm, units: event.target.value })} /></label>
            <label>{t('expiryDate')}<input type="date" value={inventoryForm.expiryDate} onChange={(event) => setInventoryForm({ ...inventoryForm, expiryDate: event.target.value })} /></label>
            <label>{t('component')}<select value={inventoryForm.component} onChange={(event) => setInventoryForm({ ...inventoryForm, component: event.target.value })}>
              <option>Whole Blood</option><option>Packed Red Blood Cells</option><option>Platelets</option><option>Plasma</option>
            </select></label>
            <label>{t('storageLocation')}<input value={inventoryForm.storageLocation} onChange={(event) => setInventoryForm({ ...inventoryForm, storageLocation: event.target.value })} /></label>
            <div className="management-form-actions">
              <button className="btn btn-primary" type="submit">{editingInventory ? t('saveChanges') : t('addStock')}</button>
              {editingInventory && <button className="btn btn-secondary" type="button" onClick={() => { setEditingInventory(null); setInventoryForm(emptyInventory); }}>{t('cancel')}</button>}
            </div>
          </form>}
          <div className="table-card management-table">
            <table>
              <thead><tr><th>{t('id')}</th><th>{t('bloodGroup')}</th><th>{t('units')}</th><th>{t('expiryDate')}</th><th>{t('actions')}</th></tr></thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td><td>{item.bloodGroup}</td><td>{item.units}</td><td>{item.expiryDate}</td>
                    <td><div className="inline-actions">
                      {isAdmin && <>
                        <button type="button" className="btn btn-secondary" onClick={() => editInventory(item)}>{t('edit')}</button>
                        <button type="button" className="btn btn-danger" onClick={() => deleteInventory(item)}>{t('delete')}</button>
                      </>}
                    </div></td>
                  </tr>
                ))}
                {!inventory.length && <tr><td colSpan="5">{t('noRecords')}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="management-section request-management-section">
        <div className="management-heading">
          <div><span className="panel-kicker">{t('needsAttention')}</span><h3>{t('manageBloodRequests')}</h3></div>
          {isAdmin && <button type="button" className="btn btn-secondary" onClick={() => downloadCsv('blood-bank-requests.csv', requests, [
            ['id', t('id')], ['patientName', t('patient')], ['hospitalName', t('hospital')], ['bloodGroup', t('bloodGroup')], ['units', t('units')], ['status', t('status')]
          ])}>{t('generateRequestTable')}</button>}
        </div>
        <form className="management-form request-entry-form" onSubmit={submitRequest}>
          <label>{t('patientName')}<input required value={requestForm.patientName} onChange={(event) => setRequestForm({ ...requestForm, patientName: event.target.value })} /></label>
          <label>{t('age')}<input required min="1" type="number" value={requestForm.age} onChange={(event) => setRequestForm({ ...requestForm, age: event.target.value })} /></label>
          <label>{t('hospitalName')}<input required value={requestForm.hospitalName} onChange={(event) => setRequestForm({ ...requestForm, hospitalName: event.target.value })} /></label>
          <label>{t('hospitalContact')}<input required value={requestForm.hospitalContact} onChange={(event) => setRequestForm({ ...requestForm, hospitalContact: event.target.value })} /></label>
          <label>{t('bloodGroup')}<select value={requestForm.bloodGroup} onChange={(event) => setRequestForm({ ...requestForm, bloodGroup: event.target.value })}>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
          </select></label>
          <label>{t('component')}<select value={requestForm.component} onChange={(event) => setRequestForm({ ...requestForm, component: event.target.value })}>
            <option>Whole Blood</option><option>Packed Red Blood Cells</option><option>Platelets</option><option>Plasma</option>
          </select></label>
          <label>{t('units')}<input required min="1" type="number" value={requestForm.units} onChange={(event) => setRequestForm({ ...requestForm, units: event.target.value })} /></label>
          <label>{t('requiredDate')}<input required type="date" value={requestForm.requiredDate} onChange={(event) => setRequestForm({ ...requestForm, requiredDate: event.target.value })} /></label>
          <label>{t('emergencyLevel')}<select value={requestForm.emergencyLevel} onChange={(event) => setRequestForm({ ...requestForm, emergencyLevel: event.target.value })}>
            <option value="Low">{t('low')}</option><option value="Medium">{t('medium')}</option><option value="High">{t('high')}</option>
          </select></label>
          <label>{t('doctorInfo')}<input value={requestForm.doctor} onChange={(event) => setRequestForm({ ...requestForm, doctor: event.target.value })} /></label>
          <div className="management-form-actions span-two">
            <button className="btn btn-primary" type="submit">{editingRequest ? t('saveChanges') : t('addRequest')}</button>
            {editingRequest && <button className="btn btn-secondary" type="button" onClick={() => { setEditingRequest(null); setRequestForm(emptyRequest); }}>{t('cancel')}</button>}
          </div>
        </form>
        <div className="table-card management-table">
          <table>
            <thead><tr><th>{t('id')}</th><th>{t('patient')}</th><th>{t('hospital')}</th><th>{t('bloodGroup')}</th><th>{t('units')}</th><th>{t('status')}</th><th>{t('actions')}</th></tr></thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>{request.id}</td>
                  <td>{request.patientName}</td>
                  <td>{request.hospitalName}</td>
                  <td>{request.bloodGroup}</td>
                  <td>{request.units}</td>
                  <td>{request.status}</td>
                  <td><div className="inline-actions">
                    {canManage && <>
                      <button type="button" className="btn btn-secondary" onClick={() => updateRequest(request, 'Approved')}>{t('approve')}</button>
                      <button type="button" className="btn btn-primary" onClick={() => updateRequest(request, 'Reserved')}>{t('reserve')}</button>
                    </>}
                    {isAdmin && <>
                      <button type="button" className="btn btn-secondary" onClick={() => editRequest(request)}>{t('edit')}</button>
                      <button type="button" className="btn btn-danger" onClick={() => deleteRequest(request)}>{t('delete')}</button>
                    </>}
                  </div></td>
                </tr>
              ))}
              {!requests.length && <tr><td colSpan="7">{t('noRecords')}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {isAdmin && <div className="management-section request-management-section">
        <div className="management-heading">
          <div><span className="panel-kicker">{t('adminTools')}</span><h3>{t('accountManagement')}</h3></div>
          <span>{t('accountManagementNote')}</span>
        </div>
        <form className="management-form" onSubmit={submitAccount}>
          <label>{t('fullName')}<input required value={accountForm.fullName} onChange={(event) => setAccountForm({ ...accountForm, fullName: event.target.value })} /></label>
          <label>{t('email')}<input required type="email" value={accountForm.email} onChange={(event) => setAccountForm({ ...accountForm, email: event.target.value })} /></label>
          <label>{t('mobile')}<input required value={accountForm.mobile} onChange={(event) => setAccountForm({ ...accountForm, mobile: event.target.value })} /></label>
          <label>{t('role')}<select value={accountForm.role} onChange={(event) => setAccountForm({ ...accountForm, role: event.target.value })}>
            <option value="admin">{t('adminRole')}</option><option value="doctor">{t('doctorRole')}</option><option value="patient">{t('patientRole')}</option><option value="donor">{t('donorRole')}</option><option value="staff">{t('staffRole')}</option>
          </select></label>
          <label>{t('bloodGroup')}<select value={accountForm.bloodGroup} onChange={(event) => setAccountForm({ ...accountForm, bloodGroup: event.target.value })}>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
          </select></label>
          <label>{t('password')}<input type="password" autoComplete="new-password" minLength="8" required={!editingAccount} value={accountForm.password} onChange={(event) => setAccountForm({ ...accountForm, password: event.target.value })} /></label>
          <div className="management-form-actions span-two">
            <button className="btn btn-primary" type="submit">{editingAccount ? t('saveChanges') : t('addAccount')}</button>
            {editingAccount && <button className="btn btn-secondary" type="button" onClick={() => { setEditingAccount(null); setAccountForm(emptyAccount); }}>{t('cancel')}</button>}
          </div>
        </form>
        <div className="table-card management-table">
          <table>
            <thead><tr><th>{t('fullName')}</th><th>{t('email')}</th><th>{t('mobile')}</th><th>{t('role')}</th><th>{t('bloodGroup')}</th><th>{t('actions')}</th></tr></thead>
            <tbody>
              {users.map((account) => (
                <tr key={account.id}>
                  <td>{account.fullName}</td><td>{account.email}</td><td>{account.mobile}</td><td>{t(`${account.role}Role`)}</td><td>{account.bloodGroup || '-'}</td>
                  <td><div className="inline-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => editAccount(account)}>{t('edit')}</button>
                    <button type="button" className="btn btn-danger" onClick={() => deleteAccount(account)}>{t('delete')}</button>
                  </div></td>
                </tr>
              ))}
              {!users.length && <tr><td colSpan="6">{t('noRecords')}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>}
    </section>
  );
}
