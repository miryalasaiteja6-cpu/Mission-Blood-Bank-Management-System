import bcrypt from 'bcryptjs';

const hash = (value) => bcrypt.hashSync(value, 10);

export const state = {
  users: [
    {
      id: 'u-001',
      fullName: 'M. SAITEJA',
      email: 'admin@bbms.local',
      mobile: '+91 9876543210',
      password: hash('Admin@123'),
      role: 'admin',
      bloodGroup: 'O+',
      dob: '1990-06-15',
      gender: 'Male',
      address: '12 Blood Care Avenue',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      createdAt: '2024-01-12T09:00:00.000Z'
    },
    {
      id: 'u-002',
      fullName: 'Priya Nair',
      email: 'staff@bbms.local',
      mobile: '+91 9988776655',
      password: hash('Staff@123'),
      role: 'staff',
      bloodGroup: 'A+',
      dob: '1988-06-22',
      gender: 'Female',
      address: '45 Red Cross Road',
      city: 'Mysuru',
      state: 'Karnataka',
      pinCode: '570001',
      createdAt: '2024-02-10T08:30:00.000Z'
    },
    {
      id: 'u-003',
      fullName: 'Rahul Menon',
      email: 'donor@bbms.local',
      mobile: '+91 9123456789',
      password: hash('Donor@123'),
      role: 'donor',
      bloodGroup: 'B+',
      dob: '1995-07-18',
      gender: 'Male',
      address: '88 Green Valley',
      city: 'Mysuru',
      state: 'Karnataka',
      pinCode: '570005',
      createdAt: '2024-03-05T11:45:00.000Z'
    }
  ],
  donors: [
    {
      id: 'D-1001',
      name: 'Rahul Menon',
      dob: '1995-07-18',
      gender: 'Male',
      bloodGroup: 'B+',
      phone: '+91 9123456789',
      email: 'rahul.menon@gmail.com',
      address: '88 Green Valley',
      city: 'Mysuru',
      district: 'Mysuru',
      pincode: '570005',
      weight: 72,
      lastDonationDate: '2024-10-02',
      status: 'Available',
      eligible: true,
      createdAt: '2024-03-05T11:45:00.000Z'
    },
    {
      id: 'D-1002',
      name: 'Ananya Rao',
      dob: '1992-02-14',
      gender: 'Female',
      bloodGroup: 'O+',
      phone: '+91 8765432101',
      email: 'ananya.r@gmail.com',
      address: '2 Lake View Road',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      pincode: '560010',
      weight: 61,
      lastDonationDate: '2024-09-04',
      status: 'Available',
      eligible: true,
      createdAt: '2024-01-25T10:00:00.000Z'
    },
    {
      id: 'D-1003',
      name: 'Vikram Shah',
      dob: '1986-11-11',
      gender: 'Male',
      bloodGroup: 'A+',
      phone: '+91 9876112233',
      email: 'vikram.shah@gmail.com',
      address: '9 Cross Street',
      city: 'Hubballi',
      district: 'Dharwad',
      pincode: '580020',
      weight: 80,
      lastDonationDate: '2024-08-14',
      status: 'Unavailable',
      eligible: false,
      createdAt: '2024-02-18T14:15:00.000Z'
    }
  ],
  hospitals: [
    {
      id: 'H-2001',
      name: 'City Care Hospital',
      type: 'Private',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      phone: '+91 9876543211',
      email: 'care@citycarehospitals.com',
      address: '14 MG Road',
      contactPerson: 'Dr. S. Nair',
      status: 'Active'
    },
    {
      id: 'H-2002',
      name: 'Namma Health Centre',
      type: 'Government',
      city: 'Mysuru',
      district: 'Mysuru',
      phone: '+91 9845632112',
      email: 'info@nammahealth.in',
      address: '31 Hospital Street',
      contactPerson: 'Dr. Kamath',
      status: 'Active'
    }
  ],
  donations: [
    {
      id: 'DN-3001',
      donorId: 'D-1001',
      donorName: 'Rahul Menon',
      bloodGroup: 'B+',
      quantityMl: 450,
      units: 1,
      donationDate: '2024-11-01',
      center: 'Mysuru Blood Center',
      screeningStatus: 'Approved',
      medicalStatus: 'Eligible',
      approved: true,
      createdAt: '2024-11-01T08:30:00.000Z'
    },
    {
      id: 'DN-3002',
      donorId: 'D-1002',
      donorName: 'Ananya Rao',
      bloodGroup: 'O+',
      quantityMl: 400,
      units: 1,
      donationDate: '2024-10-20',
      center: 'Bengaluru Red Cross',
      screeningStatus: 'Approved',
      medicalStatus: 'Eligible',
      approved: true,
      createdAt: '2024-10-20T09:10:00.000Z'
    }
  ],
  inventory: [
    { id: 'INV-4001', bloodGroup: 'A+', units: 12, reserved: 2, expiryDate: '2025-01-12', storageLocation: 'Cold Room A', component: 'Whole Blood', status: 'Healthy' },
    { id: 'INV-4002', bloodGroup: 'A-', units: 8, reserved: 1, expiryDate: '2024-12-20', storageLocation: 'Cold Room A', component: 'Packed RBC', status: 'Low' },
    { id: 'INV-4003', bloodGroup: 'B+', units: 15, reserved: 3, expiryDate: '2025-01-18', storageLocation: 'Cold Room B', component: 'Platelets', status: 'Healthy' },
    { id: 'INV-4004', bloodGroup: 'O+', units: 17, reserved: 4, expiryDate: '2025-02-14', storageLocation: 'Cold Room C', component: 'Plasma', status: 'Healthy' },
    { id: 'INV-4005', bloodGroup: 'AB+', units: 9, reserved: 1, expiryDate: '2024-12-28', storageLocation: 'Cold Room D', component: 'Whole Blood', status: 'Low' },
    { id: 'INV-4006', bloodGroup: 'O-', units: 6, reserved: 2, expiryDate: '2025-01-16', storageLocation: 'Emergency Vault', component: 'Whole Blood', status: 'Low' }
  ],
  requests: [
    {
      id: 'BR-5001',
      patientName: 'Suresh Kumar',
      age: 48,
      hospitalName: 'Namma Health Centre',
      hospitalContact: '+91 8899776600',
      bloodGroup: 'B+',
      component: 'Packed Red Blood Cells',
      units: 2,
      requiredDate: '2024-11-12',
      emergencyLevel: 'High',
      doctor: 'Dr. Shwetha',
      status: 'Approved',
      createdAt: '2024-11-05T08:00:00.000Z'
    },
    {
      id: 'BR-5002',
      patientName: 'Lalitha R',
      age: 29,
      hospitalName: 'City Care Hospital',
      hospitalContact: '+91 9009009009',
      bloodGroup: 'O+',
      component: 'Platelets',
      units: 1,
      requiredDate: '2024-11-14',
      emergencyLevel: 'Medium',
      doctor: 'Dr. Iyer',
      status: 'Pending',
      createdAt: '2024-11-08T10:00:00.000Z'
    }
  ],
  reservations: [],
  notifications: [
    { id: 'N-6001', title: 'Low stock alert', message: 'A- units are below minimum stock threshold.', createdAt: '2024-11-06T09:00:00.000Z', read: false },
    { id: 'N-6002', title: 'Donation approved', message: 'Donation DN-3001 has been approved and added to inventory.', createdAt: '2024-11-01T12:00:00.000Z', read: true }
  ],
  audit: []
};

export const demoStats = {
  totalDonors: state.donors.length,
  totalDonations: state.donations.length,
  totalBloodUnits: state.inventory.reduce((sum, item) => sum + item.units, 0),
  pendingRequests: state.requests.filter((request) => ['Pending', 'Under Review'].includes(request.status)).length,
  approvedRequests: state.requests.filter((request) => request.status === 'Approved').length,
  registeredHospitals: state.hospitals.length
};
