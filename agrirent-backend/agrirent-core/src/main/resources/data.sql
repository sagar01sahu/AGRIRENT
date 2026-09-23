-- Initial Seed Data for AGRIRENT Core Monolith

-- 1. Initial Users
INSERT INTO users (id, phone, role, pin_hash, zone_id, lang)
VALUES
    ('usr_farmer_101', '+919876543210', 'FARMER', '$2a$10$w09X2Bv.8l1H0a4h9U1zueYV318w9lV1Uqf736Mh2z56Zq7Wp8xKm', 'zone_punjab_central', 'hi'),
    ('usr_farmer_102', '+919876543211', 'FARMER', '$2a$10$w09X2Bv.8l1H0a4h9U1zueYV318w9lV1Uqf736Mh2z56Zq7Wp8xKm', 'zone_haryana_karnal', 'en'),
    ('usr_vendor_201', '+919876543220', 'VENDOR', '$2a$10$w09X2Bv.8l1H0a4h9U1zueYV318w9lV1Uqf736Mh2z56Zq7Wp8xKm', 'zone_punjab_central', 'hi'),
    ('usr_admin_001', '+919876543299', 'ADMIN', '$2a$10$w09X2Bv.8l1H0a4h9U1zueYV318w9lV1Uqf736Mh2z56Zq7Wp8xKm', 'zone_punjab_central', 'en')
ON CONFLICT (id) DO NOTHING;

-- 2. Vendor KYC Profiles
INSERT INTO vendor_kyc_profiles (id, user_id, business_name, documents_json, kyc_status)
VALUES
    ('kyc_201', 'usr_vendor_201', 'Kisan Agro Machinery Services', '{"gstin":"03AAAAA0000A1Z5","pan":"ABCDE1234F","aadhaar_verified":true}', 'APPROVED')
ON CONFLICT (id) DO NOTHING;

-- 3. Zones
INSERT INTO zones (id, name, pincode_list, centroid_lat, centroid_lng, boundary_geojson)
VALUES
    ('zone_punjab_central', 'Punjab Central (Ludhiana-Jalandhar)', '141001,141002,141003,144001,144002', 30.9010, 75.8573, '{"type":"Polygon","coordinates":[[[75.8,30.8],[75.9,30.8],[75.9,31.0],[75.8,31.0],[75.8,30.8]]]}'),
    ('zone_haryana_karnal', 'Haryana North (Karnal-Kurukshetra)', '132001,132002,136118,136119', 29.6857, 76.9905, '{"type":"Polygon","coordinates":[[[76.9,29.6],[77.1,29.6],[77.1,29.8],[76.9,29.8],[76.9,29.6]]]}'),
    ('zone_up_west', 'Western Uttar Pradesh (Meerut-Hapur)', '250001,250002,245101', 28.9845, 77.7064, '{"type":"Polygon","coordinates":[[[77.6,28.9],[77.8,28.9],[77.8,29.1],[77.6,29.1],[77.6,28.9]]]}')
ON CONFLICT (id) DO NOTHING;

-- 4. Equipment
INSERT INTO equipment (id, vendor_id, model_name, type, base_hourly_rate, acreage_factor, zone_id, status)
VALUES
    ('eq_tractor_55hp', 'usr_vendor_201', 'Mahindra 575 DI (55 HP)', 'TRACTOR', 600.0, 150.0, 'zone_punjab_central', 'AVAILABLE'),
    ('eq_rotavator_7ft', 'usr_vendor_201', 'Shaktiman Semi Champion 7ft', 'ROTAVATOR', 450.0, 100.0, 'zone_punjab_central', 'AVAILABLE'),
    ('eq_drone_sprayer', 'usr_vendor_201', 'IoTechWorld Agribot 16L', 'DRONE', 850.0, 200.0, 'zone_punjab_central', 'AVAILABLE')
ON CONFLICT (id) DO NOTHING;

-- 5. Service Packages
INSERT INTO service_packages (id, name, service_type, base_price, description)
VALUES
    ('pkg_soil_test_standard', 'Standard Soil Testing & Micro-Nutrient Analysis', 'SOIL_TEST', 499.0, 'Comprehensive NPK, pH, EC and Organic Carbon testing with digital report within 48 hours'),
    ('pkg_drone_spray_pesticide', 'Precision Drone Spraying Service (Per Acre)', 'WATER_DRONE', 350.0, 'Autonomous GPS-guided pesticide and liquid fertilizer spraying with uniform droplet density')
ON CONFLICT (id) DO NOTHING;

-- 6. Company Demands
INSERT INTO company_demands (id, company_name, crop_name, target_quantity_quintals, offered_price_per_quintal, delivery_location, zone_id, status)
VALUES
    ('dem_201', 'ITC Agri Business Ltd', 'Wheat (Sharbati)', 500.0, 2450.0, 'Khanna Silos, Punjab', 'zone_punjab_central', 'ACTIVE'),
    ('dem_202', 'Adani Wilmar Procurement', 'Mustard Seed', 300.0, 5700.0, 'Alwar Processing Hub', 'zone_haryana_south', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 7. Fleet Assets
INSERT INTO fleet_assets (id, vendor_id, equipment_id, serial_number, registration_no, telematics_device_id, operating_hours, status)
VALUES
    ('flt_101', 'usr_vendor_201', 'eq_tractor_55hp', 'JD-5050D-2024-991', 'PB-10-AZ-1122', 'TEL-99881', 420.5, 'OPERATIONAL'),
    ('flt_102', 'usr_vendor_201', 'eq_drone_sprayer', 'AG-DRONE-16L-004', 'DGCA-UIN-77665', 'TEL-77665', 85.0, 'OPERATIONAL')
ON CONFLICT (id) DO NOTHING;
