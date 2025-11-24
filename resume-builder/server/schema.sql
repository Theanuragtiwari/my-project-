-- Create database and table for storing resumes
CREATE DATABASE IF NOT EXISTS iwp_resumes DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE iwp_resumes;

CREATE TABLE IF NOT EXISTS resumes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  name VARCHAR(255) NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(100) NULL,
  location VARCHAR(255) NULL,
  raw_xml LONGTEXT,
  summary TEXT,
  education TEXT,
  skills TEXT,
  experience TEXT,
  projects TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
