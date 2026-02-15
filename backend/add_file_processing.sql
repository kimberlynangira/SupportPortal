-- Add processing_status column to files table
ALTER TABLE files 
ADD COLUMN processing_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
ADD COLUMN processed_at TIMESTAMP NULL DEFAULT NULL,
ADD COLUMN error_message TEXT NULL;

-- Create file_data table for extracted content
CREATE TABLE IF NOT EXISTS file_data (
    id INT PRIMARY KEY AUTO_INCREMENT,
    file_id INT NOT NULL,
    content_type VARCHAR(50) NOT NULL COMMENT 'text, table, metadata',
    content_key VARCHAR(255) NULL COMMENT 'For tables: column names, For metadata: key names',
    content_value TEXT NULL,
    section_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
    INDEX idx_file_id (file_id),
    INDEX idx_content_type (content_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create processing_jobs table for tracking
CREATE TABLE IF NOT EXISTS processing_jobs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    file_id INT NOT NULL,
    status ENUM('queued', 'processing', 'completed', 'failed') DEFAULT 'queued',
    started_at TIMESTAMP NULL DEFAULT NULL,
    completed_at TIMESTAMP NULL DEFAULT NULL,
    error_message TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
    INDEX idx_file_id (file_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
