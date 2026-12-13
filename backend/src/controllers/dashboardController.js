import { getDashboardData, getPublicSummary } from '../services/dataService.js';

export const getDashboard = (req, res) => {
  const dashboard = getDashboardData();
  res.json(dashboard);
};

export const getPublicDashboardSummary = (req, res) => {
  res.json(getPublicSummary());
};
