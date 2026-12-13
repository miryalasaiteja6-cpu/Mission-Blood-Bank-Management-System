# API Overview

## Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- POST /api/auth/change-password (authenticated; requires current password)
- Public registration supports donor and patient accounts. Admin and Doctor accounts must be created by an authenticated administrator.
- GET /api/users (admin)
- POST /api/users (admin; creates accounts by role)
- PUT /api/users/:id (admin)
- DELETE /api/users/:id (admin)

## Dashboard
- GET /api/dashboard
- GET /api/public/summary (public; aggregate counts and blood availability only)

## Resources
- GET /api/data/export (admin)
- POST /api/data/import (admin; skips existing record IDs)
- GET /api/donors
- POST /api/donors
- PUT /api/donors/:id (admin)
- DELETE /api/donors/:id (admin)
- GET /api/inventory
- POST /api/inventory
- PUT /api/inventory/:id (admin)
- DELETE /api/inventory/:id (admin)
- PATCH /api/inventory/:id/reserve
- GET /api/requests
- POST /api/requests (authenticated; validates patient, hospital, blood group, units, and date)
- PUT /api/requests/:id (admin)
- PATCH /api/requests/:id/status (admin/staff; reservation holds matching stock and Issued deducts it)
- DELETE /api/requests/:id (admin)
- GET /api/hospitals
- GET /api/notifications
- GET /api/search-donors
- GET /api/reports
