-- SheDrive (أمان) - Database Schema
-- Compatible with Egyptian Law 87/2018
-- Target: PostgreSQL with PostGIS

-- Extensions
CREATE EXTENSION IF NOT EXISTS postgis;

-- Users Table (Identity)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE NOT NULL,
    user_type VARCHAR(10) CHECK (user_type IN ('rider', 'driver', 'admin')),
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    profile_pic TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_banned BOOLEAN DEFAULT FALSE,
    gender_verified BOOLEAN DEFAULT FALSE,
    age_verified BOOLEAN DEFAULT FALSE,
    law_enforcement_consent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Rider Extensions
CREATE TABLE riders (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    face_scan_verified BOOLEAN DEFAULT FALSE,
    face_scan_expiry TIMESTAMP WITH TIME ZONE,
    preferred_payment VARCHAR(10) CHECK (preferred_payment IN ('cash', 'card', 'wallet')),
    wallet_balance NUMERIC(10, 2) DEFAULT 0.00
);

-- Driver Extensions
CREATE TABLE drivers (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    address TEXT,
    commission_rate NUMERIC(4, 2) DEFAULT 0.20,
    total_earnings NUMERIC(15, 2) DEFAULT 0.00,
    online_status BOOLEAN DEFAULT FALSE,
    last_location GEOGRAPHY(POINT, 4326),
    is_verified BOOLEAN DEFAULT FALSE,
    professional_license_number VARCHAR(50),
    criminal_record_verified BOOLEAN DEFAULT FALSE,
    car_model_year INT CHECK (car_model_year >= 2000),
    drug_test_expiry DATE
);

-- Documents
CREATE TABLE driver_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    driver_id UUID REFERENCES users(id),
    type VARCHAR(30), -- national_id, license, etc.
    url TEXT NOT NULL,
    expiry_date DATE,
    status VARCHAR(10) DEFAULT 'pending',
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Rides
CREATE TABLE rides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id UUID REFERENCES users(id),
    driver_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'requested',
    pickup GEOGRAPHY(POINT, 4326) NOT NULL,
    dropoff GEOGRAPHY(POINT, 4326) NOT NULL,
    estimated_fare NUMERIC(10, 2),
    final_fare NUMERIC(10, 2),
    payment_method VARCHAR(10),
    payment_status VARCHAR(10) DEFAULT 'pending',
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_by VARCHAR(10)
);

-- Payments & Taxes
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ride_id UUID REFERENCES rides(id),
    amount NUMERIC(10, 2) NOT NULL,
    vat_14 NUMERIC(10, 2), -- 14% Egyptian VAT
    commission NUMERIC(10, 2),
    driver_earning NUMERIC(10, 2),
    transaction_id VARCHAR(100),
    is_tax_invoice_issued BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Maintenance
CREATE TABLE maintenance_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    address TEXT,
    location GEOGRAPHY(POINT, 4326),
    services TEXT[],
    discount_percentage INT DEFAULT 50
);

-- Indices for performance
CREATE INDEX idx_drivers_location ON drivers USING GIST (last_location);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_rides_status ON rides(status);
