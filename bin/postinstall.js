#!/usr/bin/env node

/**
 * Postinstall script that runs automatically when the package is installed globally.
 * Only runs on global install to avoid interfering with local/development installations.
 */

const { install } = require('./install.js');

// Check if this is a global installation
const isGlobalInstall = process.env.npm_config_global === 'true';

// Check if we're in CI/automated environment (skip interactive prompts)
const isCI = process.env.CI === 'true' ||
             process.env.CONTINUOUS_INTEGRATION === 'true' ||
             process.env.GITHUB_ACTIONS === 'true';

if (isGlobalInstall && !isCI) {
  console.log('\n📦 Running automatic skill installation...\n');

  // Run installation
  install({ silent: false })
    .then(() => {
      // Success - installation script handles output
    })
    .catch(error => {
      console.error('Automatic installation failed:', error.message);
      console.error('\nYou can manually install by running:');
      console.error('  ios-paywall-creator');
      // Don't exit with error - allow npm install to complete
    });
} else if (isCI) {
  // In CI environment, skip automatic installation
  console.log('Skipping automatic installation in CI environment.');
} else {
  // Local install - provide instructions
  console.log('\n✨ To install the skill, run:');
  console.log('   npx ios-paywall-creator');
  console.log('');
}
