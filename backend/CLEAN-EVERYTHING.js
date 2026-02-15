const sequelize = require('./config/database');

async function cleanEverything() {
  console.log("🧹 DELETING ALL DATA FOR FRESH START\n");
  
  try {
    // Delete in correct order (due to foreign keys)
    console.log("1. Deleting csv_transactions...");
    await sequelize.query("DELETE FROM csv_transactions");
    
    console.log("2. Deleting files...");
    await sequelize.query("DELETE FROM files");
    
    console.log("3. Deleting file_data...");
    await sequelize.query("DELETE FROM file_data");
    
    console.log("4. Deleting processing_jobs...");
    await sequelize.query("DELETE FROM processing_jobs");
    
    console.log("\n✅ DATABASE COMPLETELY CLEANED!");
    
    // Verify emptiness
    const [tables] = await sequelize.query("SHOW TABLES");
    console.log("\n📊 CURRENT TABLES (should be empty):");
    
    for (const table of tables) {
      const tableName = table.Tables_in_support_portal;
      const [count] = await sequelize.query(`SELECT COUNT(*) as count FROM ${tableName}`);
      console.log(`   ${tableName}: ${count[0].count} rows`);
    }
    
    console.log("\n🎯 READY FOR FRESH TEST WITH REAL CSV FILE!");
    
  } catch (error) {
    console.log("❌ Error:", error.message);
  }
}

cleanEverything();
