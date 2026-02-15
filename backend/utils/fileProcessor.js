const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

class FileProcessor {
  
  /**
   * Main function to process any file type
   */
  static async processFile(filePath, fileType) {
    const extension = path.extname(filePath).toLowerCase();
    
    try {
      switch (extension) {
        case '.csv':
          return await this.processCSV(filePath);
        
        case '.xlsx':
        case '.xls':
          return await this.processExcel(filePath);
        
        case '.pdf':
          return await this.processPDF(filePath);
        
        case '.txt':
          return await this.processText(filePath);
        
        case '.doc':
        case '.docx':
          return await this.processWord(filePath);
        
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

  /**
   * Process CSV files
   */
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

  /**
   * Process Excel files
   */
  static async processExcel(filePath) {
    try {
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0]; // Get first sheet
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (jsonData.length === 0) {
        return { type: 'excel', headers: [], rows: [], rowCount: 0 };
      }
      
      const headers = jsonData[0]; // First row as headers
      const rows = jsonData.slice(1).map(row => {
        const obj = {};
        headers.forEach((header, index) => {
          obj[header] = row[index];
        });
        return obj;
      });
      
      return {
        type: 'excel',
        sheetName: sheetName,
        headers: headers,
        rows: rows,
        rowCount: rows.length
      };
    } catch (error) {
      throw new Error(`Excel processing failed: ${error.message}`);
    }
  }

  /**
   * Process PDF files (extract text)
   */
  static async processPDF(filePath) {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      
      return {
        type: 'pdf',
        text: data.text,
        pages: data.numpages,
        info: data.info
      };
    } catch (error) {
      throw new Error(`PDF processing failed: ${error.message}`);
    }
  }

  /**
   * Process plain text files
   */
  static async processText(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n').filter(line => line.trim() !== '');
      
      return {
        type: 'text',
        content: content,
        lines: lines,
        lineCount: lines.length
      };
    } catch (error) {
      throw new Error(`Text processing failed: ${error.message}`);
    }
  }

  /**
   * Process Word documents
   */
  static async processWord(filePath) {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      
      return {
        type: 'word',
        text: result.value,
        messages: result.messages
      };
    } catch (error) {
      throw new Error(`Word processing failed: ${error.message}`);
    }
  }

  /**
   * Process JSON files
   */
  static async processJSON(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const data = JSON.parse(content);
      
      return {
        type: 'json',
        data: data,
        structure: Array.isArray(data) ? 'array' : 'object',
        recordCount: Array.isArray(data) ? data.length : 1
      };
    } catch (error) {
      throw new Error(`JSON processing failed: ${error.message}`);
    }
  }
}

module.exports = FileProcessor;

