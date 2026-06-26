const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const packageTempDir = path.join(distDir, 'package');
const zipFileName = 'right-click-quick-searcher-v1.0.zip';
const zipFilePath = path.join(distDir, zipFileName);

// Helper to copy directory recursively
function copyFolderRecursiveSync(source, target) {
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }
  const files = fs.readdirSync(source);
  files.forEach((file) => {
    const curSource = path.join(source, file);
    const curTarget = path.join(target, file);
    if (fs.lstatSync(curSource).isDirectory()) {
      copyFolderRecursiveSync(curSource, curTarget);
    } else {
      fs.copyFileSync(curSource, curTarget);
    }
  });
}

console.log('📦 Starting packaging process...');

// 1. Clean and recreate dist directories
if (fs.existsSync(distDir)) {
  console.log('🧹 Cleaning existing dist/ folder...');
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(packageTempDir, { recursive: true });

// 2. Define files and directories to copy for release
const releaseItems = [
  { type: 'file', src: 'manifest.json', dest: 'manifest.json' },
  { type: 'file', src: 'LICENSE', dest: 'LICENSE' },
  { type: 'dir', src: 'background', dest: 'background' },
  { type: 'dir', src: 'content', dest: 'content' },
  { type: 'dir', src: 'popup', dest: 'popup' },
  { type: 'dir', src: 'icons', dest: 'icons' }
];

// 3. Copy items
console.log('📁 Copying release files...');
releaseItems.forEach((item) => {
  const srcPath = path.join(rootDir, item.src);
  const destPath = path.join(packageTempDir, item.dest);
  
  if (fs.existsSync(srcPath)) {
    if (item.type === 'file') {
      fs.copyFileSync(srcPath, destPath);
      console.log(`  Copying file: ${item.src}`);
    } else if (item.type === 'dir') {
      copyFolderRecursiveSync(srcPath, destPath);
      console.log(`  Copying directory: ${item.src}`);
    }
  } else {
    console.warn(`  ⚠️ Warning: Release item not found: ${item.src}`);
  }
});

// 4. Double check that no developer key files exist in the release folder
const licenseKeyInPackage = path.join(packageTempDir, 'license.key');
if (fs.existsSync(licenseKeyInPackage)) {
  fs.unlinkSync(licenseKeyInPackage);
  console.log('  ⚠️ Removed unexpected license.key from packaging directory.');
}

const privateKeyInPackage = path.join(packageTempDir, 'background/private.pem');
if (fs.existsSync(privateKeyInPackage)) {
  fs.unlinkSync(privateKeyInPackage);
  console.log('  ⚠️ Removed unexpected private.pem from background packaging directory.');
}

// 5. Package files into a ZIP archive using PowerShell's native Compress-Archive
console.log('🗜️ Compressing release folder into ZIP...');
try {
  // Compress-Archive expects path syntax and -Force to overwrite
  // Using relative path for simplicity and compatibility in PowerShell command execution
  const relativeTempDir = path.relative(rootDir, packageTempDir).replace(/\\/g, '/');
  const relativeZipFile = path.relative(rootDir, zipFilePath).replace(/\\/g, '/');
  
  const cmd = `powershell -Command "Compress-Archive -Path '${relativeTempDir}/*' -DestinationPath '${relativeZipFile}' -Force"`;
  console.log(`  Running: ${cmd}`);
  execSync(cmd, { cwd: rootDir, stdio: 'inherit' });
  
  console.log(`🎉 ZIP Archive successfully created at: ${zipFilePath}`);
} catch (error) {
  console.error('❌ Error during ZIP compression:', error.message);
  process.exit(1);
}

// 6. Clean up temporary directory
console.log('🧹 Cleaning up temporary files...');
fs.rmSync(packageTempDir, { recursive: true, force: true });

console.log('🚀 Build packaging completed successfully!');
