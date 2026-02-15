#!/bin/bash

echo "🚀 Processing all pending CSV files..."

# Use sudo for MySQL access
sudo mysql -u root -N -B -e "
USE support_portal;
SELECT id 
FROM files 
WHERE processing_status='pending' 
  AND (original_name LIKE '%.csv' OR original_name LIKE '%.CSV')
ORDER BY uploaded_at DESC;
" | while read file_id; do
    echo "Processing file ID: $file_id"
    curl -X POST http://localhost:5000/api/process/$file_id
    echo ""
    sleep 2
done

echo "✅ All CSV files processed!"
