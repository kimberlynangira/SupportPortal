// server.js - Main Backend Server
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Initialize Express app
const app = express();
const PORT = 3001;

// Middleware
app.use(cors()); // Allow requests from React app
app.use(express.json()); // Parse JSON bodies
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Configure multer for file uploads
// This is like a "file catcher" that saves files to disk
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Where to save files
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // How to name files: timestamp + original name
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Optional: filter allowed file types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|txt|doc|docx|zip/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// In-memory database (for demo purposes)
// In production, use a real database like PostgreSQL or MongoDB
let filesDatabase = [];

// Load existing files from uploads directory on startup
function loadExistingFiles() {
  if (fs.existsSync(uploadDir)) {
    const existingFiles = fs.readdirSync(uploadDir);
    existingFiles.forEach(filename => {
      const filePath = path.join(uploadDir, filename);
      const stats = fs.statSync(filePath);
      
      filesDatabase.push({
        id: Date.now() + Math.random(),
        name: filename,
        originalName: filename,
        size: stats.size,
        uploadedBy: 'System',
        uploadedAt: stats.birthtime,
        type: path.extname(filename),
        path: filePath
      });
    });
  }
}

loadExistingFiles();

// ===== ROUTES (API ENDPOINTS) =====

// 1. HEALTH CHECK - Test if server is running
app.get('/', (req, res) => {
  res.json({
    message: 'Support Portal API is running!',
    version: '1.0.0',
    endpoints: {
      upload: 'POST /api/upload',
      getFiles: 'GET /api/files',
      getFile: 'GET /api/files/:id',
      deleteFile: 'DELETE /api/files/:id',
      downloadFile: 'GET /api/download/:id'
    }
  });
});

// 2. UPLOAD FILE - Receives and saves files
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Create file record
    const fileRecord = {
      id: Date.now() + Math.random(),
      name: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      uploadedBy: req.body.uploadedBy || 'Anonymous',
      uploadedAt: new Date().toISOString(),
      type: req.file.mimetype,
      path: req.file.path
    };

    // Save to "database"
    filesDatabase.push(fileRecord);

    // Send response
    res.status(201).json({
      message: 'File uploaded successfully',
      file: fileRecord
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// 3. UPLOAD MULTIPLE FILES
app.post('/api/upload-multiple', upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const uploadedFiles = req.files.map(file => {
      const fileRecord = {
        id: Date.now() + Math.random(),
        name: file.filename,
        originalName: file.originalname,
        size: file.size,
        uploadedBy: req.body.uploadedBy || 'Anonymous',
        uploadedAt: new Date().toISOString(),
        type: file.mimetype,
        path: file.path
      };

      filesDatabase.push(fileRecord);
      return fileRecord;
    });

    res.status(201).json({
      message: `${uploadedFiles.length} files uploaded successfully`,
      files: uploadedFiles
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// 4. GET ALL FILES - Returns list of all files
app.get('/api/files', (req, res) => {
  try {
    // Optional: Add pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const paginatedFiles = filesDatabase.slice(startIndex, endIndex);

    res.json({
      files: paginatedFiles,
      total: filesDatabase.length,
      page: page,
      totalPages: Math.ceil(filesDatabase.length / limit)
    });

  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ error: 'Failed to fetch files' });
  }
});

// 5. GET SINGLE FILE INFO - Returns info about one file
app.get('/api/files/:id', (req, res) => {
  try {
    const fileId = parseFloat(req.params.id);
    const file = filesDatabase.find(f => f.id === fileId);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json({ file });

  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

// 6. DOWNLOAD FILE - Sends file to user
app.get('/api/download/:id', (req, res) => {
  try {
    const fileId = parseFloat(req.params.id);
    const file = filesDatabase.find(f => f.id === fileId);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check if file exists on disk
    if (!fs.existsSync(file.path)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    // Send file with original name
    res.download(file.path, file.originalName);

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Download failed' });
  }
});

// 7. DELETE FILE - Removes file from storage and database
app.delete('/api/files/:id', (req, res) => {
  try {
    const fileId = parseFloat(req.params.id);
    const fileIndex = filesDatabase.findIndex(f => f.id === fileId);

    if (fileIndex === -1) {
      return res.status(404).json({ error: 'File not found' });
    }

    const file = filesDatabase[fileIndex];

    // Delete physical file
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    // Remove from database
    filesDatabase.splice(fileIndex, 1);

    res.json({
      message: 'File deleted successfully',
      file: file
    });

  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Delete failed' });
  }
});

// 8. SEARCH FILES - Search by filename or uploader
app.get('/api/search', (req, res) => {
  try {
    const query = req.query.q?.toLowerCase() || '';

    const results = filesDatabase.filter(file =>
      file.originalName.toLowerCase().includes(query) ||
      file.uploadedBy.toLowerCase().includes(query)
    );

    res.json({
      results: results,
      count: results.length
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Support Portal API running on http://localhost:${PORT}`);
  console.log(`📁 Files stored in: ${path.resolve(uploadDir)}`);
  console.log(`📊 Current files in database: ${filesDatabase.length}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

module.exports = app;