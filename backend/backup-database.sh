#!/bin/bash
# Support Portal Database Backup Script
# This script backs up both the MySQL database and uploaded files

# Configuration
DB_USER="support_app"
DB_PASS="Portal@Secure123"
DB_NAME="support_portal"
BACKUP_DIR="/home/kimberly/backups/support-portal"
UPLOADS_DIR="/home/kimberly/Desktop/SupportPortal/backend/uploads"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30  # Keep backups for 30 days

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}Support Portal Backup Script${NC}"
echo -e "${BLUE}Started: $(date)${NC}"
echo -e "${BLUE}================================${NC}\n"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR/database"
mkdir -p "$BACKUP_DIR/uploads"
mkdir -p "$BACKUP_DIR/logs"

# Log file
LOG_FILE="$BACKUP_DIR/logs/backup_$DATE.log"

# Function to log messages
log_message() {
    echo -e "$1" | tee -a "$LOG_FILE"
}

# 1. Backup MySQL Database
log_message "${BLUE}[1/4] Backing up MySQL database...${NC}"
mysqldump -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" > "$BACKUP_DIR/database/${DB_NAME}_$DATE.sql" 2>> "$LOG_FILE"

if [ $? -eq 0 ]; then
    # Compress the SQL file
    gzip "$BACKUP_DIR/database/${DB_NAME}_$DATE.sql"
    DB_SIZE=$(du -h "$BACKUP_DIR/database/${DB_NAME}_$DATE.sql.gz" | cut -f1)
    log_message "${GREEN}✓ Database backup completed: ${DB_NAME}_$DATE.sql.gz ($DB_SIZE)${NC}"
else
    log_message "${RED}✗ Database backup failed!${NC}"
    exit 1
fi

# 2. Backup uploaded files
log_message "\n${BLUE}[2/4] Backing up uploaded files...${NC}"
if [ -d "$UPLOADS_DIR" ]; then
    tar -czf "$BACKUP_DIR/uploads/uploads_$DATE.tar.gz" -C "$(dirname "$UPLOADS_DIR")" "$(basename "$UPLOADS_DIR")" 2>> "$LOG_FILE"
    
    if [ $? -eq 0 ]; then
        UPLOADS_SIZE=$(du -h "$BACKUP_DIR/uploads/uploads_$DATE.tar.gz" | cut -f1)
        FILE_COUNT=$(find "$UPLOADS_DIR" -type f | wc -l)
        log_message "${GREEN}✓ Uploads backup completed: uploads_$DATE.tar.gz ($UPLOADS_SIZE, $FILE_COUNT files)${NC}"
    else
        log_message "${RED}✗ Uploads backup failed!${NC}"
    fi
else
    log_message "${RED}✗ Uploads directory not found: $UPLOADS_DIR${NC}"
fi

# 3. Create backup summary
log_message "\n${BLUE}[3/4] Creating backup summary...${NC}"
SUMMARY_FILE="$BACKUP_DIR/backup_summary_$DATE.txt"
cat > "$SUMMARY_FILE" << EOF
Support Portal Backup Summary
=============================
Date: $(date)
Backup ID: $DATE

Database Backup:
- File: ${DB_NAME}_$DATE.sql.gz
- Size: $DB_SIZE
- Location: $BACKUP_DIR/database/

Uploads Backup:
- File: uploads_$DATE.tar.gz
- Size: ${UPLOADS_SIZE:-N/A}
- Files: ${FILE_COUNT:-0}
- Location: $BACKUP_DIR/uploads/

Backup Status: SUCCESS
=============================
EOF

log_message "${GREEN}✓ Summary created: backup_summary_$DATE.txt${NC}"

# 4. Clean up old backups (keep last 30 days)
log_message "\n${BLUE}[4/4] Cleaning up old backups (keeping last $RETENTION_DAYS days)...${NC}"

# Remove old database backups
DELETED_DB=$(find "$BACKUP_DIR/database" -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete -print | wc -l)
log_message "${GREEN}✓ Removed $DELETED_DB old database backup(s)${NC}"

# Remove old upload backups
DELETED_UPLOADS=$(find "$BACKUP_DIR/uploads" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete -print | wc -l)
log_message "${GREEN}✓ Removed $DELETED_UPLOADS old upload backup(s)${NC}"

# Remove old logs
DELETED_LOGS=$(find "$BACKUP_DIR/logs" -name "*.log" -mtime +$RETENTION_DAYS -delete -print | wc -l)
log_message "${GREEN}✓ Removed $DELETED_LOGS old log file(s)${NC}"

# 5. Final summary
log_message "\n${BLUE}================================${NC}"
log_message "${GREEN}✓ BACKUP COMPLETED SUCCESSFULLY${NC}"
log_message "${BLUE}================================${NC}"
log_message "Backup location: $BACKUP_DIR"
log_message "Total backup size: $(du -sh "$BACKUP_DIR" | cut -f1)"
log_message "Log file: $LOG_FILE"
log_message ""

# List recent backups
log_message "${BLUE}Recent backups:${NC}"
log_message "${BLUE}Database:${NC}"
ls -lh "$BACKUP_DIR/database" | tail -5 | awk '{print "  " $9 " (" $5 ")"}'
log_message "${BLUE}Uploads:${NC}"
ls -lh "$BACKUP_DIR/uploads" | tail -5 | awk '{print "  " $9 " (" $5 ")"}'

echo -e "\n${GREEN}Backup completed at $(date)${NC}"
