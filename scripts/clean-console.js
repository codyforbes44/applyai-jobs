#!/usr/bin/env node

/**
 * Production Console Cleaner
 * Removes console.* statements from production builds while preserving them in development
 */

const fs = require('fs');
const path = require('path');

// Files that should keep console statements (for debugging in dev)
const KEEP_CONSOLE_FILES = [
  'src/utils/logger.ts',
  'src/utils/debug.ts'
];

// Console methods that should be removed in production
const CONSOLE_METHODS = [
  'console.log',
  'console.debug', 
  'console.info',
  'console.warn',
  'console.error',
  'console.trace',
  'console.group',
  'console.groupEnd',
  'console.time',
  'console.timeEnd'
];

function shouldProcessFile(filePath) {
  // Skip files in KEEP_CONSOLE_FILES
  if (KEEP_CONSOLE_FILES.some(keepFile => filePath.includes(keepFile))) {
    return false;
  }
  
  // Only process TypeScript/JavaScript files
  return /\.(ts|tsx|js|jsx)$/.test(filePath) && 
         !filePath.includes('node_modules') &&
         !filePath.includes('.d.ts');
}

function removeConsoleStatements(content, filePath) {
  let modifiedContent = content;
  let removedCount = 0;
  
  // Create regex pattern for console statements
  const consolePattern = new RegExp(
    `(\\s*)(?:${CONSOLE_METHODS.map(m => m.replace('.', '\\.')).join('|')})\\s*\\([^;]*;?`,
    'g'
  );
  
  // Replace console statements with comments in production
  modifiedContent = modifiedContent.replace(consolePattern, (match, indentation) => {
    removedCount++;
    if (process.env.NODE_ENV === 'production') {
      return `${indentation}// Console statement removed in production`;
    }
    return match; // Keep in development
  });
  
  if (removedCount > 0) {
    console.log(`📝 Processed ${path.relative(process.cwd(), filePath)}: ${removedCount} console statements`);
  }
  
  return { content: modifiedContent, removedCount };
}

function processDirectory(dirPath) {
  let totalRemoved = 0;
  
  function walkDir(currentPath) {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);
      
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
        walkDir(fullPath);
      } else if (entry.isFile() && shouldProcessFile(fullPath)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf-8');
          const { content: newContent, removedCount } = removeConsoleStatements(content, fullPath);
          
          if (removedCount > 0 && process.env.NODE_ENV === 'production') {
            fs.writeFileSync(fullPath, newContent, 'utf-8');
            totalRemoved += removedCount;
          }
        } catch (error) {
          console.error(`❌ Error processing ${fullPath}:`, error.message);
        }
      }
    }
  }
  
  walkDir(dirPath);
  return totalRemoved;
}

// Main execution
if (require.main === module) {
  const srcPath = path.join(process.cwd(), 'src');
  
  if (!fs.existsSync(srcPath)) {
    console.error('❌ src directory not found');
    process.exit(1);
  }
  
  console.log('🧹 Cleaning console statements for production...');
  const totalRemoved = processDirectory(srcPath);
  
  if (process.env.NODE_ENV === 'production') {
    console.log(`✅ Production build: Removed ${totalRemoved} console statements`);
  } else {
    console.log(`ℹ️  Development build: Found ${totalRemoved} console statements (preserved)`);
  }
}

module.exports = { removeConsoleStatements, processDirectory };
