-- ============================================================================
-- AGRIRENT: Comprehensive Multi-Database Schema & Seed Data Script
-- PostgreSQL 16 compatible with pgvector extension for ai_db
-- ============================================================================

-- ============================================================================
-- 1. AUTH SERVICE DATABASE (auth_db)
-- ============================================================================
\c auth_db;

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    phone VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL, -- FARMER, VENDOR, ADMIN
    kyc_verified BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS farmer_profiles (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL UNIQUE,
    land_acres DOUBLE PRECISION NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    soil_type VARCHAR(50),
    preferred_lang VARCHAR(10) DEFAULT 'en' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_farmer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vendor_profiles (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL UNIQUE,
    company_name VARCHAR(150) NOT NULL,
    gstin VARCHAR(30),
    service_radius_km DOUBLE PRECISION DEFAULT 25.0 NOT NULL,
    zone_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_vendor_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS otps (
    phone VARCHAR(20) PRIMARY KEY,
    otp_code VARCHAR(10) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    attempts INT DEFAULT 0 NOT NULL
);

INSERT INTO users (id, phone, full_name, role, kyc_verified)
VALUES
    ('usr_farmer_101', '+919876543210', 'Gurpreet Singh', 'FARMER', TRUE),
    ('usr_vendor_201', '+919876543211', 'Ludhiana Agro Machinery Hub', 'VENDOR', TRUE),
    ('usr_admin_001', '+919876543212', 'AgriRent Ops Admin', 'ADMIN', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO farmer_profiles (id, user_id, land_acres, district, state, soil_type, preferred_lang)
VALUES
    ('fp_101', 'usr_farmer_101', 4.5, 'Ludhiana', 'Punjab', 'Alluvial Loam', 'pa')
ON CONFLICT (id) DO NOTHING;

INSERT INTO vendor_profiles (id, user_id, company_name, gstin, service_radius_km, zone_id)
VALUES
    ('vp_201', 'usr_vendor_201', 'Ludhiana Agro Machinery Hub', '03AABCL1234F1Z9', 40.0, 'zone_punjab_central')
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 2. ZONE SERVICE DATABASE (zone_db)
-- ============================================================================
\c zone_db;

CREATE TABLE IF NOT EXISTS agricultural_zones (
    id VARCHAR(64) PRIMARY KEY,
    zone_name VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    radius_km DOUBLE PRECISION NOT NULL,
    soil_classification VARCHAR(100) NOT NULL,
    recommended_crops VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS zone_weather_telemetry (
    id VARCHAR(64) PRIMARY KEY,
    zone_id VARCHAR(64) NOT NULL,
    temperature_celsius DOUBLE PRECISION NOT NULL,
    relative_humidity_pct DOUBLE PRECISION NOT NULL,
    rainfall_forecast_mm DOUBLE PRECISION NOT NULL,
    soil_moisture_pct DOUBLE PRECISION NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_telemetry_zone FOREIGN KEY (zone_id) REFERENCES agricultural_zones(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_zone_lat_lon ON agricultural_zones (latitude, longitude);

INSERT INTO agricultural_zones (id, zone_name, state, latitude, longitude, radius_km, soil_classification, recommended_crops)
VALUES
    ('zone_punjab_central', 'Central Punjab Agro-Climatic Zone', 'Punjab', 30.9010, 75.8573, 60.0, 'Alluvial Deep Loam (pH 7.2)', 'Wheat, Paddy, Mustard, Sugarcane'),
    ('zone_haryana_south', 'South-Western Semi-Arid Zone', 'Haryana', 28.4595, 77.0266, 45.0, 'Sandy Loam (pH 7.9)', 'Mustard, Chickpea, Bajra, Cotton'),
    ('zone_rajasthan_east', 'Eastern Humid Plain Zone', 'Rajasthan', 26.9124, 75.7873, 50.0, 'Clay Loam (pH 7.5)', 'Wheat, Barley, Gram, Mustard')
ON CONFLICT (id) DO NOTHING;

INSERT INTO zone_weather_telemetry (id, zone_id, temperature_celsius, relative_humidity_pct, rainfall_forecast_mm, soil_moisture_pct)
VALUES
    ('tel_001', 'zone_punjab_central', 22.5, 58.0, 5.0, 28.5),
    ('tel_002', 'zone_haryana_south', 24.2, 51.0, 0.0, 22.0)
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 3. CATALOG SERVICE DATABASE (catalog_db)
-- ============================================================================
\c catalog_db;

CREATE TABLE IF NOT EXISTS equipments (
    id VARCHAR(64) PRIMARY KEY,
    vendor_id VARCHAR(64) NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL, -- TRACTOR, HARVESTER, DRONE, SOIL_TEST_KIT, PLANTER
    power_specs VARCHAR(100),
    base_hourly_rate DOUBLE PRECISION NOT NULL,
    acreage_factor DOUBLE PRECISION NOT NULL,
    min_rent_hours INT DEFAULT 2 NOT NULL,
    is_available BOOLEAN DEFAULT TRUE NOT NULL,
    zone_id VARCHAR(64),
    image_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS equipment_pricing_rules (
    id VARCHAR(64) PRIMARY KEY,
    equipment_id VARCHAR(64) NOT NULL,
    season_code VARCHAR(20) NOT NULL, -- KHARIF, RABI, ZAYAD, OFF_SEASON
    surge_multiplier DOUBLE PRECISION DEFAULT 1.0 NOT NULL,
    platform_fee DOUBLE PRECISION DEFAULT 75.0 NOT NULL,
    tax_percentage DOUBLE PRECISION DEFAULT 5.0 NOT NULL,
    CONSTRAINT fk_pricing_equipment FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_equip_vendor ON equipments (vendor_id);
CREATE INDEX IF NOT EXISTS idx_equip_cat ON equipments (category);

INSERT INTO equipments (id, vendor_id, name, category, power_specs, base_hourly_rate, acreage_factor, min_rent_hours, is_available, zone_id, image_url)
VALUES
    ('eq_tractor_55hp', 'usr_vendor_201', 'John Deere 5050D 4WD Tractor', 'TRACTOR', '50 HP Turbocharged, Dual Clutch', 650.0, 40.0, 2, TRUE, 'zone_punjab_central', 'https://assets.agrirent.in/images/jd-5050d.jpg'),
    ('eq_drone_sprayer', 'usr_vendor_201', 'Agri-Hexacopter 16L Drone Sprayer', 'DRONE', '16L Tank, Centrifugal Nozzles, Radar Terrain Avoidance', 450.0, 50.0, 1, TRUE, 'zone_punjab_central', 'https://assets.agrirent.in/images/drone-16l.jpg'),
    ('eq_soil_kit', 'usr_vendor_201', 'Digital Rapid Soil Testing Lab', 'SOIL_TEST_KIT', '14-Parameter NPK, pH, EC, Zinc Optical Spectrophotometer', 300.0, 20.0, 1, TRUE, 'zone_punjab_central', 'https://assets.agrirent.in/images/soil-tester.jpg')
ON CONFLICT (id) DO NOTHING;

INSERT INTO equipment_pricing_rules (id, equipment_id, season_code, surge_multiplier, platform_fee, tax_percentage)
VALUES
    ('pr_001', 'eq_tractor_55hp', 'RABI', 1.0, 75.0, 5.0),
    ('pr_002', 'eq_drone_sprayer', 'RABI', 1.0, 75.0, 5.0),
    ('pr_003', 'eq_soil_kit', 'RABI', 1.0, 50.0, 5.0)
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 4. ORDER SERVICE DATABASE (order_db)
-- ============================================================================
\c order_db;

CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(64) PRIMARY KEY,
    farmer_id VARCHAR(64) NOT NULL,
    vendor_id VARCHAR(64) NOT NULL,
    equipment_id VARCHAR(64) NOT NULL,
    operator_id VARCHAR(64),
    service_type VARCHAR(40) NOT NULL,
    land_acres DOUBLE PRECISION NOT NULL,
    booking_date DATE NOT NULL,
    slot_id VARCHAR(32) NOT NULL,
    estimated_cost DOUBLE PRECISION NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_SLOT_CHECK',
    zone_id VARCHAR(64),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uk_equipment_date_slot UNIQUE (equipment_id, booking_date, slot_id)
);

CREATE INDEX IF NOT EXISTS idx_booking_farmer ON bookings (farmer_id);
CREATE INDEX IF NOT EXISTS idx_booking_vendor ON bookings (vendor_id);
CREATE INDEX IF NOT EXISTS idx_booking_status ON bookings (status);

INSERT INTO bookings (id, farmer_id, vendor_id, equipment_id, operator_id, service_type, land_acres, booking_date, slot_id, estimated_cost, status, zone_id, notes)
VALUES
    ('ord_1001', 'usr_farmer_101', 'usr_vendor_201', 'eq_tractor_55hp', 'op_301', 'TRACTOR_RENTAL', 4.5, CURRENT_DATE + INTERVAL '1 day', 'SLOT_08_12', 3525.0, 'CONFIRMED', 'zone_punjab_central', 'Plowing required for wheat crop cycle'),
    ('ord_1002', 'usr_farmer_101', 'usr_vendor_201', 'eq_drone_sprayer', 'op_302', 'WATER_DRONE', 6.0, CURRENT_DATE - INTERVAL '3 day', 'SLOT_13_17', 2550.0, 'COMPLETED', 'zone_punjab_central', 'Liquid pesticide application on paddy')
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 5. MARKETPLACE SERVICE DATABASE (marketplace_db)
-- ============================================================================
\c marketplace_db;

CREATE TABLE IF NOT EXISTS crop_listings (
    id VARCHAR(64) PRIMARY KEY,
    farmer_id VARCHAR(64) NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    quantity_quintals DOUBLE PRECISION NOT NULL,
    expected_price_per_quintal DOUBLE PRECISION NOT NULL,
    harvest_date VARCHAR(50),
    zone_id VARCHAR(64),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS company_demands (
    id VARCHAR(64) PRIMARY KEY,
    company_name VARCHAR(150) NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    target_quantity_quintals DOUBLE PRECISION NOT NULL,
    offered_price_per_quintal DOUBLE PRECISION NOT NULL,
    delivery_location VARCHAR(200),
    zone_id VARCHAR(64),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS marketplace_bids (
    id VARCHAR(64) PRIMARY KEY,
    listing_id VARCHAR(64) NOT NULL,
    bidder_id VARCHAR(64) NOT NULL,
    bidder_name VARCHAR(100),
    offered_price_per_quintal DOUBLE PRECISION NOT NULL,
    quantity_quintals DOUBLE PRECISION NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO crop_listings (id, farmer_id, crop_name, quantity_quintals, expected_price_per_quintal, harvest_date, zone_id, status, description)
VALUES
    ('list_101', 'usr_farmer_101', 'Wheat (Sharbati A-Grade)', 120.0, 2400.0, '2026-04-10', 'zone_punjab_central', 'OPEN', 'Organic fertilized Sharbati wheat batch with low moisture content (<11%)'),
    ('list_102', 'usr_farmer_101', 'Basmati Rice 1121', 85.0, 3950.0, '2026-03-25', 'zone_punjab_central', 'OPEN', 'Export grade aromatic basmati rice')
ON CONFLICT (id) DO NOTHING;

INSERT INTO company_demands (id, company_name, crop_name, target_quantity_quintals, offered_price_per_quintal, delivery_location, zone_id, status)
VALUES
    ('dem_201', 'ITC Agri Business Ltd', 'Wheat (Sharbati)', 500.0, 2450.0, 'Khanna Silos, Punjab', 'zone_punjab_central', 'ACTIVE'),
    ('dem_202', 'Adani Wilmar Procurement', 'Mustard Seed', 300.0, 5700.0, 'Alwar Processing Hub', 'zone_haryana_south', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 6. PAYMENT SERVICE DATABASE (payment_db)
-- ============================================================================
\c payment_db;

CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(64) PRIMARY KEY,
    booking_id VARCHAR(64) NOT NULL,
    farmer_id VARCHAR(64) NOT NULL,
    vendor_id VARCHAR(64) NOT NULL,
    amount DOUBLE PRECISION NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'INITIATED',
    payment_method VARCHAR(30),
    gateway_order_id VARCHAR(100),
    gateway_payment_id VARCHAR(100),
    idempotency_key VARCHAR(100) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS escrow_wallets (
    id VARCHAR(64) PRIMARY KEY,
    booking_id VARCHAR(64) NOT NULL UNIQUE,
    total_amount DOUBLE PRECISION NOT NULL,
    vendor_amount DOUBLE PRECISION NOT NULL,
    platform_fee DOUBLE PRECISION NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'HELD',
    released_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO transactions (id, booking_id, farmer_id, vendor_id, amount, currency, status, payment_method, gateway_order_id, gateway_payment_id, idempotency_key)
VALUES
    ('tx_3001', 'ord_1002', 'usr_farmer_101', 'usr_vendor_201', 2550.0, 'INR', 'SUCCESS', 'UPI', 'order_rzp_1002', 'pay_rzp_999888', 'idem_1002_full')
ON CONFLICT (id) DO NOTHING;

INSERT INTO escrow_wallets (id, booking_id, total_amount, vendor_amount, platform_fee, status, released_at)
VALUES
    ('escrow_5001', 'ord_1002', 2550.0, 2422.50, 127.50, 'RELEASED', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 7. VENDOR SERVICE DATABASE (vendor_db)
-- ============================================================================
\c vendor_db;

CREATE TABLE IF NOT EXISTS operators (
    id VARCHAR(64) PRIMARY KEY,
    vendor_id VARCHAR(64) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    license_number VARCHAR(50),
    specialization VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS fleet_assets (
    id VARCHAR(64) PRIMARY KEY,
    vendor_id VARCHAR(64) NOT NULL,
    equipment_id VARCHAR(64) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    registration_no VARCHAR(50),
    telematics_device_id VARCHAR(100),
    operating_hours DOUBLE PRECISION DEFAULT 0.0,
    status VARCHAR(30) NOT NULL DEFAULT 'OPERATIONAL',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS maintenance_logs (
    id VARCHAR(64) PRIMARY KEY,
    fleet_asset_id VARCHAR(64) NOT NULL,
    maintenance_type VARCHAR(50) NOT NULL,
    service_date DATE NOT NULL,
    cost_inr DOUBLE PRECISION,
    remarks TEXT,
    servicedBy VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO operators (id, vendor_id, full_name, phone, license_number, specialization, status)
VALUES
    ('op_301', 'usr_vendor_201', 'Harpreet Singh', '+919876543220', 'PB-08-2021-9988', 'TRACTOR, COMBINE_HARVESTER', 'AVAILABLE'),
    ('op_302', 'usr_vendor_201', 'Jaswinder Gill', '+919876543221', 'PB-08-2023-4411', 'DRONE_PILOT, WATER_DRONE', 'AVAILABLE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO fleet_assets (id, vendor_id, equipment_id, serial_number, registration_no, telematics_device_id, operating_hours, status)
VALUES
    ('flt_101', 'usr_vendor_201', 'eq_tractor_55hp', 'JD-5050D-2024-991', 'PB-10-AZ-1122', 'TEL-99881', 420.5, 'OPERATIONAL'),
    ('flt_102', 'usr_vendor_201', 'eq_drone_sprayer', 'AG-DRONE-16L-004', 'DGCA-UIN-77665', 'TEL-77665', 85.0, 'OPERATIONAL')
ON CONFLICT (id) DO NOTHING;


-- ============================================================================
-- 8. AI & ADVISORY DATABASE (ai_db)
-- ============================================================================
\c ai_db;

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS agronomy_articles (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    crop_tag VARCHAR(100) NOT NULL,
    zone_tag VARCHAR(100),
    category VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    author_org VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS vector_documents (
    id VARCHAR(64) PRIMARY KEY,
    doc_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    crop_tag VARCHAR(50),
    zone_id VARCHAR(64),
    embedding_preview TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO agronomy_articles (id, title, crop_tag, zone_tag, category, content, author_org)
VALUES
    ('art_001', 'Yellow Rust Detection and Management in Wheat', 'Wheat', 'Punjab', 'PEST_CONTROL', 'Yellow rust (Puccinia striiformis) appears as powdery yellow stripes along leaf veins. Spray Propiconazole 25 EC @ 0.1% (200 ml in 200 liters of water per acre) immediately upon spot detection.', 'PAU Ludhiana Agronomy Extension'),
    ('art_002', 'Micro-Irrigation Scheduling for Rabi Season', 'Wheat', 'Punjab', 'IRRIGATION', 'Crown Root Initiation (CRI) stage occurs 20-25 days after sowing and is the most critical moisture-sensitive phase. Water deficit at CRI reduces tillering by up to 35%.', 'ICAR Water Technology Center'),
    ('art_003', 'Balanced NPK and Zinc Application in Alkaline Soils', 'General', 'Punjab', 'FERTIGATION', 'In soils with pH > 7.8, phosphorus fixation is high. Apply Single Super Phosphate (SSP) at root depth rather than surface broadcasting, along with 25 kg/ha Zinc Sulphate heptahydrate.', 'National Bureau of Soil Survey')
ON CONFLICT (id) DO NOTHING;

INSERT INTO vector_documents (id, doc_type, title, content, crop_tag, zone_id, embedding_preview)
VALUES
    ('vec_001', 'AGRONOMY_ARTICLE', 'Punjab Wheat Rust Advisory', 'Yellow rust Puccinia striiformis on wheat produces yellow stripes. Treatment: Propiconazole 25 EC 200ml/acre in 200L water. Autonomous drone spraying covers 10 acres in 45 minutes.', 'Wheat', 'zone_punjab_central', '[0.012, 0.441, -0.098, 0.225, 0.812]'),
    ('vec_002', 'EQUIPMENT_MANUAL', 'Autonomous 16L Drone Operation Protocol', 'Hexacopter 16L payload, swath width 4.5 meters, optimal flying height 2.0 meters above canopy. Flow rate 1.8 L/min. Requires certified DGCA remote pilot license.', 'General', 'zone_punjab_central', '[0.045, 0.123, -0.321, 0.551, 0.231]'),
    ('vec_003', 'SOIL_GUIDE', 'Alkaline Alluvial Soil Care', 'For soils with pH between 7.2 and 7.8, broadcast gypsum at 2.5 t/ha if sodicity is detected. Apply chelated zinc EDTA to prevent leaf chlorosis in cereal crops.', 'Alluvial', 'zone_punjab_central', '[0.112, -0.045, 0.654, 0.109, 0.087]')
ON CONFLICT (id) DO NOTHING;
