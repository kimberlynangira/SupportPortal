// processing/csvProcessor.js
const fs = require('fs');
const path = require('path');

async function processCSVFile(sequelize, fileRecord) {
  try {
    console.log(`\n⚙️ PROCESSING: ${fileRecord.original_name}`);
    
    // Update status to processing
    await sequelize.query(
      "UPDATE files SET processing_status = 'processing', processed_at = NOW() WHERE id = ?",
      { replacements: [fileRecord.id] }
    );
    
    // Read CSV file
    const filePath = path.join(__dirname, '..', fileRecord.file_path);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const dataRows = lines.slice(1); // Skip header row
    
    console.log(`   📊 Found ${dataRows.length} data rows`);
    
    let processed = 0;
    let skipped = 0;

    // Extract each row
    for (let i = 0; i < dataRows.length; i++) {
      const cols = dataRows[i].split(',').map(c => c.trim());
      
      if (cols.length >= 3) {
        // Use INSERT IGNORE to skip duplicates based on the UNIQUE refno constraint
        const [result] = await sequelize.query(
          "INSERT IGNORE INTO csv_transactions (file_id, refno, amount, accountno, row_num) VALUES (?, ?, ?, ?, ?)",
          {
            replacements: [
              fileRecord.id,
              cols[0] || '',
              parseFloat(cols[1]) || 0,
              cols[2] || '',
              i + 1
            ]
          }
        );

        // result.affectedRows is 1 if it's a new row, 0 if it was a duplicate
        if (result.affectedRows > 0) {
          processed++;
        } else {
          skipped++;
        }
      }
    }
    
    // Update final status with actual NEW rows count
    await sequelize.query(
      "UPDATE files SET processing_status = 'completed', rows_extracted = ?, processed_at = NOW() WHERE id = ?",
      { replacements: [processed, fileRecord.id] }
    );
    
    console.log(`   ✅ COMPLETED: ${processed} new rows extracted (${skipped} duplicates skipped)`);
    return { success: true, rowsProcessed: processed, duplicatesSkipped: skipped };
    
  } catch (error) {
    console.error(`   ❌ ERROR processing file:`, error.message);
    
    await sequelize.query(
      "UPDATE files SET processing_status = 'failed', processed_at = NOW() WHERE id = ?",
      { replacements: [fileRecord.id] }
    );
    
    throw error;
  }
}

module.exports = { processCSVFile };
