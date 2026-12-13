CREATE (:BloodGroup {name: 'A+'}), (:BloodGroup {name: 'A-'}), (:BloodGroup {name: 'B+'}), (:BloodGroup {name: 'B-'}), (:BloodGroup {name: 'AB+'}), (:BloodGroup {name: 'AB-'}), (:BloodGroup {name: 'O+'}), (:BloodGroup {name: 'O-'});

CREATE (:Donor {id: 'D-1001', name: 'Rahul Menon', bloodGroup: 'B+', city: 'Mysuru', eligible: true})
CREATE (:Donor {id: 'D-1002', name: 'Ananya Rao', bloodGroup: 'O+', city: 'Bengaluru', eligible: true})
CREATE (:Hospital {id: 'H-2001', name: 'City Care Hospital', city: 'Bengaluru'})
CREATE (:BloodBank {id: 'BB-1', name: 'Mysuru Blood Center', city: 'Mysuru'})
CREATE (:BloodRequest {id: 'BR-5001', patientName: 'Suresh Kumar', requiredUnits: 2})

MATCH (d:Donor {id: 'D-1001'}), (bg:BloodGroup {name: 'B+'}) MERGE (d)-[:HAS_BLOOD_GROUP]->(bg);
MATCH (d:Donor {id: 'D-1001'}), (l:Location {city: 'Mysuru'}) MERGE (d)-[:LOCATED_IN]->(l);
MATCH (h:Hospital {id: 'H-2001'}), (r:BloodRequest {id: 'BR-5001'}) MERGE (h)-[:REQUESTS]->(r);
MATCH (bb:BloodBank {id: 'BB-1'}), (h:Hospital {id: 'H-2001'}) MERGE (bb)-[:SERVES]->(h);

// Eligible donor candidates
MATCH (d:Donor)-[:HAS_BLOOD_GROUP]->(bg:BloodGroup {name: 'O+'})
WHERE d.eligible = true
RETURN d.name, d.city;

// Nearby donor-hospital relationships
MATCH (d:Donor)-[:LOCATED_IN]->(:Location {city: 'Mysuru'})
MATCH (h:Hospital {city: 'Mysuru'})
RETURN d.name, h.name;

// Hospital demand pattern
MATCH (h:Hospital)-[:REQUESTS]->(r:BloodRequest)
RETURN h.name, count(r) AS requestCount;

// Blood bank distribution network
MATCH (bb:BloodBank)-[:SERVES]->(h:Hospital)
RETURN bb.name, h.name;
