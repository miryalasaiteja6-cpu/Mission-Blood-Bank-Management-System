# Database Design Notes

## PostgreSQL
Use PostgreSQL for transactional consistency, relations, constraints, and ACID behavior in the core EMS operation.

## MongoDB
Use MongoDB for operational logs, notifications, and system events because these are document-shaped, append-heavy, and less strict than relational operations.

## Neo4j
Use Neo4j to model relationships between donors, hospitals, blood banks, and requests for graph-based exploration and network analysis.

## Redis
Use Redis for in-memory cache such as dashboard totals, inventory counts, and donor search results.
