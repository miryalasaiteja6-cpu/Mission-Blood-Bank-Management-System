import { state } from '../config/demoData.js';

export function getDashboardData() {
  const totalDonors = state.donors.length;
  const totalDonations = state.donations.length;
  const totalBloodUnits = state.inventory.reduce((total, item) => total + item.units, 0);
  const pendingRequests = state.requests.filter((request) => ['Pending', 'Under Review'].includes(request.status)).length;
  const approvedRequests = state.requests.filter((request) => request.status === 'Approved').length;
  const registeredHospitals = state.hospitals.length;

  const donationTrend = [
    { label: 'Jan', value: 12 },
    { label: 'Feb', value: 18 },
    { label: 'Mar', value: 14 },
    { label: 'Apr', value: 22 },
    { label: 'May', value: 20 },
    { label: 'Jun', value: 26 }
  ];

  const bloodGroupDistribution = state.inventory.map((item) => ({
    label: item.bloodGroup,
    value: item.units
  }));

  return {
    totalDonors,
    totalDonations,
    totalBloodUnits,
    pendingRequests,
    approvedRequests,
    registeredHospitals,
    donationTrend,
    bloodGroupDistribution,
    recentDonations: state.donations.slice(0, 5),
    recentRequests: state.requests.slice(0, 5),
    lowStockAlerts: state.inventory.filter((item) => item.status === 'Low'),
    notifications: state.notifications.slice(0, 5)
  };
}

export function getPublicSummary() {
  const inventoryByGroup = Object.values(
    state.inventory.reduce((groups, item) => {
      groups[item.bloodGroup] ??= { bloodGroup: item.bloodGroup, available: 0 };
      groups[item.bloodGroup].available += Math.max(0, item.units - (item.reserved || 0));
      return groups;
    }, {})
  );

  return {
    totalDonors: state.donors.length,
    totalDonations: state.donations.length,
    totalBloodUnits: state.inventory.reduce((total, item) => total + item.units, 0),
    registeredHospitals: state.hospitals.length,
    inventoryByGroup
  };
}

const importableCollections = {
  donors: ['id', 'name', 'dob', 'gender', 'bloodGroup', 'phone', 'email', 'address', 'city', 'district', 'pincode', 'weight', 'lastDonationDate', 'status', 'eligible', 'createdAt'],
  inventory: ['id', 'bloodGroup', 'units', 'reserved', 'expiryDate', 'storageLocation', 'component', 'status', 'createdAt'],
  requests: ['id', 'patientName', 'age', 'hospitalName', 'hospitalContact', 'bloodGroup', 'component', 'units', 'requiredDate', 'emergencyLevel', 'doctor', 'status', 'createdAt'],
  hospitals: ['id', 'name', 'type', 'city', 'district', 'phone', 'email', 'address', 'contactPerson', 'status'],
  donations: ['id', 'donorId', 'donorName', 'bloodGroup', 'quantityMl', 'units', 'donationDate', 'center', 'screeningStatus', 'medicalStatus', 'approved', 'createdAt']
};

const requiredImportFields = {
  donors: ['id', 'name', 'bloodGroup'],
  inventory: ['id', 'bloodGroup', 'units'],
  requests: ['id', 'patientName', 'bloodGroup'],
  hospitals: ['id', 'name'],
  donations: ['id', 'donorName', 'bloodGroup']
};

export function exportOperationalData() {
  return {
    format: 'bbms-operational-data',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: Object.fromEntries(
      Object.keys(importableCollections).map((collection) => [collection, state[collection]])
    )
  };
}

export function importOperationalData(payload) {
  const collections = payload?.data;
  if (!collections || typeof collections !== 'object' || Array.isArray(collections)) {
    throw new Error('Import file must contain a data object.');
  }

  const collectionNames = Object.keys(importableCollections);
  const unknownCollections = Object.keys(collections).filter((name) => !collectionNames.includes(name));
  if (unknownCollections.length) {
    throw new Error(`Unsupported data collections: ${unknownCollections.join(', ')}.`);
  }

  const prepared = {};
  for (const [collection, records] of Object.entries(collections)) {
    if (!Array.isArray(records) || records.length > 1000) {
      throw new Error(`${collection} must be an array with no more than 1000 records.`);
    }

    prepared[collection] = records.map((record, index) => {
      if (!record || typeof record !== 'object' || Array.isArray(record)) {
        throw new Error(`${collection}[${index}] must be an object.`);
      }

      const cleanRecord = Object.fromEntries(
        importableCollections[collection]
          .filter((field) => Object.hasOwn(record, field))
          .map((field) => [field, record[field]])
      );
      const missingField = requiredImportFields[collection].find(
        (field) => typeof cleanRecord[field] !== 'string' || !cleanRecord[field].trim()
      );
      if (missingField) {
        throw new Error(`${collection}[${index}] requires a valid ${missingField}.`);
      }
      if (collection === 'inventory' && (!Number.isFinite(Number(cleanRecord.units)) || Number(cleanRecord.units) < 0)) {
        throw new Error(`${collection}[${index}] requires non-negative numeric units.`);
      }
      return cleanRecord;
    });
  }

  let inserted = 0;
  let skipped = 0;
  for (const [collection, records] of Object.entries(prepared)) {
    const existingIds = new Set(state[collection].map((record) => record.id));
    for (const record of records) {
      if (existingIds.has(record.id)) {
        skipped += 1;
        continue;
      }
      state[collection].push(record);
      existingIds.add(record.id);
      inserted += 1;
    }
  }

  return { inserted, skipped };
}

export function getDonors() {
  return state.donors;
}

export function addDonor(payload) {
  const donor = {
    id: `D-${Date.now()}`,
    ...payload,
    createdAt: new Date().toISOString()
  };
  state.donors.push(donor);
  return donor;
}

export function updateDonor(id, payload) {
  const donorIndex = state.donors.findIndex((donor) => donor.id === id);
  if (donorIndex === -1) return null;
  state.donors[donorIndex] = { ...state.donors[donorIndex], ...payload };
  return state.donors[donorIndex];
}

export function deleteDonor(id) {
  const donorIndex = state.donors.findIndex((donor) => donor.id === id);
  if (donorIndex === -1) return false;
  const donor = state.donors[donorIndex];
  if (donor.userId) {
    const userIndex = state.users.findIndex((user) => user.id === donor.userId);
    if (userIndex !== -1) state.users.splice(userIndex, 1);
  }
  state.donors.splice(donorIndex, 1);
  return true;
}

export function getInventory() {
  return state.inventory;
}

export function addInventoryRecord(payload) {
  const record = {
    id: `INV-${Date.now()}`,
    ...payload,
    createdAt: new Date().toISOString()
  };
  state.inventory.push(record);
  return record;
}

export function updateInventoryRecord(id, payload) {
  const index = state.inventory.findIndex((entry) => entry.id === id);
  if (index === -1) return null;
  const updatedUnits = Number(payload.units ?? state.inventory[index].units);
  const reservedUnits = Number(payload.reserved ?? state.inventory[index].reserved);
  if (!Number.isFinite(updatedUnits) || updatedUnits < reservedUnits || reservedUnits < 0) {
    throw new Error('Units cannot be lower than the reserved quantity.');
  }
  state.inventory[index] = { ...state.inventory[index], ...payload, id };
  return state.inventory[index];
}

export function deleteInventoryRecord(id) {
  const index = state.inventory.findIndex((entry) => entry.id === id);
  if (index === -1) return false;
  if (state.inventory[index].reserved > 0) {
    throw new Error('Release reserved units before deleting this inventory record.');
  }
  state.inventory.splice(index, 1);
  return true;
}

export function reserveInventory(itemId, quantity) {
  const item = state.inventory.find((entry) => entry.id === itemId);
  if (!item || !Number.isInteger(quantity) || quantity < 1) return null;
  if (item.units - (item.reserved || 0) < quantity) return null;
  item.reserved = (item.reserved || 0) + quantity;
  return item;
}

export function getRequests() {
  return state.requests;
}

export function addRequest(payload) {
  const item = {
    id: `BR-${Date.now()}`,
    ...payload,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  state.requests.push(item);
  state.notifications.unshift({
    id: `N-${Date.now()}`,
    title: 'New blood request',
    message: `${payload.patientName} requested ${payload.bloodGroup} ${payload.component}.`,
    createdAt: new Date().toISOString(),
    read: false
  });
  return item;
}

function releaseRequestReservation(request) {
  const reservationIndex = state.reservations.findIndex((entry) => entry.requestId === request.id);
  if (reservationIndex === -1) return;
  const [reservation] = state.reservations.splice(reservationIndex, 1);
  const inventory = state.inventory.find((entry) => entry.id === reservation.inventoryId);
  if (inventory) inventory.reserved = Math.max(0, (inventory.reserved || 0) - reservation.units);
}

export function updateRequestStatus(id, status) {
  const request = state.requests.find((item) => item.id === id);
  if (!request) return null;

  if (status === 'Reserved' && request.status !== 'Reserved') {
    const inventory = state.inventory.find((entry) =>
      entry.bloodGroup === request.bloodGroup &&
      entry.component === request.component &&
      entry.units - (entry.reserved || 0) >= request.units
    );
    if (!inventory) throw new Error('There is not enough matching blood stock to reserve this request.');
    reserveInventory(inventory.id, request.units);
    state.reservations.push({ requestId: request.id, inventoryId: inventory.id, units: request.units });
  } else if (request.status === 'Reserved' && status === 'Issued') {
    const reservation = state.reservations.find((entry) => entry.requestId === request.id);
    const inventory = reservation && state.inventory.find((entry) => entry.id === reservation.inventoryId);
    if (!reservation || !inventory || inventory.units < reservation.units) {
      throw new Error('The reserved inventory for this request could not be found.');
    }
    inventory.units -= reservation.units;
    releaseRequestReservation(request);
  } else if (request.status === 'Reserved' && status !== 'Reserved') {
    releaseRequestReservation(request);
  }

  request.status = status;
  return request;
}

export function updateRequestDetails(id, payload) {
  const request = state.requests.find((item) => item.id === id);
  if (!request) return null;
  const editableFields = ['patientName', 'age', 'hospitalName', 'hospitalContact', 'bloodGroup', 'component', 'units', 'requiredDate', 'emergencyLevel', 'doctor'];
  const reservation = state.reservations.find((entry) => entry.requestId === id);
  if (reservation && ['bloodGroup', 'component', 'units'].some((field) => payload[field] !== undefined && payload[field] !== request[field])) {
    throw new Error('Release the reserved blood before changing the request quantity or blood type.');
  }
  for (const field of editableFields) {
    if (payload[field] !== undefined) request[field] = payload[field];
  }
  return request;
}

export function deleteRequest(id) {
  const index = state.requests.findIndex((item) => item.id === id);
  if (index === -1) return false;
  releaseRequestReservation(state.requests[index]);
  state.requests.splice(index, 1);
  return true;
}

export function getHospitals() {
  return state.hospitals;
}

export function getNotifications() {
  return state.notifications;
}

export function searchDonors({ bloodGroup, city, availability, pincode }) {
  return state.donors.filter((donor) => {
    const bloodMatch = !bloodGroup || donor.bloodGroup === bloodGroup;
    const cityMatch = !city || donor.city.toLowerCase() === city.toLowerCase();
    const pincodeMatch = !pincode || donor.pincode === pincode;
    const availabilityMatch = !availability || donor.status === availability;
    return bloodMatch && cityMatch && pincodeMatch && availabilityMatch && donor.eligible;
  });
}

export function getReports() {
  return {
    daily: [
      { date: '2024-11-01', donations: 5, requests: 4 },
      { date: '2024-11-02', donations: 6, requests: 3 },
      { date: '2024-11-03', donations: 4, requests: 5 },
      { date: '2024-11-04', donations: 7, requests: 2 }
    ],
    monthly: [
      { month: 'Jan', value: 32 },
      { month: 'Feb', value: 38 },
      { month: 'Mar', value: 41 },
      { month: 'Apr', value: 36 },
      { month: 'May', value: 45 }
    ],
    inventorySummary: state.inventory.map((item) => ({
      bloodGroup: item.bloodGroup,
      available: item.units,
      reserved: item.reserved,
      status: item.status
    }))
  };
}
