-- FundiPro Database Seed Data
-- Run this after the database is created

USE smartservice;

-- Insert sample service categories
-- Time rates: Mechanical/Electrical=1000/hr (16.67/min), Plumbing/Carpentry=900/hr (15/min), Cleaning=800/hr (13.33/min)
-- Distance rate: 5 KES/km for all
INSERT INTO service_categories (name, base_fee, time_rate, distance_rate) VALUES
('Plumbing', 500.00, 15.00, 5.00),
('Electrical Work', 600.00, 16.67, 5.00),
('Carpentry', 550.00, 15.00, 5.00),
('Painting', 450.00, 8.00, 5.00),
('Cleaning Services', 400.00, 13.33, 5.00),
('HVAC Repair', 700.00, 16.67, 5.00),
('Landscaping', 500.00, 9.00, 5.00),
('Appliance Repair', 550.00, 16.67, 5.00);

-- Insert admin user (password: admin123)
INSERT INTO users (role, full_name, email, phone, password_hash) VALUES
('admin', 'System Administrator', 'admin@fundipro.com', '0700000000', '$2a$10$rZ5YvYvYvYvYvYvYvYvYvOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq');

-- Insert sample support agent (password: support123)
INSERT INTO users (role, full_name, email, phone, password_hash) VALUES
('support', 'Support Agent', 'support@fundipro.com', '0700000001', '$2a$10$rZ5YvYvYvYvYvYvYvYvYvOqKqKqKqKqKqKqKqKqKqKqKqKqKqKqKq');

-- Note: Clients and providers should register through the application
-- The password hashes above are examples and should be generated properly using bcrypt

SELECT 'Database seeded successfully!' as message;
