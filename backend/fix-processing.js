// Create this as a temporary fix script
const fs = require('fs');

const content = fs.readFileSync('server.js', 'utf8');

// Find and replace the problematic section
const lines = content.split('\n');
let inProcessingBlock = false;
let fixedContent = '';

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.includes('for (const [columnName, columnValue] of Object.entries(row)) {')) {
    // Found the problematic section - we'll replace the next few lines
    fixedContent += line + '\n';
    
    // Skip the next few lines and add our fix
    i++; // Skip the opening brace
    
    // Find where this block ends
    let braceCount = 1;
    while (i < lines.length && braceCount > 0) {
      if (lines[i].includes('{')) braceCount++;
      if (lines[i].includes('}')) braceCount--;
      i++;
    }
    i--; // Go back one line
    
    // Add the fixed code
    fixedContent += `          // Skip empty values
          if (columnValue === null || columnValue === undefined || columnValue === '') {
            continue;
          }
          
          await sequelize.query(
            \`INSERT INTO file_data (file_id, section_index, content_key, content_value, content_type) 
             VALUES (?, ?, ?, ?, ?)\`,
            {
              replacements: [
                fileId,
                rowIndex + 1,
                columnName,
                String(columnValue),
                typeof columnValue
              ]
            }
          );
          rowsInserted++;\n`;
    
  } else {
    fixedContent += line + '\n';
  }
}

// Save the fixed version
fs.writeFileSync('server.js.fixed', fixedContent);
console.log('✅ Fixed version created: server.js.fixed');
console.log('To apply: cp server.js.fixed server.js && node server.js');
