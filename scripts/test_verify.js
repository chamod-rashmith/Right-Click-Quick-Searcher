const cryptoObj = require('crypto').webcrypto;
const fs = require('fs');
const path = require('path');

// Mock global crypto for the verification function
globalThis.crypto = cryptoObj;
globalThis.atob = (str) => Buffer.from(str, 'base64').toString('binary');

// Import PUBLIC_KEY_JWK from premium.js manually
const PUBLIC_KEY_JWK = {
  "kty": "EC",
  "x": "MvFaWLqqMznXg5UEf80h5WlYm_4b4x3-dkP9qTrA1eg",
  "y": "Erpj6Z3WR30hgmK2VcZ8ZrbACvbTHnQ6Canns9JvoRU",
  "crv": "P-256"
};

async function verifyLicenseFile(fileContentText) {
  try {
    const licenseObj = JSON.parse(fileContentText);
    if (!licenseObj.data || !licenseObj.signature) {
      return { isValid: false, error: "Invalid file format. Missing data or signature." };
    }

    // Import the embedded public key
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      PUBLIC_KEY_JWK,
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["verify"]
    );

    // Encode the license data to bytes
    const encoder = new TextEncoder();
    const dataUint8 = encoder.encode(JSON.stringify(licenseObj.data));

    // Decode base64 signature to bytes
    const binarySign = atob(licenseObj.signature);
    const signatureUint8 = new Uint8Array(binarySign.length);
    for (let i = 0; i < binarySign.length; i++) {
      signatureUint8[i] = binarySign.charCodeAt(i);
    }

    // Verify signature
    const isValid = await crypto.subtle.verify(
      { name: "ECDSA", hash: { name: "SHA-256" } },
      publicKey,
      signatureUint8,
      dataUint8
    );

    if (isValid) {
      return { isValid: true, details: licenseObj.data };
    } else {
      return { isValid: false, error: "License signature verification failed." };
    }
  } catch (err) {
    return { isValid: false, error: err.message };
  }
}

async function runTest() {
  const licensePath = path.join(__dirname, '../license.key');
  const licenseContent = fs.readFileSync(licensePath, 'utf8');

  console.log('Testing genuine license.key verification...');
  const result1 = await verifyLicenseFile(licenseContent);
  console.log('Result:', result1);

  if (!result1.isValid) {
    console.error('ERROR: Valid license failed verification!');
    process.exit(1);
  }

  console.log('\nTesting tampered license.key verification...');
  const tamperedObj = JSON.parse(licenseContent);
  tamperedObj.data.issuedTo = "Hacker User"; // Change the name
  const result2 = await verifyLicenseFile(JSON.stringify(tamperedObj));
  console.log('Result:', result2);

  if (result2.isValid) {
    console.error('ERROR: Tampered license successfully verified (SHOULD HAVE FAILED)!');
    process.exit(1);
  }

  console.log('\nSUCCESS: All cryptographic verifications working perfectly!');
}

runTest().catch(console.error);
