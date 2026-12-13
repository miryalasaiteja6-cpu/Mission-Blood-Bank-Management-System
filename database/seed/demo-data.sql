INSERT INTO roles (name, description) VALUES
('admin', 'System administrator'),
('staff', 'Blood bank staff'),
('donor', 'Blood donor'),
('hospital_staff', 'Hospital staff');

INSERT INTO users (id, full_name, email, mobile, password_hash, dob, gender, blood_group, address, city, state, pin_code, role_id)
VALUES
('11111111-1111-1111-1111-111111111111', 'System Administrator', 'admin@bbms.local', '+91 9876543210', '$2a$10$X1k0wWqz0GVtA1j6QBV9H.MQ6Z8WvO1V3Vd3isERfYq8srO7JX2rq', '1990-01-01', 'Male', 'O+', '12 Blood Care Ave', 'Bengaluru', 'Karnataka', '560001', 1);
