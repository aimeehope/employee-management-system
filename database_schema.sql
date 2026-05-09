-- Employee Management System Database Schema
-- Run this script in MySQL to create all required tables

CREATE DATABASE IF NOT EXISTS Employee_management;
USE Employee_management;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('hr', 'employee') NOT NULL DEFAULT 'employee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff table
CREATE TABLE IF NOT EXISTS staffs (
    staffId INT AUTO_INCREMENT PRIMARY KEY,
    stafffirstname VARCHAR(50) NOT NULL,
    stafflastname VARCHAR(50) NOT NULL,
    staffphone VARCHAR(20),
    staffposition VARCHAR(100),
    staffgender ENUM('Male', 'Female', 'Other'),
    dob DATE,
    salary DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Departments table
CREATE TABLE IF NOT EXISTS departments (
    departmentId INT AUTO_INCREMENT PRIMARY KEY,
    departmentname VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave table (note: 'leave' is a reserved word in SQL, so we use backticks)
CREATE TABLE IF NOT EXISTS `leave` (
    leaveId INT AUTO_INCREMENT PRIMARY KEY,
    leavecode VARCHAR(50) NOT NULL,
    staffId INT,
    departmentId INT,
    leaveperiod VARCHAR(100),
    date_issues DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staffId) REFERENCES staffs(staffId) ON DELETE SET NULL,
    FOREIGN KEY (departmentId) REFERENCES departments(departmentId) ON DELETE SET NULL
);

-- Adverts table
CREATE TABLE IF NOT EXISTS adverts (
    advertId INT AUTO_INCREMENT PRIMARY KEY,
    advert_title VARCHAR(255) NOT NULL,
    advert_description TEXT,
    advert_type VARCHAR(50),
    valid_until DATE,
    post_date DATE,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Job posts table
CREATE TABLE IF NOT EXISTS jobposts (
    jobId INT AUTO_INCREMENT PRIMARY KEY,
    job_title VARCHAR(255) NOT NULL,
    job_description TEXT,
    department VARCHAR(100),
    require_qualification TEXT,
    experience VARCHAR(100),
    post_date DATE,
    deadline DATE,
    status ENUM('open', 'closed') DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert a default HR user for testing (password: admin123)
INSERT IGNORE INTO users (username, password, role) VALUES ('admin', 'admin123', 'hr');