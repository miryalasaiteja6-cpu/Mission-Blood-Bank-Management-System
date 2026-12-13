import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { state } from '../config/demoData.js';

export const registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const { fullName, email, mobile, password, dateOfBirth, gender, bloodGroup, address, city, state: userState, pinCode } = req.body;
  const role = req.body.role || 'donor';

  const normalizedEmail = email.trim().toLowerCase();
  const existing = state.users.find((user) => user.email.toLowerCase() === normalizedEmail);
  if (existing) {
    return res.status(409).json({ message: 'A user with this email already exists.' });
  }

  const newUser = {
    id: `u-${Date.now()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    mobile,
    password: await bcrypt.hash(password, 10),
    dob: dateOfBirth,
    gender,
    bloodGroup,
    address,
    city,
    state: userState,
    pinCode,
    role,
    createdAt: new Date().toISOString()
  };

  state.users.push(newUser);
  if (role === 'donor') {
    state.donors.push({
      id: `D-${Date.now()}-${state.donors.length}`,
      userId: newUser.id,
      name: newUser.fullName,
      dob: newUser.dob,
      gender: newUser.gender,
      bloodGroup: newUser.bloodGroup,
      phone: newUser.mobile,
      email: newUser.email,
      address: newUser.address,
      city: newUser.city,
      district: newUser.city,
      pincode: newUser.pinCode,
      status: 'Available',
      eligible: true,
      createdAt: newUser.createdAt
    });
  }

  const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, process.env.JWT_SECRET || 'bbms-demo-secret', {
    expiresIn: '8h'
  });

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
      bloodGroup: newUser.bloodGroup,
      city: newUser.city,
      state: newUser.state
    }
  });
};

const publicUser = ({ password, ...user }) => user;

export const listUsers = (req, res) => res.json(state.users.map(publicUser));

export const createManagedUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const email = req.body.email.trim().toLowerCase();
  if (state.users.some((user) => user.email.toLowerCase() === email)) {
    return res.status(409).json({ message: 'A user with this email already exists.' });
  }

  const user = {
    id: `u-${Date.now()}`,
    fullName: req.body.fullName.trim(),
    email,
    mobile: req.body.mobile,
    password: await bcrypt.hash(req.body.password, 10),
    role: req.body.role,
    bloodGroup: req.body.bloodGroup || '',
    createdAt: new Date().toISOString()
  };
  state.users.push(user);

  if (user.role === 'donor') {
    state.donors.push({
      id: `D-${Date.now()}-${state.donors.length}`,
      userId: user.id,
      name: user.fullName,
      bloodGroup: user.bloodGroup,
      phone: user.mobile,
      email: user.email,
      city: '',
      status: 'Available',
      eligible: true,
      createdAt: user.createdAt
    });
  }

  res.status(201).json(publicUser(user));
};

export const updateManagedUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const user = state.users.find((entry) => entry.id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });

  const email = req.body.email?.trim().toLowerCase();
  if (email && state.users.some((entry) => entry.id !== user.id && entry.email.toLowerCase() === email)) {
    return res.status(409).json({ message: 'A user with this email already exists.' });
  }

  const nextRole = req.body.role || user.role;
  if (user.role === 'admin' && nextRole !== 'admin' && state.users.filter((entry) => entry.role === 'admin').length === 1) {
    return res.status(409).json({ message: 'The last administrator cannot be changed to another role.' });
  }

  for (const field of ['fullName', 'mobile', 'bloodGroup']) {
    if (req.body[field] !== undefined) user[field] = field === 'fullName' ? req.body[field].trim() : req.body[field];
  }
  if (email) user.email = email;
  if (req.body.role) user.role = req.body.role;
  if (req.body.password) user.password = await bcrypt.hash(req.body.password, 10);

  const donor = state.donors.find((entry) => entry.userId === user.id);
  if (donor && user.role === 'donor') {
    donor.name = user.fullName;
    donor.email = user.email;
    donor.phone = user.mobile;
    donor.bloodGroup = user.bloodGroup;
  } else if (donor) {
    state.donors.splice(state.donors.indexOf(donor), 1);
  } else if (user.role === 'donor') {
    state.donors.push({
      id: `D-${Date.now()}-${state.donors.length}`,
      userId: user.id,
      name: user.fullName,
      bloodGroup: user.bloodGroup,
      phone: user.mobile,
      email: user.email,
      city: '',
      status: 'Available',
      eligible: true,
      createdAt: new Date().toISOString()
    });
  }

  res.json(publicUser(user));
};

export const deleteManagedUser = (req, res) => {
  const index = state.users.findIndex((entry) => entry.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'User not found.' });

  const user = state.users[index];
  if (user.id === req.user.id) {
    return res.status(409).json({ message: 'You cannot delete the account you are currently using.' });
  }
  if (user.role === 'admin' && state.users.filter((entry) => entry.role === 'admin').length === 1) {
    return res.status(409).json({ message: 'The last administrator cannot be deleted.' });
  }

  state.donors = state.donors.filter((donor) => donor.userId !== user.id);
  state.users.splice(index, 1);
  res.json({ message: 'User account removed successfully.' });
};

export const loginUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const { email, password } = req.body;
  const user = state.users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'bbms-demo-secret', {
    expiresIn: '8h'
  });

  return res.json({
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      bloodGroup: user.bloodGroup,
      city: user.city,
      state: user.state
    }
  });
};

export const getCurrentUser = (req, res) => {
  const user = state.users.find((entry) => entry.id === req.user.id || entry.email === req.user.email);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  res.json({
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    bloodGroup: user.bloodGroup,
    city: user.city,
    state: user.state
  });
};

export const changePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const user = state.users.find((entry) => entry.id === req.user.id);
  if (!user || !(await bcrypt.compare(req.body.currentPassword, user.password))) {
    return res.status(401).json({ message: 'Current password is incorrect.' });
  }
  if (req.body.currentPassword === req.body.newPassword) {
    return res.status(400).json({ message: 'New password must be different from the current password.' });
  }

  user.password = await bcrypt.hash(req.body.newPassword, 10);
  res.json({ message: 'Password changed successfully.' });
};
