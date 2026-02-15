const sequelize = require('../config/database');
const File = require('../models/File');

async function seed() {
  try {
    console.log('🌱 Seeding database with sample data...');
    
    await sequelize.authenticate();
    
    const sampleFiles = [
      {
        filename: 'sample-report-' + Date.now() + '.csv',
        original_name: 'Monthly Report.csv',
        file_path: './uploads/sample-report.csv',
        file_size: 2048,
        mime_type: 'text/csv',
        extension: '.csv',
        uploaded_by: 'System',
        download_count: 5
      },
      {
        filename: 'sample-document-' + Date.now() + '.pdf',
        original_name: 'Documentation.pdf',
        file_path: './uploads/sample-document.pdf',
        file_size: 512000,
        mime_type: 'application/pdf',
        extension: '.pdf',
        uploaded_by: 'Admin',
        download_count: 12
      }
    ];
    
    for (const fileData of sampleFiles) {
      await File.findOrCreate({
        where: { filename: fileData.filename },
        defaults: fileData
      });
    }
    
    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
