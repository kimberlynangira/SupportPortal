require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const { processCSVFile } = require('./processing/csvProcessor');
const File = require('./models/File');
const Folder = require('./models/Folder'); // ADD THIS LINE
const sequelize = File.sequelize;
const { Op } = require('sequelize');
const app = express();
const PORT = process.env.PORT || 5000;
const UPLOAD_DIR = './uploads';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    // Keep original filename, sanitized
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, sanitized);
  }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

app.get('/', (req, res) => {
  res.json({ message: 'Support Portal API', version: '1.0.0' });
});

app.get('/api/access', (req, res) => {
  res.json({ success: true, canUpload: true, isInternal: true });
});

app.post('/api/upload', upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || !req.files.length) {
      return res.status(400).json({ success: false, error: 'No files uploaded' });
    }
    const savedFiles = [];
    // Auto-find or create today's folder once for all files
    const todayStr = new Date().toISOString().split('T')[0];
    let todayFolder = await Folder.findOne({ where: { name: todayStr } });
    if (!todayFolder) {
      todayFolder = await Folder.create({
        name: todayStr,
        description: `MPESA Reports - ${todayStr}`
      });
    }
    for (const f of req.files) {
      const savedFile = await File.create({
        original_name: f.originalname,
        filename: f.filename,
        file_path: f.path,
        file_size: f.size,
        extension: path.extname(f.originalname),
        mime_type: f.mimetype,
        processing_status: 'pending',
        folder_id: todayFolder.id
      });
      // TRIGGER AUTO-PROCESSING
      processCSVFile(sequelize, savedFile.toJSON()).catch(err => {
        console.error(`Auto-processing failed for ${f.originalname}:`, err);
      });
      savedFiles.push({
        id: savedFile.id,
        name: savedFile.original_name,
        size: savedFile.file_size,
        extension: savedFile.extension,
        uploadedAt: savedFile.uploaded_at,
        processingStatus: savedFile.processing_status,
        folderId: savedFile.folder_id,
        filePath: savedFile.file_path
      });
    }
    res.json({ success: true, files: savedFiles });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/files', async (req, res) => {
  try {
    const files = await File.findAll({ order: [['uploaded_at', 'DESC']] });
    const mappedFiles = files.map(f => ({
      id: f.id,
      name: f.original_name,
      size: f.file_size,
      extension: f.file_extension,
      uploadedAt: f.uploaded_at,
      processingStatus: f.processing_status,
      folderId: f.folder_id,
      filePath: f.file_path
    }));
    res.json({ success: true, files: mappedFiles });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/download/:id', async (req, res) => {
  try {
    const file = await File.findByPk(req.params.id);
    if (!file || !fs.existsSync(file.file_path)) {
      return res.status(404).json({ success: false, error: 'File not found on server' });
    }
    res.download(file.file_path, file.original_name);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/files/:id', async (req, res) => {
  try {
    const file = await File.findByPk(req.params.id);
    if (!file) return res.status(404).json({ success: false, error: 'File not found' });
    
    // Delete physical file
    if (fs.existsSync(file.file_path)) fs.unlinkSync(file.file_path);
    
    // Delete from database
    await file.destroy();
    
    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    // Use MySQL CURDATE() to avoid Node.js timezone issues
    const [todayStats] = await sequelize.query(
      "SELECT COUNT(*) as count, COALESCE(SUM(file_size),0) as size FROM files WHERE DATE(uploaded_at) = CURDATE() AND is_active = true"
    );
    const [weekStats] = await sequelize.query(
      "SELECT COUNT(*) as count, COALESCE(SUM(file_size),0) as size FROM files WHERE uploaded_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND is_active = true"
    );

    const todayCount = parseInt(todayStats[0].count) || 0;
    const todayBytes = parseInt(todayStats[0].size) || 0;
    const weekCount = parseInt(weekStats[0].count) || 0;
    const weekBytes = parseInt(weekStats[0].size) || 0;

    res.json({
      success: true,
      stats: {
        todayFiles: todayCount,
        todaySize: todayBytes < 1024 * 1024
          ? (todayBytes / 1024).toFixed(2) + ' KB'
          : (todayBytes / (1024 * 1024)).toFixed(2) + ' MB',
        weekFiles: weekCount,
        weekSize: weekBytes < 1024 * 1024
          ? (weekBytes / 1024).toFixed(2) + ' KB'
          : (weekBytes / (1024 * 1024)).toFixed(2) + ' MB'
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/process/stats', async (req, res) => {
  try {
    const [fileStats] = await sequelize.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN processing_status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN processing_status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM files WHERE is_active = true
    `);
    
    res.json({ success: true, stats: fileStats[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ===== FOLDER ENDPOINTS (NEW!) =====

// GET all folders
app.get('/api/folders', async (req, res) => {
  try {
    const folders = await Folder.findAll({ 
      where: { is_active: true },
      order: [['created_at', 'DESC']] 
    });
    const foldersWithStats = await Promise.all(folders.map(async (folder) => {
      const files = await File.findAll({ where: { folder_id: folder.id, is_active: true } });
      const totalBytes = files.reduce((sum, f) => sum + (f.file_size || 0), 0);
      const totalSize = totalBytes < 1024 * 1024
        ? (totalBytes / 1024).toFixed(1) + ' KB'
        : (totalBytes / (1024 * 1024)).toFixed(1) + ' MB';
      return {
        ...folder.toJSON(),
        fileCount: files.length,
        totalSize: totalSize || '0 KB'
      };
    }));
    res.json({ success: true, folders: foldersWithStats });
  } catch (error) {
    console.error('Fetch folders error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST - Create a new folder
app.post('/api/folders', async (req, res) => {
  try {
    const { name, description, color, icon, parent_id } = req.body;
    
    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        error: 'Folder name is required' 
      });
    }

    // Create the folder
    const newFolder = await Folder.create({
      name: name.trim(),
      description: description || null,
      color: color || '#3B82F6',
      icon: icon || null,
      parent_id: parent_id || null,
      created_by: 'System' // You can change this to actual user when you add authentication
    });

    res.status(201).json({ 
      success: true, 
      folder: newFolder,
      message: 'Folder created successfully'
    });
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT - Update a folder
app.put('/api/folders/:id', async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;
    const folder = await Folder.findByPk(req.params.id);
    
    if (!folder) {
      return res.status(404).json({ success: false, error: 'Folder not found' });
    }

    // Update fields
    if (name !== undefined) folder.name = name.trim();
    if (description !== undefined) folder.description = description;
    if (color !== undefined) folder.color = color;
    if (icon !== undefined) folder.icon = icon;
    folder.updated_at = new Date();

    await folder.save();

    res.json({ 
      success: true, 
      folder,
      message: 'Folder updated successfully'
    });
  } catch (error) {
    console.error('Update folder error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE - Delete a folder (soft delete)
app.delete('/api/folders/:id', async (req, res) => {
  try {
    const folder = await Folder.findByPk(req.params.id);
    
    if (!folder) {
      return res.status(404).json({ success: false, error: 'Folder not found' });
    }

    // Soft delete - just mark as inactive
    folder.is_active = false;
    folder.updated_at = new Date();
    await folder.save();

    res.json({ 
      success: true, 
      message: 'Folder deleted successfully'
    });
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET files in a specific folder
app.get('/api/folders/:id/files', async (req, res) => {
  try {
    const folder = await Folder.findByPk(req.params.id);
    
    if (!folder) {
      return res.status(404).json({ success: false, error: 'Folder not found' });
    }

    // Get all files in this folder
    // Note: This assumes you have a folder_id column in your files table
    // If you don't have this column yet, we'll need to add it
    const files = await File.findAll({ 
      where: { 
        folder_id: req.params.id,
        is_active: true 
      },
      order: [['uploaded_at', 'DESC']] 
    });

    const mappedFiles = files.map(f => ({
      id: f.id,
      name: f.original_name,
      size: f.file_size,
      extension: f.file_extension,
      uploadedAt: f.uploaded_at,
      processingStatus: f.processing_status,
      folderId: f.folder_id,
      filePath: f.file_path
    }));
    res.json({ 
      success: true, 
      folder: folder,
      files: mappedFiles
    });
  } catch (error) {
    console.error('Fetch folder files error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});















// ===== CSV PROCESSING ENDPOINTS =====

app.post('/api/process/:id', async (req, res) => {
  try {
    const file = await File.findByPk(req.params.id);
    if (!file) return res.status(404).json({ success: false, error: 'File not found' });
    
    // This calls the SAME logic we verified in FINAL-TEST.js
    const result = await processCSVFile(sequelize, file.toJSON());
    
    res.json({ 
      success: true, 
      message: 'Processing completed',
      rowsProcessed: result.rowsProcessed 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get extracted data for a file
app.get('/api/data/:id', async (req, res) => {
  try {
    const [data] = await sequelize.query(
      "SELECT * FROM csv_transactions WHERE file_id = ? ORDER BY row_num",
      { replacements: [req.params.id] }
    );
    res.json({ success: true, data: data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});
