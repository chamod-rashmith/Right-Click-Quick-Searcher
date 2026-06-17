/**
 * Right-Click Quick Searcher - Premium Licensing Module (Development Mock)
 */

const VALID_CODES = [
  "PRO-BUBBLE-2026",
  "QUICK-SEARCH-PRO",
  "ANTIGRAVITY-PREMIUM",
  "DEV-TEST-CODE"
];

/**
 * Checks if the provided code is a valid premium activation code.
 * @param {string} code 
 * @returns {boolean}
 */
function checkCode(code) {
  if (!code) return false;
  return VALID_CODES.includes(code.trim().toUpperCase());
}

/**
 * Sets the premium activation status in chrome.storage.sync
 * @param {boolean} active 
 * @param {string} [code] 
 * @returns {Promise<void>}
 */
function setPremiumStatus(active, code = "") {
  return new Promise((resolve) => {
    chrome.storage.sync.set({
      premiumActive: active,
      premiumCode: active ? code.trim().toUpperCase() : ""
    }, () => {
      resolve();
    });
  });
}

/**
 * Retrieves the current premium status from chrome.storage.sync
 * @returns {Promise<{active: boolean, code: string}>}
 */
function getPremiumStatus() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["premiumActive", "premiumCode"], (data) => {
      resolve({
        active: !!data.premiumActive,
        code: data.premiumCode || ""
      });
    });
  });
}
