/**
 * Right-Click Quick Searcher - Premium Licensing Module
 */

const PUBLIC_KEY_JWK = {
  "kty": "EC",
  "x": "MvFaWLqqMznXg5UEf80h5WlYm_4b4x3-dkP9qTrA1eg",
  "y": "Erpj6Z3WR30hgmK2VcZ8ZrbACvbTHnQ6Canns9JvoRU",
  "crv": "P-256"
};

/**
 * Verifies the contents of a license file uploaded by the user.
 * @param {string} fileContentText 
 * @returns {Promise<{isValid: boolean, details?: object, error?: string}>}
 */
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
    console.warn("Failed to parse or verify license:", err.message);
    return { isValid: false, error: "Failed to parse license file. Make sure it is a valid .key file." };
  }
}

/**
 * Sets the premium activation status in chrome.storage.sync
 * @param {boolean} active 
 * @param {string} [code] 
 * @param {object} [licenseDetails]
 * @returns {Promise<void>}
 */
function setPremiumStatus(active, code = "", licenseDetails = null) {
  return new Promise((resolve) => {
    chrome.storage.sync.set({
      premiumActive: active,
      premiumCode: active ? (code.trim().toUpperCase() || "LICENSE_FILE") : "",
      premiumIssuedTo: active && licenseDetails ? licenseDetails.issuedTo : "",
      premiumIssuedAt: active && licenseDetails ? licenseDetails.issuedAt : ""
    }, () => {
      resolve();
    });
  });
}

/**
 * Retrieves the current premium status from chrome.storage.sync
 * All features are 100% free and unlocked in v1.1+.
 * @returns {Promise<{active: boolean, code: string, issuedTo: string, issuedAt: string}>}
 */
function getPremiumStatus() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["premiumActive", "premiumCode", "premiumIssuedTo", "premiumIssuedAt"], (data) => {
      resolve({
        active: true, // All features permanently unlocked for free
        code: data.premiumCode || "FREE_COMMUNITY",
        issuedTo: data.premiumIssuedTo || "",
        issuedAt: data.premiumIssuedAt || ""
      });
    });
  });
}
