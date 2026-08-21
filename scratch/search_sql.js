const fs = require('fs');

function search(file) {
  try {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    console.log(`\n=== File: ${file} ===`);
    lines.forEach((line, idx) => {
      if (line.toLowerCase().includes('create function')) {
        console.log(`${idx + 1}: ${line.trim()}`);
      }
    });
  } catch (err) {
    console.error(err);
  }
}

search('schema.sql');
