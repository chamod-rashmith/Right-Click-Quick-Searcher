const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');

// Helper to check if file exists and has size > 0
function assertFileExistsAndNotEmpty(filePath, message) {
  assert.ok(fs.existsSync(filePath), `${message} - File does not exist at: ${filePath}`);
  const stats = fs.statSync(filePath);
  assert.ok(stats.size > 0, `${message} - File is empty at: ${filePath}`);
}

test('Release Checklist - manifest.json validation', (t) => {
  const manifestPath = path.join(rootDir, 'manifest.json');
  assertFileExistsAndNotEmpty(manifestPath, 'manifest.json');

  let manifest;
  try {
    const rawData = fs.readFileSync(manifestPath, 'utf8');
    manifest = JSON.parse(rawData);
  } catch (err) {
    assert.fail(`manifest.json is not valid JSON: ${err.message}`);
  }

  // Check critical fields
  assert.strictEqual(manifest.manifest_version, 3, 'Manifest version must be 3 for modern Chrome extensions');
  assert.ok(manifest.name, 'Manifest must have a name');
  assert.ok(manifest.version, 'Manifest must have a version');
  assert.ok(manifest.description, 'Manifest must have a description');
  assert.ok(manifest.permissions, 'Manifest should list permissions');
  assert.ok(manifest.background && manifest.background.service_worker, 'Manifest must define a background service worker');
  assert.ok(manifest.icons, 'Manifest must define icons');
});

test('Release Checklist - Verify Icons Exist', (t) => {
  const manifestPath = path.join(rootDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  // Verify manifest icons
  for (const [size, relativePath] of Object.entries(manifest.icons)) {
    const iconPath = path.join(rootDir, relativePath);
    assertFileExistsAndNotEmpty(iconPath, `Global Icon size ${size}`);
  }

  // Verify action default_icon if exists
  if (manifest.action && manifest.action.default_icon) {
    const defaultIcons = typeof manifest.action.default_icon === 'string' 
      ? { 'default': manifest.action.default_icon } 
      : manifest.action.default_icon;
    
    for (const [size, relativePath] of Object.entries(defaultIcons)) {
      const iconPath = path.join(rootDir, relativePath);
      assertFileExistsAndNotEmpty(iconPath, `Action Icon size ${size}`);
    }
  }
});

test('Release Checklist - Verify Core Scripts Exist', (t) => {
  const manifestPath = path.join(rootDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  // Background service worker
  const swPath = path.join(rootDir, manifest.background.service_worker);
  assertFileExistsAndNotEmpty(swPath, 'Background service worker script');

  // Content scripts
  if (manifest.content_scripts) {
    manifest.content_scripts.forEach((scriptGroup) => {
      if (scriptGroup.js) {
        scriptGroup.js.forEach((relativePath) => {
          const scriptPath = path.join(rootDir, relativePath);
          assertFileExistsAndNotEmpty(scriptPath, `Content script (${relativePath})`);
        });
      }
    });
  }
});

test('Release Checklist - Verify Popup HTML Resource Links', (t) => {
  const popupHtmlPath = path.join(rootDir, 'popup/popup.html');
  assertFileExistsAndNotEmpty(popupHtmlPath, 'popup.html');

  const htmlContent = fs.readFileSync(popupHtmlPath, 'utf8');

  // Extract JS src files linked in popup.html using regex
  const scriptRegex = /<script\s+[^>]*src=["']([^"']+)["']/gi;
  let match;
  const scriptLinks = [];
  while ((match = scriptRegex.exec(htmlContent)) !== null) {
    scriptLinks.push(match[1]);
  }

  assert.ok(scriptLinks.length > 0, 'popup.html should link to at least one JavaScript file');
  scriptLinks.forEach((src) => {
    // Relative to the popup folder
    const absPath = path.join(rootDir, 'popup', src);
    assertFileExistsAndNotEmpty(absPath, `Popup JS link (${src})`);
  });

  // Extract CSS stylesheet links in popup.html
  const cssRegex = /<link\s+[^>]*href=["']([^"']+)["']/gi;
  const cssLinks = [];
  while ((match = cssRegex.exec(htmlContent)) !== null) {
    // Ignore external font urls
    if (!match[1].startsWith('http') && match[1].endsWith('.css')) {
      cssLinks.push(match[1]);
    }
  }

  assert.ok(cssLinks.length > 0, 'popup.html should link to at least one CSS file');
  cssLinks.forEach((href) => {
    const absPath = path.join(rootDir, 'popup', href);
    assertFileExistsAndNotEmpty(absPath, `Popup CSS link (${href})`);
  });
});

test('Release Checklist - Security Check for Private Dev Keys Reference', (t) => {
  // We want to make sure the release-targeted code files do not hardcode, import, or mention private.pem.
  // Search popup, background, and content files.
  const foldersToSearch = ['popup', 'background', 'content'];
  const forbiddenTerms = ['private.pem'];

  foldersToSearch.forEach((folder) => {
    const absFolderPath = path.join(rootDir, folder);
    if (!fs.existsSync(absFolderPath)) return;

    const files = fs.readdirSync(absFolderPath);
    files.forEach((file) => {
      const filePath = path.join(absFolderPath, file);
      if (fs.statSync(filePath).isFile()) {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        forbiddenTerms.forEach((term) => {
          assert.ok(
            !fileContent.includes(term),
            `Security vulnerability found: release file '${path.join(folder, file)}' references forbidden development term '${term}'`
          );
        });
      }
    });
  });
});

test('Release Checklist - Store Listing Metadata Constraints', (t) => {
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

  // Chrome Web Store metadata limits
  assert.ok(manifest.name.length <= 45, `Manifest name "${manifest.name}" exceeds Chrome Web Store limit of 45 chars`);
  assert.ok(manifest.description.length <= 132, `Manifest description exceeds Chrome Web Store limit of 132 chars (was ${manifest.description.length})`);
  assert.strictEqual(manifest.description, pkg.description, 'Manifest description must match package.json description');
  assert.ok(pkg.version.startsWith(manifest.version), `Package version ${pkg.version} must align with manifest version ${manifest.version}`);
});

