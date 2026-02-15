// File: CLEAN-RESTART-PROCESSOR.js
const fs = require('fs');
const path = require('path');

console.log("🔄 CLEAN RESTART - PROCESS ALL FILES\n");
console.log("=".repeat(60));

async function cleanRestart() {
  try {
    const sequelize = require('./config/database');
    const File = require('./models/File');
    
    // STEP 1: Clear existing data (optional - keeps already saved data)
    console.log("1️⃣ Clearing csv_transactions table...");
    await sequelize.query("DELETE FROM csv_transactions");
    console.log("   ✅ Table cleared");
    
    // STEP 2: Reset all file statuses
    console.log("\n2️⃣ Resetting all file statuses...");
    await sequelize.query(`
      UPDATE files 
      SET processing_status = 'pending', 
          rows_extracted = 0,
          processed_at = NULL
    `);
    console.log("   ✅ All files set to 'pending'");
    
    // STEP 3: Get ALL CSV files
    console.log("\n3️⃣ Finding CSV files...");
    const allFiles = await File.findAll({
      order: [['uploaded_at', 'DESC']]
    });
    
    const csvFiles = allFiles.filter(file => 
      file.filename.endsWith('.csv') || 
      file.original_name.endsWith('.csv')
    );
    
    console.log(`   📁 Total files: ${allFiles.length}`);
    console.log(`   📊 CSV files: ${csvFiles.length}`);
    
    if (csvFiles.length === 0) {
      console.log("❌ No CSV files found!");
      return;
    }
    
    // STEP 4: Process each CSV file
    console.log("\n4️⃣ Processing CSV files...\n");
    
    let totalProcessedFiles = 0;
    let totalProcessedRows = 0;
    let totalErrors = 0;
    
    for (const file of csvFiles) {
      console.log(`🔧 ${file.filename}`);
      
      const filePath = path.join(__dirname, file.file_path);
      
      if (!fs.existsSync(filePath)) {
        console.log(`   ❌ File not found: ${filePath}`);
        
        // Try uploads folder
        const altPath = path.join(__dirname, 'uploads', file.filename);
        if (fs.existsSync(altPath)) {
          console.log(`   ✅ Found in uploads: ${altPath}`);
          await processFile(sequelize, file, altPath);
        } else {
          console.log(`   ❌ File not found anywhere!`);
          totalErrors++;
          continue;
        }
      } else {
        await processFile(sequelize, file, filePath);
      }
      
      totalProcessedFiles++;
      console.log();
    }
    
    // STEP 5: Show final summary
    console.log("=".repeat(60));
    console.log("🎉 PROCESSING COMPLETE!");
    console.log("=".repeat(60));
    console.log(`📊 Files processed: ${totalProcessedFiles}/${csvFiles.length}`);
    console.log(`📈 Total rows saved: ${totalProcessedRows}`);
    console.log(`❌ Total errors: ${totalErrors}`);
    
    // Get final database stats
    const [stats] = await sequelize.query(`
      SELECT 
        COUNT(DISTINCT file_id) as processed_files,
        COUNT(*) as total_transactions,
        SUM(amount) as total_amount
      FROM csv_transactions
    `);
    
    console.log("\n📈 DATABASE STATISTICS:");
    console.log(`   Processed files: ${stats[0].processed_files}`);
    console.log(`   Total transactions: ${stats[0].total_transactions}`);
    console.log(`   Total amount: $${stats[0].total_amount?.toFixed(2) || '0.00'}`);
    
  } catch (error) {
    console.log("❌ ERROR:", error.message);
    console.log(error.stack);
  }
}

async function processFile(sequelize, file, filePath) {
  try {
    // Read CSV file
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length < 2) {
      console.log(`   ⚠️  File has no data (only ${lines.length} lines)`);
      await updateFileStatus(sequelize, file.id, 0, 'completed');
      return;
    }
    
    const headers = lines[0].split(',');
    const dataRows = lines.slice(1);
    
    console.log(`   📊 Columns: ${headers.join(', ')}`);
    console.log(`   📈 Rows found: ${dataRows.length}`);
    
    // Process each row
    let processed = 0;
    let rowErrors = 0;
    
    for (let i = 0; i < dataRows.length; i++) {
      const cols = dataRows[i].split(',');
      
      if (cols.length >= 3) {
        try {
          await sequelize.query(
            `INSERT INTO csv_transactions 
             (file_id, refno, amount, accountno, row_num) 
             VALUES (?, ?, ?, ?, ?)`,
            {
              replacements: [
                file.id,
                cols[0].trim(),
                parseFloat(cols[1]) || 0,
                cols[2].trim(),
                i + 1
              ]
            }
          );
          processed++;
          
          // Show progress for large files
          if (dataRows.length > 500 && processed % 200 === 0) {
            process.stdout.write(`   ...${processed}/${dataRows.length} rows\r`);
          }
        } catch (error) {
          rowErrors++;
        }
      } else {
        rowErrors++;
      }
    }
    
    // Clear progress line
    if (dataRows.length > 500) process.stdout.write('\n');
    
    // Update file status
    await updateFileStatus(sequelize, file.id, processed, 'completed');
    
    console.log(`   ✅ Saved: ${processed} rows`);
    if (rowErrors > 0) console.log(`   ⚠️  Row errors: ${rowErrors}`);
    
    return processed;
    
  } catch (error) {
    console.log(`   ❌ Processing error: ${error.message}`);
    await updateFileStatus(sequelize, file.id, 0, 'failed');
    throw error;
  }
}

async function updateFileStatus(sequelize, fileId, rowsProcessed, status) {
  await sequelize.query(
    `UPDATE files 
     SET processing_status = ?,
         rows_extracted = ?,
         processed_at = NOW()
     WHERE id = ?`,
    {
      replacements: [status, rowsProcessed, fileId]
    }
  );
}

// Run the clean restart
cleanRestart();
