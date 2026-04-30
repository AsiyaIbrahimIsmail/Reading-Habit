-- MySQL Schema for Personal Book Reading System
-- Run this script in MySQL to create the database and tables

CREATE DATABASE IF NOT EXISTS personal_book_reading;
USE personal_book_reading;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    avatar VARCHAR(255) DEFAULT '',
    bio TEXT,
    favorite_genres TEXT,
    reading_goal INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Books Table
CREATE TABLE IF NOT EXISTS books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(100) NOT NULL,
    genre VARCHAR(50),
    total_pages INT NOT NULL,
    current_page INT DEFAULT 0,
    status ENUM('want_to_read', 'currently_reading', 'completed', 'abandoned') DEFAULT 'want_to_read',
    rating DECIMAL(2,1),
    start_date DATETIME,
    finish_date DATETIME,
    description TEXT,
    cover_image VARCHAR(255) DEFAULT '',
    isbn VARCHAR(20),
    publisher VARCHAR(100),
    publish_year INT,
    pdf_file VARCHAR(255) DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_title (title),
    INDEX idx_author (author)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notes Table
CREATE TABLE IF NOT EXISTS notes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    page_number INT,
    note_type ENUM('note', 'quote', 'summary', 'idea') DEFAULT 'note',
    is_favorite BOOLEAN DEFAULT FALSE,
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_book_id (book_id),
    INDEX idx_note_type (note_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reading Sessions Table
CREATE TABLE IF NOT EXISTS reading_sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    start_page INT NOT NULL,
    end_page INT NOT NULL,
    time_spent INT NOT NULL COMMENT 'Time spent in minutes',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_book_id (book_id),
    INDEX idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- RELATIONSHIPS
-- ============================================

-- One User -> Many Books (user_id in books)
-- One Book -> Many Notes (book_id in notes)
-- One Book -> Many Reading Sessions (book_id in reading_sessions)
-- One User -> Many Notes (user_id in notes)
-- One User -> Many Reading Sessions (user_id in reading_sessions)

-- ============================================
-- SAMPLE DATA (Optional)
-- ============================================

-- Insert sample user (password: password123)
INSERT INTO users (username, email, password, first_name, last_name, bio, favorite_genres, reading_goal)
VALUES 
(
    'demo_user',
    'demo@example.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyDAXmJ1G1/XK2',
    'Demo',
    'User',
    'Avid reader and book enthusiast',
    '["Fiction", "Science Fiction", "Mystery"]',
    24
);

-- Insert sample books
INSERT INTO books (user_id, title, author, genre, total_pages, current_page, status, rating, start_date, finish_date, description)
VALUES
(1, 'The Great Gatsby', 'F. Scott Fitzgerald', 'Classic Fiction', 180, 90, 'currently_reading', 4.0, '2026-01-15', NULL, 'A story of the mysteriously wealthy Jay Gatsby and his love for Daisy Buchanan.'),
(1, '1984', 'George Orwell', 'Dystopian Fiction', 328, 328, 'completed', 5.0, '2025-12-01', '2025-12-20', 'A dystopian social science fiction novel about a totalitarian regime.'),
(1, 'To Kill a Mockingbird', 'Harper Lee', 'Southern Gothic', 281, 0, 'want_to_read', NULL, NULL, NULL, 'A novel about racial injustice in the American South.');

-- Insert sample notes
INSERT INTO notes (user_id, book_id, title, content, page_number, note_type, is_favorite)
VALUES
(1, 1, 'Opening Line', 'In my younger and more vulnerable years my father gave me some advice that I have been turning over in my mind ever since.', 1, 'quote', TRUE),
(1, 2, 'Big Brother', 'Big Brother is watching you.', 1, 'quote', TRUE),
(1, 1, 'Character Analysis', 'Gatsby represents the American dream and its corruption through materialism.', NULL, 'note', FALSE);

-- Insert sample reading sessions
INSERT INTO reading_sessions (user_id, book_id, date, start_page, end_page, time_spent, notes)
VALUES
(1, 1, '2026-01-15 10:00:00', 1, 30, 45, 'Great introduction to the story'),
(1, 1, '2026-01-16 14:00:00', 31, 60, 30, 'Gatsby''s party descriptions are vivid'),
(1, 2, '2025-12-05 09:00:00', 1, 50, 60, 'Started the book, very dark atmosphere'),
(1, 2, '2025-12-20 20:00:00', 300, 328, 45, 'Finished the book!');

-- ============================================
-- VIEWS (Optional - for reporting)
-- ============================================

-- Create view for book statistics
CREATE OR REPLACE VIEW book_statistics AS
SELECT 
    user_id,
    status,
    COUNT(*) as count,
    SUM(total_pages) as total_pages,
    AVG(rating) as avg_rating
FROM books
GROUP BY user_id, status;

-- Create view for reading statistics
CREATE OR REPLACE VIEW reading_statistics AS
SELECT 
    rs.user_id,
    rs.book_id,
    b.title,
    COUNT(*) as session_count,
    SUM(rs.end_page - rs.start_page) as total_pages_read,
    SUM(rs.time_spent) as total_time_minutes
FROM reading_sessions rs
JOIN books b ON rs.book_id = b.id
GROUP BY rs.user_id, rs.book_id, b.title;