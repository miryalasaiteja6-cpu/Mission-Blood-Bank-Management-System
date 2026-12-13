# MongoDB schema design

## Collection: activity_logs
```
{
  _id: ObjectId,
  userId: "u-001",
  action: "login",
  ipAddress: "192.168.1.5",
  userAgent: "Mozilla/5.0",
  timestamp: ISODate("2024-11-10T12:00:00Z"),
  metadata: { page: "/dashboard", role: "admin" }
}
```

## Collection: donation_events
```
{
  _id: ObjectId,
  donationId: "DN-3001",
  donorId: "D-1001",
  action: "approved",
  screeningStatus: "Approved",
  timestamp: ISODate("2024-11-01T08:30:00Z")
}
```

## Collection: notifications
```
{
  _id: ObjectId,
  receiverId: "u-002",
  title: "Low stock alert",
  message: "A- units are below minimum threshold",
  status: "unread",
  createdAt: ISODate("2024-11-06T09:00:00Z")
}
```

## Collection: audit_events
```
{
  _id: ObjectId,
  entity: "blood_request",
  entityId: "BR-5001",
  event: "approved",
  actor: "admin@bbms.local",
  details: { approvedBy: "admin" },
  createdAt: ISODate("2024-11-07T10:00:00Z")
}
```

These flexible documents are stored in MongoDB because they are event-centric, semi-structured, and write-heavy, unlike transactional relational data that obeys structured schema constraints in PostgreSQL.
