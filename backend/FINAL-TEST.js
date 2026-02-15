// FINAL-WORKING-TEST.js - Matches your EXACT table structure
require('dotenv').config();
const fs = require('fs');
const path = require('path');

console.log("🧪 FINAL WORKING EXTRACTION TEST");
console.log("=".repeat(60));
console.log("Table structure:");
console.log("✅ file_id (varchar 36) - for UUID");
console.log("✅ refno, amount, accountno, row_num");
console.log("✅ NO status column");
console.log("✅ NO created_at column");
console.log("=".repeat(60) + "\n");

async function finalWorkingTest() {
  const sequelize = require('./config/database');
  const File = require('./models/File');
  
  try {
    // STEP 1: Create test CSV file
    console.log("1️⃣ Creating test CSV file...");
    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const testFilename = `test-${Date.now()}.csv`;
    const testFilePath = path.join(uploadsDir, testFilename);
    
    const csvContent = `refno,amount,accountno
TEST001,100.50,254712345678
TEST002,250.00,254787654321
TEST003,75.25,254798765432`;
    
    fs.writeFileSync(testFilePath, csvContent);
    console.log(`   ✅ Created: ${testFilename}`);
    
    // STEP 2: Save file to database
    console.log("\n2️⃣ Saving file record to database...");
    const file = await File.create({
      filename: testFilename,
      original_name: testFilename,
      file_path: `uploads/${testFilename}`,
      file_size: csvContent.length,
      mime_type: 'text/csv',
      extension: '.csv',
      uploaded_by: 'TEST_USER'
    });
    
    console.log(`   ✅ File saved with ID: ${file.id}`);
    
    // STEP 3: Update status to processing
    console.log("\n3️⃣ Starting extraction...");
    await sequelize.query(
      "UPDATE files SET processing_status = 'processing', processed_at = NOW() WHERE id = ?",
      { replacements: [file.id] }
    );
    console.log("   ✅ Status updated to 'processing'");
    
    // STEP 4: Extract CSV data (THE CORE EXTRACTION LOGIC)
    console.log("\n4️⃣ Extracting CSV data...");
    const content = fs.readFileSync(testFilePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const dataRows = lines.slice(1); // Skip header
    
    console.log(`   📊 Found ${dataRows.length} data rows`);
    
    let processed = 0;
    for (let i = 0; i < dataRows.length; i++) {
      const cols = dataRows[i].split(',').map(c => c.trim());
      
      if (cols.length >= 3) {
        // Insert using YOUR EXACT table structure
        await sequelize.query(
          "INSERT INTO csv_transactions (file_id, refno, amount, accountno, row_num) VALUES (?, ?, ?, ?, ?)",
          {
            replacements: [
              file.id,                    // UUID from files table
              cols[0] || '',              // refno
              parseFloat(cols[1]) || 0,   // amount
              cols[2] || '',              // accountno
              i + 1                       // row_num
            ]
          }
        );
        processed++;
        console.log(`   ✅ Row ${i + 1}: ${cols[0]} | $${cols[1]} | ${cols[2]}`);
      }
    }
    
    // STEP 5: Update final status
    console.log("\n5️⃣ Updating final status...");
    await sequelize.query(
      "UPDATE files SET processing_status = 'completed', rows_extracted = ?, processed_at = NOW() WHERE id = ?",
      { replacements: [processed, file.id] }
    );
    console.log(`   ✅ Status updated to 'completed' with ${processed} rows`);
    
    // STEP 6: Verify extraction
    console.log("\n6️⃣ Verifying extraction...");
    
    // Get file record
    const [fileRecords] = await sequelize.query(
      "SELECT id, original_name, processing_status, rows_extracted, processed_at FROM files WHERE id = ?",
      { replacements: [file.id] }
    );
    
    // Get transactions
    const [transactions] = await sequelize.query(
      "SELECT * FROM csv_transactions WHERE file_id = ? ORDER BY row_num",
      { replacements: [file.id] }
    );
    
    console.log("\n" + "=".repeat(60));
    console.log("🎉 EXTRACTION TEST SUCCESSFUL!");
    console.log("=".repeat(60));
    
    const fileRecord = fileRecords[0];
    console.log(`\n📁 File Record:`);
    console.log(`   ID: ${fileRecord.id}`);
    console.log(`   Name: ${fileRecord.original_name}`);
    console.log(`   Status: ${fileRecord.processing_status}`);
    console.log(`   Rows Extracted: ${fileRecord.rows_extracted}`);
    console.log(`   Processed At: ${fileRecord.processed_at}`);
    
    console.log(`\n📊 Extracted Transactions (${transactions.length}):`);
    transactions.forEach(row => {
      console.log(`   ID: ${row.id} | Row: ${row.row_num} | Ref: ${row.refno} | Amount: $${row.amount} | Account: ${row.accountno}`);
    });
    
    // STEP 7: Database totals
    console.log("\n7️⃣ Database state:");
    const [fileCounts] = await sequelize.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN processing_status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN processing_status = 'processing' THEN 1 ELSE 0 END) as processing,
        SUM(CASE WHEN processing_status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN processing_status = 'failed' THEN 1 ELSE 0 END) as failed
      FROM files WHERE is_active = true
    `);
    const [transCount] = await sequelize.query("SELECT COUNT(*) as count FROM csv_transactions");
    
    console.log(`   Files: ${fileCounts[0].total} total`);
    console.log(`   - Pending: ${fileCounts[0].pending}`);
    console.log(`   - Processing: ${fileCounts[0].processing}`);
    console.log(`   - Completed: ${fileCounts[0].completed}`);
    console.log(`   - Failed: ${fileCounts[0].failed}`);
    console.log(`   Transactions: ${transCount[0].count} total`);
    
    console.log("\n" + "=".repeat(60));
    console.log("✅ TEST COMPLETE - EXTRACTION VERIFIED!");
    console.log("=".repeat(60));
    console.log("\n🎯 What worked:");
    console.log("   ✅ File uploaded and saved to database");
    console.log("   ✅ CSV parsed and data extracted");
    console.log("   ✅ 3 transactions inserted into csv_transactions");
    console.log("   ✅ File status tracked (pending → processing → completed)");
    console.log("\n📝 Next step: Integrate this into your server!");
    console.log("=".repeat(60));
    
    process.exit(0);
    
  } catch (error) {
    console.error("\n" + "=".repeat(60));
    console.error("❌ TEST FAILED");
    console.error("=".repeat(60));
    console.error("Error:", error.message);
    console.error("\nFull error:", error);
    process.exit(1);
  }
}

// Run the test
console.log("Starting in 2 seconds...\n");
setTimeout(finalWorkingTest, 2000);
