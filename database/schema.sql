-- CropCalendar 3.0 Database Schema
-- Agricultural Advisory System Database

-- Create database
CREATE DATABASE IF NOT EXISTS crop_calendar_db;
USE crop_calendar_db;

-- Users table for authentication
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    farm_location VARCHAR(100),
    farm_size DECIMAL(10,2), -- in acres
    primary_crops TEXT, -- JSON array of crops
    experience_years INT DEFAULT 0,
    profile_image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User sessions table
CREATE TABLE user_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Crop calendars table
CREATE TABLE crop_calendars (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    planting_date DATE,
    expected_harvest_date DATE,
    farm_location JSON, -- {latitude, longitude, address}
    status ENUM('planned', 'planted', 'growing', 'harvested') DEFAULT 'planned',
    satellite_data JSON, -- Store satellite insights
    weather_alerts JSON, -- Store weather notifications
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- SOS Emergency requests table
CREATE TABLE sos_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    ticket_number VARCHAR(20) UNIQUE NOT NULL,
    emergency_type ENUM('crop_disease', 'pest_attack', 'weather_damage', 'irrigation_issue', 'market_emergency', 'other') NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    description TEXT NOT NULL,
    location JSON, -- {latitude, longitude, address}
    contact_phone VARCHAR(20),
    images JSON, -- Array of image URLs
    status ENUM('pending', 'assigned', 'in_progress', 'resolved', 'closed') DEFAULT 'pending',
    assigned_expert_id INT,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Agricultural experts table
CREATE TABLE agricultural_experts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    specialization VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    experience_years INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_cases_handled INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Market data table for mandi prices
CREATE TABLE mandi_prices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    commodity VARCHAR(100) NOT NULL,
    variety VARCHAR(100),
    market_name VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    district VARCHAR(50),
    min_price DECIMAL(10,2),
    max_price DECIMAL(10,2),
    modal_price DECIMAL(10,2),
    arrival_date DATE,
    grade VARCHAR(50),
    data_source VARCHAR(50) DEFAULT 'AGMARKNET',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Weather alerts table
CREATE TABLE weather_alerts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    location JSON, -- {latitude, longitude, address}
    alert_type ENUM('temperature', 'rainfall', 'wind', 'humidity', 'severe_weather') NOT NULL,
    severity ENUM('info', 'warning', 'severe', 'extreme') DEFAULT 'info',
    message TEXT NOT NULL,
    valid_from TIMESTAMP NOT NULL,
    valid_until TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Government schemes table
CREATE TABLE government_schemes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    scheme_name VARCHAR(200) NOT NULL,
    scheme_type VARCHAR(100),
    description TEXT,
    eligibility_criteria TEXT,
    benefits TEXT,
    application_process TEXT,
    required_documents JSON, -- Array of document names
    contact_info JSON, -- Phone, email, website
    state VARCHAR(50),
    district VARCHAR(50),
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User preferences table
CREATE TABLE user_preferences (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    notification_preferences JSON, -- Email, SMS, push settings
    measurement_units ENUM('metric', 'imperial') DEFAULT 'metric',
    theme_preference ENUM('light', 'dark', 'auto') DEFAULT 'light',
    privacy_settings JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Audit log for tracking user actions
CREATE TABLE audit_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);
CREATE INDEX idx_calendars_user_crop ON crop_calendars(user_id, crop_name);
CREATE INDEX idx_sos_user_status ON sos_requests(user_id, status);
CREATE INDEX idx_sos_ticket ON sos_requests(ticket_number);
CREATE INDEX idx_mandi_commodity_date ON mandi_prices(commodity, arrival_date);
CREATE INDEX idx_weather_alerts_user ON weather_alerts(user_id, is_active);

-- Insert sample agricultural experts
INSERT INTO agricultural_experts (name, specialization, phone, email, experience_years, rating) VALUES
('Dr. Rajesh Kumar', 'Crop Disease Management', '+91-9876543210', 'rajesh.kumar@agri.gov.in', 15, 4.8),
('Dr. Priya Sharma', 'Pest Control', '+91-9876543211', 'priya.sharma@agri.gov.in', 12, 4.7),
('Dr. Anil Singh', 'Soil Health', '+91-9876543212', 'anil.singh@agri.gov.in', 18, 4.9),
('Dr. Meera Patel', 'Water Management', '+91-9876543213', 'meera.patel@agri.gov.in', 10, 4.6),
('Dr. Suresh Reddy', 'Sustainable Farming', '+91-9876543214', 'suresh.reddy@agri.gov.in', 14, 4.8);

-- Insert sample government schemes
INSERT INTO government_schemes (scheme_name, scheme_type, description, eligibility_criteria, benefits, contact_info, state, is_active) VALUES
('PM-KISAN', 'Direct Benefit Transfer', 'Financial support to farmer families', 'Small and marginal farmers with cultivable land', 'Rs 6000 per year in 3 installments', '{"phone": "1800-115-526", "website": "pmkisan.gov.in"}', 'All India', TRUE),
('Pradhan Mantri Fasal Bima Yojana', 'Crop Insurance', 'Comprehensive crop insurance scheme', 'All farmers growing notified crops', 'Crop loss compensation', '{"phone": "1800-180-1551", "website": "pmfby.gov.in"}', 'All India', TRUE),
('Soil Health Card Scheme', 'Soil Testing', 'Soil nutrient testing and recommendations', 'All farmers', 'Free soil testing and nutrient recommendations', '{"phone": "1800-180-1551"}', 'All India', TRUE);

-- Create views for common queries
CREATE VIEW user_dashboard AS
SELECT 
    u.id,
    u.username,
    u.full_name,
    u.farm_location,
    u.farm_size,
    u.primary_crops,
    COUNT(cc.id) as total_calendars,
    COUNT(CASE WHEN sos.status = 'pending' THEN 1 END) as pending_sos_requests
FROM users u
LEFT JOIN crop_calendars cc ON u.id = cc.user_id
LEFT JOIN sos_requests sos ON u.id = sos.user_id
WHERE u.is_active = TRUE
GROUP BY u.id;

-- Stored procedures for common operations

-- Procedure to create a new user
DELIMITER //
CREATE PROCEDURE CreateUser(
    IN p_username VARCHAR(50),
    IN p_email VARCHAR(100),
    IN p_password_hash VARCHAR(255),
    IN p_full_name VARCHAR(100),
    IN p_phone VARCHAR(20),
    IN p_farm_location VARCHAR(100)
)
BEGIN
    DECLARE user_exists INT DEFAULT 0;
    
    -- Check if user already exists
    SELECT COUNT(*) INTO user_exists 
    FROM users 
    WHERE username = p_username OR email = p_email;
    
    IF user_exists > 0 THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'User with this username or email already exists';
    ELSE
        INSERT INTO users (username, email, password_hash, full_name, phone, farm_location)
        VALUES (p_username, p_email, p_password_hash, p_full_name, p_phone, p_farm_location);
        
        -- Create default preferences
        INSERT INTO user_preferences (user_id) 
        VALUES (LAST_INSERT_ID());
    END IF;
END //
DELIMITER ;

-- Procedure to authenticate user
DELIMITER //
CREATE PROCEDURE AuthenticateUser(
    IN p_username VARCHAR(50),
    IN p_password_hash VARCHAR(255)
)
BEGIN
    SELECT id, username, email, full_name, is_active, email_verified
    FROM users 
    WHERE (username = p_username OR email = p_username) 
    AND password_hash = p_password_hash 
    AND is_active = TRUE;
END //
DELIMITER ;

-- Function to generate SOS ticket number
DELIMITER //
CREATE FUNCTION GenerateSOSTicket() RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    DECLARE ticket_num VARCHAR(20);
    SET ticket_num = CONCAT('SOS', YEAR(NOW()), LPAD(FLOOR(RAND() * 999999), 6, '0'));
    RETURN ticket_num;
END //
DELIMITER ;

-- Trigger to update user's updated_at timestamp
DELIMITER //
CREATE TRIGGER update_user_timestamp 
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END //
DELIMITER ;

-- Sample data for testing (remove in production)
INSERT INTO users (username, email, password_hash, full_name, phone, farm_location, farm_size, primary_crops) VALUES
('farmer1', 'farmer1@example.com', 'hashed_password_1', 'Rajesh Kumar Farmer', '+91-9876543201', 'Haryana, India', 5.5, '["wheat", "rice", "sugarcane"]'),
('farmer2', 'farmer2@example.com', 'hashed_password_2', 'Priya Singh Farmer', '+91-9876543202', 'Punjab, India', 3.2, '["cotton", "wheat"]'),
('farmer3', 'farmer3@example.com', 'hashed_password_3', 'Anil Reddy Farmer', '+91-9876543203', 'Karnataka, India', 7.8, '["rice", "sugarcane", "cotton"]');
