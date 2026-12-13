import jwt from 'jsonwebtoken';
import { state } from '../config/demoData.js';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication token is required.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'bbms-demo-secret');
    req.user = decoded;
    const user = state.users.find((entry) => entry.id === decoded.id || entry.email === decoded.email);
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }
    req.user.role = user.role;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to access this resource.' });
    }
    next();
  };
}
