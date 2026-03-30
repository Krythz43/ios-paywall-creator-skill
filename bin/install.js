#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { homedir } = require('os');
const readline = require('readline');

// Constants
const SKILL_NAME = 'ios-paywall-creator';
const SKILLS_DIR = path.join(homedir(), '.claude', 'skills', SKILL_NAME);
const PACKAGE_ROOT = path.join(__dirname, '..');

// Files and directories to copy
const FILES_TO_COPY = [
  'SKILL.md',
  'README.md',
  'QUICKSTART.md',
  'references',
  'examples'
];

// ANSI color codes for pretty output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

/**
 * Print welcome banner
 */
function printBanner() {
  console.log('');
  console.log(colors.cyan + colors.bright + '╔════════════════════════════════════════════════════╗' + colors.reset);
  console.log(colors.cyan + colors.bright + '║                                                    ║' + colors.reset);
  console.log(colors.cyan + colors.bright + '║      ' + colors.reset + colors.bright + '📱 iOS Paywall Creator' + colors.reset + colors.cyan + colors.bright + '                  ║' + colors.reset);
  console.log(colors.cyan + colors.bright + '║                                                    ║' + colors.reset);
  console.log(colors.cyan + colors.bright + '║      ' + colors.reset + 'Generate production-ready iOS paywalls' + colors.cyan + colors.bright + '      ║' + colors.reset);
  console.log(colors.cyan + colors.bright + '║      ' + colors.reset + 'with StoreKit 2 integration' + colors.cyan + colors.bright + '               ║' + colors.reset);
  console.log(colors.cyan + colors.bright + '║                                                    ║' + colors.reset);
  console.log(colors.cyan + colors.bright + '╚════════════════════════════════════════════════════╝' + colors.reset);
  console.log('');
}

/**
 * Create directory if it doesn't exist
 */
function ensureDirectory(dir) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return true;
  } catch (error) {
    if (error.code === 'EACCES') {
      console.error(colors.red + '✗ Permission denied.' + colors.reset + ' Try running with elevated privileges.');
      return false;
    }
    throw error;
  }
}

/**
 * Copy file or directory recursively
 */
function copyRecursive(src, dest) {
  const stats = fs.statSync(src);

  if (stats.isDirectory()) {
    // Create destination directory
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }

    // Copy all files in directory
    const files = fs.readdirSync(src);
    for (const file of files) {
      copyRecursive(
        path.join(src, file),
        path.join(dest, file)
      );
    }
  } else {
    // Copy file
    fs.copyFileSync(src, dest);
  }
}

/**
 * Check if skill is already installed
 */
async function checkExistingInstallation(dir) {
  if (fs.existsSync(dir)) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    return new Promise((resolve) => {
      rl.question(
        colors.yellow + '\n⚠ Skill already installed. Overwrite? (y/N): ' + colors.reset,
        (answer) => {
          rl.close();
          resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
        }
      );
    });
  }
  return true;
}

/**
 * Main installation function
 */
async function install(options = {}) {
  const silent = options.silent || false;

  if (!silent) {
    printBanner();
  }

  try {
    // Step 1: Check for existing installation
    if (!silent) {
      console.log(colors.blue + '🔍 Checking for existing installation...' + colors.reset);
    }

    const shouldInstall = await checkExistingInstallation(SKILLS_DIR);
    if (!shouldInstall) {
      console.log(colors.yellow + '\n✓ Installation cancelled by user.' + colors.reset);
      return;
    }

    // Step 2: Create Claude skills directory
    if (!silent) {
      console.log(colors.blue + '📁 Setting up Claude skills directory...' + colors.reset);
    }

    if (!ensureDirectory(SKILLS_DIR)) {
      process.exit(1);
    }

    // Step 3: Copy skill files
    if (!silent) {
      console.log(colors.blue + '📦 Installing skill files...' + colors.reset);
    }

    for (const file of FILES_TO_COPY) {
      const src = path.join(PACKAGE_ROOT, file);
      const dest = path.join(SKILLS_DIR, file);

      if (fs.existsSync(src)) {
        copyRecursive(src, dest);
        if (!silent) {
          const displayName = file.includes('/') ? file + '/' : file;
          console.log(colors.green + '  ✓ ' + colors.reset + displayName);
        }
      }
    }

    // Step 4: Success message
    if (!silent) {
      console.log('');
      console.log(colors.green + colors.bright + '🎉 Success! ' + colors.reset + 'The ios-paywall-creator skill is now installed.');
      console.log('');
      console.log(colors.bright + 'Next steps:' + colors.reset);
      console.log('  1. Open Claude Code in your iOS project');
      console.log('  2. Say: ' + colors.cyan + '"Help me create a paywall with subscriptions"' + colors.reset);
      console.log('  3. The skill will guide you through:');
      console.log('     • Product planning');
      console.log('     • App Store Connect setup');
      console.log('     • Design selection');
      console.log('     • Production-ready code generation');
      console.log('');
      console.log(colors.blue + '📚 Documentation: ' + colors.reset + 'https://github.com/krythz43/ios-paywall-creator-skill');
      console.log(colors.blue + '💡 Quick Start: ' + colors.reset + SKILLS_DIR + '/QUICKSTART.md');
      console.log('');
    }

    return true;
  } catch (error) {
    console.error(colors.red + '\n✗ Installation failed: ' + colors.reset + error.message);
    if (error.stack && !silent) {
      console.error(colors.red + error.stack + colors.reset);
    }
    process.exit(1);
  }
}

// Run installation if called directly
if (require.main === module) {
  install().catch(error => {
    console.error('Installation failed:', error.message);
    process.exit(1);
  });
}

// Export for use by postinstall script
module.exports = { install };
