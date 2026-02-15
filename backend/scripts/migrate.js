const sequelize = require('../config/database');
const File = require('../models/File');
const fs = require('fs');
const path = require('path');

async function migrate() {
  try {
    console.log('🔄 Starting database migration...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // Sync all models (creates tables if they don't exist)
    await sequelize.sync({ alter: true });
    console.log('✅ Database tables synchronized');
    
    // Migrate existing JSON data if it exists
    const DB_FILE = process.env.DB_FILE || './files-database.json';
    if (fs.existsSync(DB_FILE)) {
      console.log('📊 Migrating existing data from JSON...');
      const jsonData = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      let migratedCount = 0;
      
      for (const file of jsonData) {
        try {
          await File.findOrCreate({
            where: { filename: file.filename },
            defaults: {
              filename: file.filename,
              original_name: file.originalName || file.original_name || file.name,
              file_path: file.path || file.file_path,
              file_size: file.size || file.file_size,
              mime_type: file.type || file.mime_type || 'application/octet-stream',
              extension: path.extname(file.originalName || file.original_name || file.name).toLowerCase(),
              uploaded_by: file.uploadedBy || file.uploaded_by || 'Anonymous',
              uploaded_at: file.uploadedAt ? new Date(file.uploadedAt) : new Date(),
              metadata: {
                migrated_from_json: true,
                original_id: file.id
              }
            }
          });
          migratedCount++;
        } catch (error) {
          console.warn(`⚠️ Skipping file ${file.filename}:`, error.message);
        }
      }
      console.log(`✅ Migrated ${migratedCount}/${jsonData.length} files to MySQL`);
    }
    
    console.log('🎉 Migration completed successfully!');
    console.log(`📊 You can check your database with: mysql -u support_app -p support_portal -e "SELECT COUNT(*) as file_count FROM files;"`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
