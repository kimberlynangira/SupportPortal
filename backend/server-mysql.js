// server.js - MySQL Production Backend
require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Database imports
const sequelize = require('./config/database');
const File = require('./models/File');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3002;
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, error: 'Too many requests' }
});
app.use('/api/', limiter);

// Middleware
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

// Create uploads directory
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.random().toString(36).substring(2) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = /jpeg|jpg|png|gif|pdf|txt|csv|doc|docx|xlsx|xls|zip|rar|ppt|pptx|json|xml|sql|log/;
    const extension = path.extname(file.originalname).toLowerCase().slice(1);
    const extname = allowedExtensions.test(extension);
    
    const isCSV = extension === 'csv' || file.mimetype.includes('csv');
    const isText = extension === 'txt' || file.mimetype.includes('text/plain');
    
    if (extname || isCSV || isText) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: ${allowedExtensions}`));
    }
  }
});

// Database connection middleware
app.use(async (req, res, next) => {
  try {
    await sequelize.authenticate();
    next();
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(503).json({
      success: false,
      error: 'Database unavailable',
      message: 'Please try again later'
    });
  }
});

// ===== ROUTES =====

// Health check with DB status
app.get('/health', async (req, res) => {
  try {
    const dbStatus = await sequelize.authenticate();
    const fileCount = await File.count();
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: {
        connected: true,
        files: fileCount,
        dialect: sequelize.getDialect()
      },
      storage: {
        path: path.resolve(UPLOAD_DIR),
        exists: fs.existsSync(UPLOAD_DIR)
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      database: { connected: false, error: error.message }
    });
  }
});

// Upload file (MySQL version)
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: 'No file uploaded' 
      });
    }

    const fileRecord = await File.create({
      filename: req.file.filename,
      original_name: req.file.originalname,
      file_path: req.file.path,
      file_size: req.file.size,
      mime_type: req.file.mimetype,
      extension: path.extname(req.file.originalname).toLowerCase(),
      uploaded_by: req.body.uploadedBy || 'Anonymous',
      metadata: {
        uploaded_via: 'web_upload',
        user_agent: req.headers['user-agent']
      }
    });

    console.log(`✅ Uploaded to MySQL: ${req.file.originalname}`);
    
    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        id: fileRecord.id,
        filename: fileRecord.filename,
        originalName: fileRecord.original_name,
        size: fileRecord.file_size,
        uploadedBy: fileRecord.uploaded_by,
        uploadedAt: fileRecord.uploaded_at,
        type: fileRecord.mime_type,
        path: fileRecord.file_path,
        extension: fileRecord.extension,
        downloadCount: fileRecord.download_count
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Upload failed',
      message: error.message 
    });
  }
});

// Get all files with MySQL pagination
app.get('/api/files', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const { count, rows } = await File.findAndCountAll({
      where: { is_active: true },
      order: [['uploaded_at', 'DESC']],
      limit,
      offset
    });
    
    res.json({
      success: true,
      files: rows.map(file => ({
        id: file.id,
        filename: file.filename,
        originalName: file.original_name,
        size: file.file_size,
        uploadedBy: file.uploaded_by,
        uploadedAt: file.uploaded_at,
        type: file.mime_type,
        path: file.file_path,
        extension: file.extension,
        downloadCount: file.download_count
      })),
      pagination: {
        current: page,
        total: Math.ceil(count / limit),
        hasNext: (offset + limit) < count,
        hasPrev: offset > 0,
        totalFiles: count
      }
    });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch files' 
    });
  }
});

// ... (similar updates for other routes: download, delete, search)

// Start server with database connection
async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // Sync models (without dropping tables)
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Support Portal API running on http://localhost:${PORT}`);
      console.log(`📁 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📁 Database: ${sequelize.getDialect()} connected`);
      console.log(`📁 Uploads stored in: ${path.resolve(UPLOAD_DIR)}`);
      console.log(`🔒 Security: Helmet, CORS, Rate Limiting enabled`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
