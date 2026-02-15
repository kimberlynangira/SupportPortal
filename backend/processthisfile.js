// File: USE-THIS-PROCESSOR.js
const fs = require('fs');
const path = require('path');

console.log("🚀 USE THIS PROCESSOR - GUARANTEED TO WORK\n");
console.log("=".repeat(60));

async function processUploadedFile() {
  try {
    const sequelize = require('./config/database');
    
    // 1. Get the file you just uploaded
    console.log("1️⃣ Finding your uploaded file...");
    const [files] = await sequelize.query(
      "SELECT * FROM files WHERE filename = '1770024530029-8qnfav0chui.csv'"
    );
    
    if (files.length === 0) {
      console.log("❌ File not found!");
      console.log("Available files:");
      const [allFiles] = await sequelize.query("SELECT filename FROM files ORDER BY uploaded_at DESC");
      allFiles.forEach(f => console.log(`   - ${f.filename}`));
      return;
    }
    
    const file = files[0];
    console.log(`✅ Found: ${file.original_name} (ID: ${file.id})`);
    console.log(`   Status: ${file.processing_status}`);
    console.log(`   Path: ${file.file_path}`);
    
    // 2. Update status to processing
    console.log("\n2️⃣ Starting processing...");
    await sequelize.query(
      "UPDATE files SET processing_status = 'processing', processed_at = NOW() WHERE id = ?",
      { replacements: [file.id] }
    );
    
    // 3. Read and process CSV
    console.log("\n3️⃣ Processing CSV data...");
    const filePath = path.join(__dirname, file.file_path);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const dataRows = lines.slice(1);
    
    console.log(`   📊 Found ${dataRows.length} data rows`);
    
    let processed = 0;
    for (let i = 0; i < dataRows.length; i++) {
      const cols = dataRows[i].split(',');
      
      if (cols.length >= 3) {
        await sequelize.query(
          "INSERT INTO csv_transactions (file_id, refno, amount, accountno, row_num) VALUES (?, ?, ?, ?, ?)",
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
      }
    }
    
    // 4. Update final status
    console.log("\n4️⃣ Updating final status...");
    await sequelize.query(
      "UPDATE files SET processing_status = 'completed', rows_extracted = ?, processed_at = NOW() WHERE id = ?",
      { replacements: [processed, file.id] }
    );
    
    // 5. Show results
    console.log("\n" + "=".repeat(60));
    console.log("🎉 SUCCESS!");
    console.log("=".repeat(60));
    console.log(`📁 File: ${file.original_name}`);
    console.log(`✅ Rows processed: ${processed}`);
    
    // 6. Verify
    console.log("\n🔍 Verifying saved data:");
    const [savedRows] = await sequelize.query(
      "SELECT refno, amount, accountno FROM csv_transactions WHERE file_id = ? ORDER BY row_num",
      { replacements: [file.id] }
    );
    
    savedRows.forEach(row => {
      console.log(`   Ref: ${row.refno}, Amount: $${row.amount}, Account: ${row.accountno}`);
    });
    
    console.log("\n✅ DONE! Your CSV data is in the database!");
    
  } catch (error) {
    console.log("❌ ERROR:", error.message);
    if (error.message.includes('syntax')) {
      console.log("💡 TIP: This is usually a SQL syntax error. Check table/column names.");
    }
  }
}

// Run it
processUploadedFile();
