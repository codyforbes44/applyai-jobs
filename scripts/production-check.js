#!/usr/bin/env node

/**
 * Production Readiness Check Script
 * Validates that the application is ready for production deployment
 */

const fs = require('fs');
const path = require('path');

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BLUE = '\x1b[34m';
const RESET = '\x1b[0m';

let errorCount = 0;
let warningCount = 0;
let passCount = 0;

function log(message, level = 'info') {
  const prefix = {
    error: `${RED}✗${RESET}`,
    warning: `${YELLOW}⚠${RESET}`,
    pass: `${GREEN}✓${RESET}`,
    info: `${BLUE}ℹ${RESET}`
  }[level];
  
  console.log(`${prefix} ${message}`);
  
  if (level === 'error') errorCount++;
  if (level === 'warning') warningCount++;
  if (level === 'pass') passCount++;
}

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    log(`${description} exists`, 'pass');
    return true;
  } else {
    log(`${description} missing: ${filePath}`, 'error');
    return false;
  }
}

function checkNoConsoleLogsInProduction() {
  const viteConfig = fs.readFileSync('vite.config.ts', 'utf8');
  if (viteConfig.includes("drop: ['console', 'debugger']")) {
    log('Console logs removal configured', 'pass');
  } else {
    log('Console logs not properly removed in build config', 'error');
  }
}

function checkEnvironmentFiles() {
  log('Checking environment configuration...', 'info');
  checkFile('.env.production', 'Production environment file');
  checkFile('public/_headers', 'Security headers file');
  checkFile('public/robots.txt', 'Robots.txt file');
  checkFile('public/sitemap.xml', 'Sitemap file');
}

function checkSecurityFiles() {
  log('Checking security configuration...', 'info');
  
  const headersFile = 'public/_headers';
  if (fs.existsSync(headersFile)) {
    const content = fs.readFileSync(headersFile, 'utf8');
    if (content.includes('X-Frame-Options')) {
      log('X-Frame-Options header configured', 'pass');
    } else {
      log('X-Frame-Options header missing', 'error');
    }
    
    if (content.includes('Content-Security-Policy')) {
      log('CSP header configured', 'pass');
    } else {
      log('CSP header missing', 'warning');
    }
  }
}

function checkProductionLogger() {
  log('Checking production logging...', 'info');
  if (checkFile('src/utils/productionLogger.ts', 'Production logger')) {
    const content = fs.readFileSync('src/utils/productionLogger.ts', 'utf8');
    if (content.includes('disableConsoleInProduction')) {
      log('Console disabling function present', 'pass');
    } else {
      log('Console disabling function missing', 'error');
    }
  }
}

function checkNoDevDependenciesInCode() {
  log('Checking for development dependencies...', 'info');
  
  // Check if SecurityTest component exists (should be deleted)
  if (fs.existsSync('src/components/admin/SecurityTest.tsx')) {
    log('Development SecurityTest component still exists', 'error');
  } else {
    log('Development SecurityTest component removed', 'pass');
  }
}

function checkProductionOptimizations() {
  log('Checking build optimizations...', 'info');
  
  const viteConfig = fs.readFileSync('vite.config.ts', 'utf8');
  
  if (viteConfig.includes('manualChunks')) {
    log('Code splitting configured', 'pass');
  } else {
    log('Code splitting not configured', 'warning');
  }
  
  if (viteConfig.includes('sourcemap: true')) {
    log('Source maps enabled (helps with debugging)', 'pass');
  } else {
    log('Source maps disabled', 'warning');
  }
}

function checkPWAConfiguration() {
  log('Checking PWA configuration...', 'info');
  checkFile('public/manifest.json', 'PWA manifest');
  checkFile('public/sw.js', 'Service worker');
  checkFile('public/offline.html', 'Offline page');
}

function checkProductionEmails() {
  log('Checking production email addresses...', 'info');
  
  const footerFile = 'src/components/Footer.tsx';
  if (fs.existsSync(footerFile)) {
    const content = fs.readFileSync(footerFile, 'utf8');
    if (content.includes('@applyai.jobs')) {
      log('Production email addresses configured', 'pass');
    } else if (content.includes('@aiapply.dev')) {
      log('Development email addresses still present', 'error');
    }
  }
}

function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log(`${BLUE}Production Readiness Report${RESET}`);
  console.log('='.repeat(60));
  console.log(`${GREEN}Passed checks: ${passCount}${RESET}`);
  console.log(`${YELLOW}Warnings: ${warningCount}${RESET}`);
  console.log(`${RED}Errors: ${errorCount}${RESET}`);
  console.log('='.repeat(60));
  
  if (errorCount > 0) {
    console.log(`\n${RED}❌ NOT READY FOR PRODUCTION${RESET}`);
    console.log('Please fix the errors above before deploying.');
    process.exit(1);
  } else if (warningCount > 0) {
    console.log(`\n${YELLOW}⚠ READY WITH WARNINGS${RESET}`);
    console.log('Consider addressing warnings for optimal production deployment.');
    process.exit(0);
  } else {
    console.log(`\n${GREEN}✅ READY FOR PRODUCTION${RESET}`);
    console.log('All checks passed! Application is production-ready.');
    process.exit(0);
  }
}

// Run all checks
console.log(`${BLUE}Apply AI - Production Readiness Check${RESET}\n`);

checkEnvironmentFiles();
checkSecurityFiles();
checkProductionLogger();
checkNoConsoleLogsInProduction();
checkNoDevDependenciesInCode();
checkProductionOptimizations();
checkPWAConfiguration();
checkProductionEmails();

generateReport();
