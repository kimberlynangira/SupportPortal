const express = require('express');
const router = express.Router();
const File = require('./models/File');
const sequelize = require('./config/database');

router.get('/folders', async (req, res) => {
  try {
    const files = await File.findAll({ 
      limit: 100,
      order: [[sequelize.col('uploaded_at'), 'DESC']]
    });
    const list = files.map(f => ({
      id: f.id,
      name: f.original_name,
      size: f.file_size,
      type: f.mime_type,
      date: f.uploaded_at
    }));
    res.json(list);
  } catch (error) {
    console.error('/api/folders Error', error);
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
});

module.exports = router;
