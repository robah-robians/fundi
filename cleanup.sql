-- Remove sample providers
DELETE FROM providers WHERE full_name IN ('John Mwangi', 'Mary Wanjiku', 'Peter Kiprotich');
DELETE FROM providers WHERE email IN ('john@example.com', 'mary@example.com', 'peter@example.com');

-- Remove sample service categories if they exist
DELETE FROM service_categories WHERE name IN ('Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Mechanical') AND base_fee IN (300, 500, 600, 700, 800);

-- Remove sample work rates
DELETE FROM work_rates WHERE service_category IN ('Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Mechanical');

-- Remove sample users
DELETE FROM users WHERE email IN ('client@demo.com', 'john@example.com', 'mary@example.com', 'peter@example.com');