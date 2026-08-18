const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const rawManifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8'));
const version = rawManifest.version || '1.0';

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

function createZip(sourceDir, zipFilePath) {
  const relativeTempDir = path.relative(rootDir, sourceDir).replace(/\\/g, '/');
  const relativeZipFile = path.relative(rootDir, zipFilePath).replace(/\\/g, '/');
  const tempPs1Path = path.join(distDir, `zip_${Date.now()}_${Math.random().toString(36).substring(7)}.ps1`);

  const psScript = `
$source = "${relativeTempDir}"
$destination = "${relativeZipFile}"
[Reflection.Assembly]::LoadWithPartialName('System.IO.Compression') | Out-Null
[Reflection.Assembly]::LoadWithPartialName('System.IO.Compression.FileSystem') | Out-Null
if (Test-Path $destination) { Remove-Item $destination }
$zip = [System.IO.Compression.ZipFile]::Open($destination, [System.IO.Compression.ZipArchiveMode]::Create)
$sourcePath = (Resolve-Path $source).Path
$files = Get-ChildItem -Path $source -Recurse -File
foreach ($file in $files) {
    $relativePath = $file.FullName.Substring($sourcePath.Length + 1)
    $zipPath = $relativePath.Replace('\\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $zipPath) | Out-Null
}
$zip.Dispose()
`;

  fs.writeFileSync(tempPs1Path, psScript, 'utf8');
  execSync(`powershell -ExecutionPolicy Bypass -File "${tempPs1Path}"`, { cwd: rootDir, stdio: 'inherit' });
  fs.unlinkSync(tempPs1Path);
}

function packageForTarget(target) {
  console.log(`\n📦 Packaging for target: [${target.toUpperCase()}]...`);
  const packageTempDir = path.join(distDir, `package_${target}`);
  if (fs.existsSync(packageTempDir)) {
    fs.rmSync(packageTempDir, { recursive: true, force: true });
  }
  fs.mkdirSync(packageTempDir, { recursive: true });

  const releaseItems = [
    { type: 'file', src: 'LICENSE', dest: 'LICENSE' },
    { type: 'dir', src: 'background', dest: 'background' },
    { type: 'dir', src: 'content', dest: 'content' },
    { type: 'dir', src: 'popup', dest: 'popup' },
    { type: 'dir', src: 'icons', dest: 'icons' }
  ];

  releaseItems.forEach((item) => {
    const srcPath = path.join(rootDir, item.src);
    const destPath = path.join(packageTempDir, item.dest);
    if (fs.existsSync(srcPath)) {
      if (item.type === 'file') {
        fs.copyFileSync(srcPath, destPath);
      } else if (item.type === 'dir') {
        copyFolderRecursiveSync(srcPath, destPath);
      }
    }
  });

  // Remove dev key files if present
  const licenseKeyInPackage = path.join(packageTempDir, 'license.key');
  if (fs.existsSync(licenseKeyInPackage)) fs.unlinkSync(licenseKeyInPackage);
  const privateKeyInPackage = path.join(packageTempDir, 'background/private.pem');
  if (fs.existsSync(privateKeyInPackage)) fs.unlinkSync(privateKeyInPackage);

  // Customize manifest according to browser target
  const targetManifest = JSON.parse(JSON.stringify(rawManifest));

  if (target === 'firefox') {
    // Firefox MV3 uses background.scripts
    targetManifest.background = {
      scripts: ['background/background.js']
    };
    // Ensure gecko ID exists
    targetManifest.browser_specific_settings = targetManifest.browser_specific_settings || {
      gecko: {
        id: "right-click-quick-searcher@chamod.dev",
        strict_min_version: "109.0"
      }
    };
  } else {
    // Chrome MV3 uses service_worker and removes gecko settings
    targetManifest.background = {
      service_worker: 'background/background.js'
    };
    delete targetManifest.browser_specific_settings;
  }

  fs.writeFileSync(
    path.join(packageTempDir, 'manifest.json'),
    JSON.stringify(targetManifest, null, 2),
    'utf8'
  );

  const targetZipName = `right-click-quick-searcher-${target}-v${version}.zip`;
  const targetZipPath = path.join(distDir, targetZipName);

  createZip(packageTempDir, targetZipPath);
  console.log(`🎉 [${target.toUpperCase()}] ZIP created: ${targetZipPath}`);

  // If chrome, also create default filename
  if (target === 'chrome') {
    const defaultZipPath = path.join(distDir, `right-click-quick-searcher-v${version}.zip`);
    fs.copyFileSync(targetZipPath, defaultZipPath);
    console.log(`🎉 Default ZIP created: ${defaultZipPath}`);
  }

  // Cleanup temp dir
  fs.rmSync(packageTempDir, { recursive: true, force: true });
}

// Main execution
const arg = (process.argv[2] || 'all').toLowerCase();

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
} else if (arg === 'all') {
  console.log('🧹 Cleaning existing dist/ folder...');
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });
}

if (arg === 'chrome') {
  packageForTarget('chrome');
} else if (arg === 'firefox') {
  packageForTarget('firefox');
} else {
  packageForTarget('chrome');
  packageForTarget('firefox');
}

console.log('\n🚀 All packaging builds completed successfully!');
