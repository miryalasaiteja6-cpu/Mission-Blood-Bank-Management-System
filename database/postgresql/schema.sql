CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE users (
  id UUID PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  password_hash TEXT NOT NULL,
  dob DATE,
  gender VARCHAR(20),
  blood_group VARCHAR(5),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pin_code VARCHAR(20),
  role_id INTEGER REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE donors (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name VARCHAR(150) NOT NULL,
  dob DATE,
  gender VARCHAR(20),
  blood_group VARCHAR(5),
  phone VARCHAR(20),
  email VARCHAR(150),
  address TEXT,
  city VARCHAR(100),
  district VARCHAR(100),
  pincode VARCHAR(20),
  weight NUMERIC(5,2),
  last_donation_date DATE,
  eligibility_status BOOLEAN DEFAULT TRUE,
  availability_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE hospitals (
  id UUID PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type VARCHAR(50),
  city VARCHAR(100),
  district VARCHAR(100),
  phone VARCHAR(20),
  email VARCHAR(150),
  address TEXT,
  contact_person VARCHAR(150),
  status VARCHAR(50) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blood_banks (
  id UUID PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  city VARCHAR(100),
  address TEXT,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE donations (
  id UUID PRIMARY KEY,
  donor_id UUID REFERENCES donors(id),
  donation_date DATE NOT NULL,
  blood_group VARCHAR(5) NOT NULL,
  quantity_ml INTEGER NOT NULL CHECK (quantity_ml > 0),
  donation_center VARCHAR(150),
  screening_status VARCHAR(50),
  medical_eligibility VARCHAR(50),
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blood_inventory (
  id UUID PRIMARY KEY,
  blood_group VARCHAR(5) NOT NULL,
  component VARCHAR(50) NOT NULL,
  available_units INTEGER NOT NULL DEFAULT 0 CHECK (available_units >= 0),
  reserved_units INTEGER NOT NULL DEFAULT 0 CHECK (reserved_units >= 0),
  expired_units INTEGER NOT NULL DEFAULT 0 CHECK (expired_units >= 0),
  min_stock INTEGER DEFAULT 5,
  expiry_date DATE,
  storage_location VARCHAR(100),
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blood_requests (
  id UUID PRIMARY KEY,
  patient_name VARCHAR(150) NOT NULL,
  patient_age INTEGER NOT NULL,
  hospital_id UUID REFERENCES hospitals(id),
  hospital_contact VARCHAR(20),
  required_blood_group VARCHAR(5),
  blood_component VARCHAR(50),
  required_units INTEGER CHECK (required_units > 0),
  required_date DATE,
  emergency_level VARCHAR(30),
  doctor_info TEXT,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blood_reservations (
  id UUID PRIMARY KEY,
  request_id UUID REFERENCES blood_requests(id),
  inventory_id UUID REFERENCES blood_inventory(id),
  reserved_units INTEGER NOT NULL CHECK (reserved_units > 0),
  reservation_status VARCHAR(30) DEFAULT 'Reserved',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blood_issues (
  id UUID PRIMARY KEY,
  request_id UUID REFERENCES blood_requests(id),
  issued_by UUID REFERENCES users(id),
  issued_units INTEGER NOT NULL,
  issued_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  title VARCHAR(150),
  message TEXT,
  type VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  read_flag BOOLEAN DEFAULT FALSE
);

CREATE TABLE audit_records (
  id UUID PRIMARY KEY,
  entity_type VARCHAR(50),
  entity_id UUID,
  action VARCHAR(100),
  actor_id UUID REFERENCES users(id),
  details JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_donors_blood_group ON donors(blood_group);
CREATE INDEX idx_donors_city ON donors(city);
CREATE INDEX idx_inventory_group ON blood_inventory(blood_group);
CREATE INDEX idx_requests_status ON blood_requests(status);
