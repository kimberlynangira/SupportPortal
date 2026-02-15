const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mysql = require('mysql2');

// Database pool
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // Add password if needed
  database: 'support_portal',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

class FileProcessorEnhanced {
  
  /**
   * Process CSV files SAFELY with streaming and batching
   * Returns: { type, totalRows, insertedRows, batches, memoryUsed }
   */
  static async processCSVSafely(filePath, fileId) {
    console.log(`🔧 SAFE CSV PROCESSOR: ${path.basename(filePath)}`);
    
    // SAFETY CONFIGURATION - ADJUST AS NEEDED
    const CONFIG = {
      MAX_ROWS: 100000,           // Maximum rows to process
      BATCH_SIZE: 250,            // Rows per database batch
      MEMORY_CHECK: 1000,         // Check memory every N rows
      TIMEOUT_MS: 300000,         // 5 minute timeout
      MAX_MEMORY_MB: 1024         // Warn if exceeds 1GB
    };
    
    console.log(`   Safety limits: Max ${CONFIG.MAX_ROWS} rows, Batch: ${CONFIG.BATCH_SIZE}`);
    
    return new Promise((resolve, reject) => {
      let totalRows = 0;
      let insertedRows = 0;
      let currentBatch = [];
      let batchNumber = 0;
      let memoryWarnings = 0;
      const startTime = Date.now();
      
      // Check memory usage
      const checkMemory = () => {
        const used = process.memoryUsage();
        const memoryMB = Math.round(used.heapUsed / 1024 / 1024);
        if (memoryMB > CONFIG.MAX_MEMORY_MB) {
          memoryWarnings++;
          console.warn(`   ⚠️  HIGH MEMORY: ${memoryMB}MB (warning ${memoryWarnings}/5)`);
          if (memoryWarnings >= 5) {
            throw new Error(`Memory too high: ${memoryMB}MB`);
          }
        }
        return memoryMB;
      };
      
      // Process a batch to database
      const processBatch = async () => {
        if (currentBatch.length === 0) return;
        
        batchNumber++;
        const batchToInsert = [...currentBatch];
        currentBatch = [];
        
        try {
          const batchInsertStart = Date.now();
          
          // Prepare batch values
          const values = batchToInsert.map((row, index) => {
            const rowNum = (batchNumber - 1) * CONFIG.BATCH_SIZE + index + 1;
            const refno = row['refno'] || row['REFNO'] || row['RefNo'] || '';
            const accountno = row['accountno'] || row['ACCOUNTNO'] || row['AccountNo'] || row['account'] || row['ACCOUNT'] || '';
            const amount = parseFloat(row['amount'] || row['AMOUNT'] || row['Amount'] || 0);
            
            return [fileId, rowNum, refno, accountno, amount, JSON.stringify(row)];
          });
          
          // Batch insert query
          const query = `
            INSERT INTO csv_transactions 
            (file_id, \`row_number\`, refno, accountno, amount, raw_data) 
            VALUES ?
          `;
          
          const [result] = await promisePool.query(query, [values]);
          insertedRows += batchToInsert.length;
          
          const batchTime = Date.now() - batchInsertStart;
          const rowsPerSecond = Math.round((batchToInsert.length / (batchTime / 1000)) * 10) / 10;
          
          console.log(`   📦 Batch ${batchNumber}: ${batchToInsert.length} rows in ${batchTime}ms (${rowsPerSecond}/sec)`);
          
        } catch (batchError) {
          console.error(`   ❌ Batch ${batchNumber} failed:`, batchError.message);
          
          // Fallback: insert rows individually
          console.log(`   🔄 Fallback: inserting ${batchToInsert.length} rows individually...`);
          let successful = 0;
          
          for (let i = 0; i < batchToInsert.length; i++) {
            const row = batchToInsert[i];
            const rowNum = (batchNumber - 1) * CONFIG.BATCH_SIZE + i + 1;
            
            try {
              const refno = row['refno'] || row['REFNO'] || row['RefNo'] || '';
              const accountno = row['accountno'] || row['ACCOUNTNO'] || row['AccountNo'] || row['account'] || row['ACCOUNT'] || '';
              const amount = parseFloat(row['amount'] || row['AMOUNT'] || row['Amount'] || 0);
              
              const query = `
                INSERT INTO csv_transactions 
                (file_id, \`row_number\`, refno, accountno, amount, raw_data) 
                VALUES (?, ?, ?, ?, ?, ?)
              `;
              
              await promisePool.query(query, [fileId, rowNum, refno, accountno, amount, JSON.stringify(row)]);
              successful++;
              
            } catch (rowError) {
              console.error(`      Row ${rowNum} failed:`, rowError.message);
            }
          }
          
          insertedRows += successful;
          console.log(`   ✅ Fallback complete: ${successful}/${batchToInsert.length} rows inserted`);
        }
      };
      
      // Create CSV stream
      const stream = fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (row) => {
          totalRows++;
          
          // Safety: Check row limit
          if (totalRows > CONFIG.MAX_ROWS) {
            stream.destroy();
            reject(new Error(`File exceeds maximum row limit of ${CONFIG.MAX_ROWS}`));
            return;
          }
          
          // Add to current batch
          currentBatch.push(row);
          
          // Process batch when full
          if (currentBatch.length >= CONFIG.BATCH_SIZE) {
            stream.pause(); // Pause stream while processing batch
            
            processBatch().then(() => {
              stream.resume(); // Resume stream after batch
            }).catch(err => {
              stream.destroy();
              reject(err);
            });
          }
          
          // Log progress and check memory
          if (totalRows % CONFIG.MEMORY_CHECK === 0) {
            const memoryMB = checkMemory();
            console.log(`   📊 ${totalRows} rows processed, Memory: ${memoryMB}MB`);
          }
          
          // Log first few rows for debugging
          if (totalRows <= 3) {
            console.log(`   Row ${totalRows}:`, row);
          }
        })
        .on('end', async () => {
          try {
            // Process any remaining rows
            if (currentBatch.length > 0) {
              await processBatch();
            }
            
            const totalTime = Date.now() - startTime;
            const memoryMB = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
            
            console.log(`   ✅ CSV processing complete!`);
            console.log(`      Total rows: ${totalRows}`);
            console.log(`      Inserted: ${insertedRows}`);
            console.log(`      Time: ${Math.round(totalTime / 1000)}s`);
            console.log(`      Final memory: ${memoryMB}MB`);
            console.log(`      Batches: ${batchNumber}`);
            
            resolve({
              type: 'csv',
              totalRows: totalRows,
              insertedRows: insertedRows,
              batches: batchNumber,
              processingTime: totalTime,
              memoryUsed: `${memoryMB}MB`,
              success: true
            });
            
          } catch (finalError) {
            reject(finalError);
          }
        })
        .on('error', (error) => {
          reject(new Error(`CSV stream error: ${error.message}`));
        });
      
      // Set timeout for entire processing
      setTimeout(() => {
        if (stream && !stream.destroyed) {
          stream.destroy();
          reject(new Error(`Processing timeout after ${CONFIG.TIMEOUT_MS / 1000} seconds`));
        }
      }, CONFIG.TIMEOUT_MS);
    });
  }
  
  /**
   * Original method for backward compatibility (for other file types)
   */
  static async processFile(filePath, fileType) {
    const extension = path.extname(filePath).toLowerCase();
    
    try {
      switch (extension) {
        case '.csv':
          // Use old method for compatibility with other parts of code
          return await this.processCSV(filePath);
        
        case '.xlsx':
        case '.xls':
          return await this.processExcel(filePath);
        
        case '.pdf':
          return await this.processPDF(filePath);
        
        case '.txt':
          return await this.processText(filePath);
        
        case '.json':
          return await this.processJSON(filePath);
        
        default:
          throw new Error(`Unsupported file type: ${extension}`);
      }
    } catch (error) {
      console.error('File processing error:', error);
      throw error;
    }
  }
  
  // Keep original methods for other file types
  static async processCSV(filePath) {
    return new Promise((resolve, reject) => {
      const results = [];
      let headers = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('headers', (headerList) => {
          headers = headerList;
        })
        .on('data', (row) => {
          results.push(row);
        })
        .on('end', () => {
          resolve({
            type: 'csv',
            headers: headers,
            rows: results,
            rowCount: results.length
          });
        })
        .on('error', (error) => {
          reject(error);
        });
    });
  }
  
  // Add other original methods here if needed
  // (processExcel, processPDF, etc. - copy from your original file)
}

module.exports = FileProcessorEnhanced;
