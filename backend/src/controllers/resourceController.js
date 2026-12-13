import { getDonors, addDonor, updateDonor, deleteDonor, getInventory, addInventoryRecord, updateInventoryRecord, deleteInventoryRecord, reserveInventory, getRequests, addRequest, updateRequestDetails, updateRequestStatus, deleteRequest, getHospitals, getNotifications, searchDonors, getReports, exportOperationalData, importOperationalData } from '../services/dataService.js';
import { validationResult } from 'express-validator';
import { state } from '../config/demoData.js';

export const exportData = (req, res) => res.json(exportOperationalData());

export const importData = (req, res) => {
  try {
    res.json(importOperationalData(req.body));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const listDonors = (req, res) => res.json(getDonors());
export const createDonor = (req, res) => res.status(201).json(addDonor(req.body));
export const updateDonorById = (req, res) => {
  const result = updateDonor(req.params.id, req.body);
  if (!result) return res.status(404).json({ message: 'Donor not found.' });
  if (result.userId) {
    const user = state.users.find((entry) => entry.id === result.userId);
    if (user) {
      user.fullName = result.name;
      user.email = result.email;
      user.mobile = result.phone;
      user.bloodGroup = result.bloodGroup;
      user.city = result.city;
      user.pinCode = result.pincode;
      user.address = result.address;
    }
  }
  res.json(result);
};
export const deleteDonorById = (req, res) => {
  const deleted = deleteDonor(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Donor not found.' });
  res.json({ message: 'Donor removed successfully.' });
};

export const listInventory = (req, res) => res.json(getInventory());
export const createInventory = (req, res) => res.status(201).json(addInventoryRecord(req.body));
export const updateInventoryById = (req, res) => {
  try {
    const result = updateInventoryRecord(req.params.id, req.body);
    if (!result) return res.status(404).json({ message: 'Inventory record not found.' });
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const deleteInventoryById = (req, res) => {
  try {
    if (!deleteInventoryRecord(req.params.id)) return res.status(404).json({ message: 'Inventory record not found.' });
    res.json({ message: 'Inventory record removed successfully.' });
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};
export const reserveInventoryById = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  const result = reserveInventory(req.params.id, Number(req.body.quantity || 1));
  if (!result) return res.status(400).json({ message: 'Not enough stock available for reservation.' });
  res.json(result);
};

export const listRequests = (req, res) => res.json(getRequests());
export const createRequest = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  res.status(201).json(addRequest(req.body));
};
export const updateRequestById = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  try {
    const result = updateRequestDetails(req.params.id, req.body);
    if (!result) return res.status(404).json({ message: 'Request not found.' });
    res.json(result);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};
export const updateRequestStatusById = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  try {
    const result = updateRequestStatus(req.params.id, req.body.status);
    if (!result) return res.status(404).json({ message: 'Request not found.' });
    res.json(result);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};
export const deleteRequestById = (req, res) => {
  if (!deleteRequest(req.params.id)) return res.status(404).json({ message: 'Request not found.' });
  res.json({ message: 'Request removed successfully.' });
};

export const listHospitals = (req, res) => res.json(getHospitals());
export const listNotifications = (req, res) => res.json(getNotifications());

export const findDonors = (req, res) => {
  const matches = searchDonors(req.query);
  res.json(matches);
};

export const getReportData = (req, res) => res.json(getReports());
