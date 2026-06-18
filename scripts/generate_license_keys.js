const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Target paths
const scriptsDir = __dirname;
const projectDir = path.dirname(scriptsDir);
const licenseKeyPath = path.join(projectDir, 'license.key');
const privateKeyPath = path.join(scriptsDir, 'private.pem');

let privateKey, publicKey;

if (fs.existsSync(privateKeyPath)) {
  console.log('Loading existing Private Key from scripts/private.pem...');
  const privateKeyPem = fs.readFileSync(privateKeyPath, 'utf8');
  privateKey = crypto.createPrivateKey(privateKeyPem);
  publicKey = crypto.createPublicKey(privateKey);
} else {
  console.log('No existing Private Key found. Generating a new ECDSA P-256 key pair...');
  const keys = crypto.generateKeyPairSync('ec', {
    namedCurve: 'prime256v1', // Equivalent to P-256
  });
  privateKey = keys.privateKey;
  publicKey = keys.publicKey;

  // Export Private Key in PEM format (PKCS#8) to keep secure
  const privateKeyPem = privateKey.export({
    type: 'pkcs8',
    format: 'pem'
  });
  fs.writeFileSync(privateKeyPath, privateKeyPem, 'utf8');
  console.log(`Private key saved to: ${privateKeyPath}`);
}

// 3. Export Public Key in JWK format (JSON Web Key) for extension embedding
const publicKeyJwk = publicKey.export({
  format: 'jwk'
});
console.log('\n--- EMBED THIS JWK PUBLIC KEY IN popup/premium.js ---');
console.log(JSON.stringify(publicKeyJwk, null, 2));
console.log('-----------------------------------------------------\n');

// 4. Create static license payload
const licenseData = {
  licenseType: "PREMIUM",
  issuedTo: "Ko-fi Supporter",
  issuedAt: new Date().toISOString(),
  expires: "never",
  version: "1.0"
};

// 5. Sign the payload using private key
// Note: We MUST use 'ieee-p1363' encoding to output the raw signature (R || S) format,
// which is the format required by the browser's Web Crypto API (crypto.subtle.verify).
const dataBuffer = Buffer.from(JSON.stringify(licenseData));
const signatureBuffer = crypto.sign(
  'sha256',
  dataBuffer,
  {
    key: privateKey,
    dsaEncoding: 'ieee-p1363'
  }
);
const signatureBase64 = signatureBuffer.toString('base64');

// 6. Save the final signed license.key file
const licenseFileContent = {
  data: licenseData,
  signature: signatureBase64
};

fs.writeFileSync(licenseKeyPath, JSON.stringify(licenseFileContent, null, 2), 'utf8');
console.log(`Static license file successfully generated and saved to:\n${licenseKeyPath}\n`);
console.log('Upload this file to Ko-fi as your digital download product.');
