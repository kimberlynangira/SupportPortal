# 🚀 FILE PROCESSING FEATURE - QUICK START GUIDE

## 📦 What This Adds

Your Support Portal can now:
- ✅ **Extract data from uploaded files** (CSV, Excel, PDF, Word, JSON, TXT)
- ✅ **Store extracted data in database** for searching and analysis
- ✅ **View data in beautiful table interface** with modal viewer
- ✅ **Track processing status** (pending, processing, completed, failed)
- ✅ **Process files on-demand** with one click
- ✅ **Query extracted data via API** for reporting and analytics

---

## 🎯 Quick Implementation (15 minutes)

### 📥 FILES TO DOWNLOAD/COPY

1. **fileProcessor.js** → Goes to `backend/utils/fileProcessor.js`
2. **add_file_processing.sql** → Run with MySQL
3. **processing_routes.js** → Copy routes into `backend/server.js`
4. **FRONTEND_EDITS.txt** → Instructions for editing `SupportPortal.jsx`
5. **IMPLEMENTATION_GUIDE.txt** → Detailed step-by-step guide

---

## ⚡ SUPER QUICK START (Copy/Paste Commands)

### Backend Setup (5 minutes)

```bash
# 1. Go to backend folder
cd ~/Desktop/SupportPortal/backend

# 2. Install packages
npm install csv-parser xlsx pdf-parse mammoth

# 3. Create utils folder
mkdir -p utils

# 4. Copy fileProcessor.js to utils folder
# (Download fileProcessor.js from Claude's workspace first)
cp /path/to/fileProcessor.js ./utils/

# 5. Run database migration
mysql -u root -p supportportal < /path/to/add_file_processing.sql

# 6. Add routes to server.js
# Open server.js and:
#   - Add at top: const FileProcessor = require('./utils/fileProcessor');
#   - Copy all 5 routes from processing_routes.js to server.js (before app.listen())

# 7. Restart server
node server.js
```

### Frontend Setup (5 minutes)

```bash
# Open SupportPortal.jsx and make 5 edits:
# See FRONTEND_EDITS.txt for exact line changes

# 1. Add state variables (line ~17)
# 2. Add functions (before renderUploadProgress)
# 3. Add {renderDataModal()} call
# 4. Replace action buttons section
# 5. Add processing status badges

# Save and done!
```

---

## 🎨 VISUAL GUIDE

### Before
```
[File List]
📄 customers.csv
   Download | Delete
```

### After
```
[File List]
📄 customers.csv  ✅ Processed (100 records)
   Download | ⚙️ Process | 📊 View Data | Delete
```

When you click **📊 View Data**:
```
┌─────────────────────────────────────────┐
│  customers.csv                          │
│  100 records extracted                  │
├─────────────────────────────────────────┤
│ Row # │ Name      │ Email            │  │
│ 1     │ John Doe  │ john@example.com │  │
│ 2     │ Jane      │ jane@example.com │  │
└─────────────────────────────────────────┘
```

---

## 📊 DATABASE SCHEMA

### New Tables

**file_data** - Stores extracted data
```sql
id, file_id, row_number, column_name, column_value, data_type, extracted_at
```

**processing_jobs** - Tracks processing jobs
```sql
id, file_id, status, started_at, completed_at, error_message, records_processed
```

### Updated Tables

**files** - Added columns
```sql
processing_status, processed_at, processing_error, rows_extracted
```

---

## 🔧 API ENDPOINTS

### Process a file
```http
POST /api/process/:id
Response: { success: true, data: { extractedRows: 100 } }
```

### Get extracted data
```http
GET /api/data/:id
Response: { success: true, data: [...], recordCount: 100 }
```

### Get processing status
```http
GET /api/process/status/:id
Response: { success: true, status: { processing_status: 'completed' } }
```

### Batch process files
```http
POST /api/process/batch
Body: { fileIds: [1, 2, 3] }
```

### Get statistics
```http
GET /api/process/stats
Response: { total_files: 50, processed_files: 30, ... }
```

---

## 🧪 TESTING GUIDE

### Test with CSV
```csv
name,email,age
John Doe,john@example.com,30
Jane Smith,jane@example.com,25
```

Upload → Click ⚙️ → Wait → Click 📊 → See table!

### Test with Excel
Create .xlsx with data → Upload → Process → View

### Test with PDF
Upload any PDF → Process → See extracted text

---

## 🐛 TROUBLESHOOTING

### "Cannot find module 'csv-parser'"
```bash
cd backend
npm install csv-parser xlsx pdf-parse mammoth
```

### "Unknown column 'processing_status'"
```bash
mysql -u root -p supportportal < add_file_processing.sql
```

### Process button doesn't show
- Must be on 192.168.1.x network
- Must have upload permissions
- Check userAccess.canUpload in console

### Processing fails
- Check backend console for errors
- Verify file format is supported
- Check file isn't corrupted

### Modal shows empty
- Check browser console
- Verify file shows "✅ Processed" badge
- Query database: `SELECT * FROM file_data WHERE file_id = X`

---

## 📈 WHAT YOU CAN DO NOW

### 1. Data Analytics
```sql
-- Get all customer emails from uploaded files
SELECT DISTINCT column_value 
FROM file_data 
WHERE column_name = 'email';
```

### 2. Search Across Files
```sql
-- Find all rows containing specific value
SELECT f.originalName, fd.row_number, fd.column_name, fd.column_value
FROM file_data fd
JOIN files f ON fd.file_id = f.id
WHERE fd.column_value LIKE '%search_term%';
```

### 3. Generate Reports
```sql
-- Processing summary
SELECT 
  COUNT(*) as total,
  SUM(CASE WHEN processing_status='completed' THEN 1 ELSE 0 END) as processed,
  SUM(rows_extracted) as total_records
FROM files;
```

### 4. Automate Workflows
- Trigger actions when file is processed
- Send notifications with extracted data
- Export data to other systems
- Generate insights automatically

---

## 🚀 ADVANCED FEATURES (Future)

- **Auto-process on upload** - Process files automatically
- **Data validation** - Check for required columns
- **Export data** - Export extracted data back to CSV/Excel
- **Scheduled processing** - Process files at specific times
- **Webhooks** - Notify external systems when processing completes
- **AI analysis** - Use Claude API to analyze extracted data

---

## 📞 SUPPORT

If you need help:
1. Check IMPLEMENTATION_GUIDE.txt for detailed steps
2. Check FRONTEND_EDITS.txt for exact code changes
3. Check backend console for error messages
4. Check browser console for frontend errors

---

## ✅ CHECKLIST

- [ ] Installed npm packages (csv-parser, xlsx, pdf-parse, mammoth)
- [ ] Created backend/utils folder
- [ ] Copied fileProcessor.js to utils folder
- [ ] Ran SQL migration
- [ ] Added routes to server.js
- [ ] Added require statement for FileProcessor
- [ ] Made 5 edits to SupportPortal.jsx
- [ ] Restarted backend server
- [ ] Tested with CSV file
- [ ] Verified data in database
- [ ] Tested modal viewer

---

**Estimated Time: 15 minutes**  
**Difficulty: Easy (mostly copy/paste)**  
**Result: Production-ready file processing! 🎉**