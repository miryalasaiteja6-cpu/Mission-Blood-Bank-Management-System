# System Architecture

The blood bank system is designed around a modular three-layer architecture.

- Presentation Layer: React frontend dashboard and landing page
- Application Layer: Express.js REST API with role-based access
- Data Layer: PostgreSQL for transactional records, MongoDB for event logs, Neo4j for graph relationships, Redis for cached reads

## Workflow

1. A donor registers or logs in.
2. The system validates credentials and issues a JWT.
3. Donations and blood requests are created through authenticated endpoints.
4. Inventory changes are validated before stock calculation updates.
5. Dashboard analytics aggregate the transactional state and cached summaries.
6. MongoDB logs activity and notifications, while Neo4j exposes donor-network relationships.
