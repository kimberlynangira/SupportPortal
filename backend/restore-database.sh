#!/bin/bash
# Support Portal Database Restore Script
# This script restores the MySQL database and uploaded files from a backup

# Configuration
DB_USER="support_app"
DB_PASS="Portal@Secure123"
DB_NAME="support_portal"
BACKUP_DIR="/home/kimberly/backups/support-portal"
UPLOADS_DIR="/home/kimberly/Desktop/SupportPortal/backend/uploads"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}Support Portal Restore Script${NC}"
echo -e "${BLUE}================================${NC}\n"

# Check if backup directory exists
if [ ! -d "$BACKUP_DIR" ]; then
    echo -e "${RED}✗ Backup directory not found: $BACKUP_DIR${NC}"
    exit 1
fi

# List available backups
echo -e "${BLUE}Available database backups:${NC}"
ls -lht "$BACKUP_DIR/database"/*.sql.gz 2>/dev/null | nl -w2 -s'. '

echo -e "\n${BLUE}Available upload backups:${NC}"
ls -lht "$BACKUP_DIR/uploads"/*.tar.gz 2>/dev/null | nl -w2 -s'. '

# Ask user which backup to restore
echo -e "\n${YELLOW}WARNING: This will replace your current database and files!${NC}"
read -p "Enter the backup date (YYYYMMDD_HHMMSS) to restore (or 'cancel' to exit): " BACKUP_DATE

if [ "$BACKUP_DATE" = "cancel" ]; then
    echo -e "${BLUE}Restore cancelled.${NC}"
    exit 0
fi

DB_BACKUP="$BACKUP_DIR/database/support_portal_${BACKUP_DATE}.sql.gz"
UPLOADS_BACKUP="$BACKUP_DIR/uploads/uploads_${BACKUP_DATE}.tar.gz"

# Verify backup files exist
if [ ! -f "$DB_BACKUP" ]; then
    echo -e "${RED}✗ Database backup not found: $DB_BACKUP${NC}"
    exit 1
fi

# Confirm restore
echo -e "\n${YELLOW}You are about to restore:${NC}"
echo -e "  Database: $DB_BACKUP"
echo -e "  Uploads:  $UPLOADS_BACKUP"
read -p "Are you sure you want to continue? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo -e "${BLUE}Restore cancelled.${NC}"
    exit 0
fi

# 1. Restore Database
echo -e "\n${BLUE}[1/2] Restoring database...${NC}"
gunzip -c "$DB_BACKUP" | mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Database restored successfully${NC}"
else
    echo -e "${RED}✗ Database restore failed!${NC}"
    exit 1
fi

# 2. Restore Uploads
if [ -f "$UPLOADS_BACKUP" ]; then
    echo -e "\n${BLUE}[2/2] Restoring uploaded files...${NC}"
    
    # Backup current uploads first
    if [ -d "$UPLOADS_DIR" ]; then
        echo -e "${BLUE}Backing up current uploads...${NC}"
        mv "$UPLOADS_DIR" "${UPLOADS_DIR}_backup_$(date +%Y%m%d_%H%M%S)"
    fi
    
    # Restore from backup
    tar -xzf "$UPLOADS_BACKUP" -C "$(dirname "$UPLOADS_DIR")"
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Uploads restored successfully${NC}"
    else
        echo -e "${RED}✗ Uploads restore failed!${NC}"
    fi
else
    echo -e "${YELLOW}⚠ Uploads backup not found: $UPLOADS_BACKUP${NC}"
fi

echo -e "\n${GREEN}================================${NC}"
echo -e "${GREEN}✓ RESTORE COMPLETED${NC}"
echo -e "${GREEN}================================${NC}"
echo -e "Restored from backup: $BACKUP_DATE"
echo -e "Restore completed at: $(date)"
