// FRESH-TEST.js - Complete test from scratch
require('dotenv').config();
const fs = require('fs');
const path = require('path');

console.log("🧪 FRESH EXTRACTION TEST");
console.log("=".repeat(60));
console.log("This will:");
console.log("1. Create a test CSV file");
console.log("2. Save it to database (like upload does)");
console.log("3. Extract the data");
console.log("4. Verify it worked");
console.log("=".repeat(60) + "\n");

async function freshTest() {
  const sequelize = require('./config/database');
  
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
    
    // STEP 2: Save to database (simulate upload)
    console.log("\n2️⃣ Saving file record to database...");
    const [result] = await sequelize.query(
      `INSERT INTO files (filename, original_name, file_path, file_size, mime_type, extension, uploaded_by, uploaded_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      {
        replacements: [
          testFilename,
          testFilename,
          `uploads/${testFilename}`,
          csvContent.length,
          'text/csv',
          '.csv',
          'TEST_USER'
        ]
      }
    );
    
    // Get the file ID (works with both UUID and INT)
    const [savedFiles] = await sequelize.query(
      "SELECT * FROM files WHERE filename = ? ORDER BY uploaded_at DESC LIMIT 1",
      { replacements: [testFilename] }
    );
    
    if (savedFiles.length === 0) {
      throw new Error("Failed to save file to database");
    }
    
    const file = savedFiles[0];
    console.log(`   ✅ File saved with ID: ${file.id}`);
    
    // STEP 3: Extract CSV data
    console.log("\n3️⃣ Extracting CSV data...");
    const content = fs.readFileSync(testFilePath, 'utf8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const dataRows = lines.slice(1); // Skip header
    
    console.log(`   📊 Found ${dataRows.length} data rows`);
    
    let processed = 0;
    for (let i = 0; i < dataRows.length; i++) {
      const cols = dataRows[i].split(',').map(c => c.trim());
      
      if (cols.length >= 3) {
        await sequelize.query(
          "INSERT INTO csv_transactions (file_id, refno, amount, accountno, row_num, status, created_at) VALUES (?, ?, ?, ?, ?, 'pending', NOW())",
          {
            replacements: [
              file.id,
              cols[0] || '',
              parseFloat(cols[1]) || 0,
              cols[2] || '',
              i + 1
            ]
          }
        );
        processed++;
        console.log(`   ✅ Row ${i + 1}: ${cols[0]} - $${cols[1]} - ${cols[2]}`);
      }
    }
    
    // STEP 4: Verify extraction
    console.log("\n4️⃣ Verifying extraction...");
    const [transactions] = await sequelize.query(
      "SELECT * FROM csv_transactions WHERE file_id = ? ORDER BY row_num",
      { replacements: [file.id] }
    );
    
    console.log("\n" + "=".repeat(60));
    console.log("🎉 EXTRACTION TEST SUCCESSFUL!");
    console.log("=".repeat(60));
    console.log(`📁 File ID: ${file.id}`);
    console.log(`📊 Rows extracted: ${processed}`);
    console.log(`✅ Transactions in database: ${transactions.length}`);
    
    console.log("\n📋 Extracted Data:");
    transactions.forEach(row => {
      console.log(`   Row ${row.row_num}: ${row.refno} | $${row.amount} | ${row.accountno} | Status: ${row.status}`);
    });
    
    // STEP 5: Final verification queries
    console.log("\n5️⃣ Database state:");
    const [fileCount] = await sequelize.query("SELECT COUNT(*) as count FROM files");
    const [transCount] = await sequelize.query("SELECT COUNT(*) as count FROM csv_transactions");
    
    console.log(`   Files in database: ${fileCount[0].count}`);
    console.log(`   Transactions in database: ${transCount[0].count}`);
    
    console.log("\n✅ TEST COMPLETE!");
    console.log("🎯 Next step: Integrate this into the server");
    
    process.exit(0);
    
  } catch (error) {
    console.error("\n❌ TEST FAILED:", error.message);
    console.error("\nFull error:", error);
    process.exit(1);
  }
}

// Run the test
console.log("Starting in 2 seconds...\n");
setTimeout(freshTest, 2000);
