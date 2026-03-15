const fetch = require("node-fetch");
const { load } = require("cheerio");
const { transformAccessibility } = require("./accessibility.js");

/**
 * Fetches a web page and applies accessibility transformations
 * @param {string} url - The URL to fetch and transform
 * @returns {Promise<string>} - The transformed HTML
 */
async function fetchAndTransform(url) {
  // Validate URL
  try {
    new URL(url);
  } catch (error) {
    throw new Error(`Invalid URL: ${url}`);
  }

  // Fetch the original page
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; AccessibilityBot/1.0)",
    },
    timeout: 10000,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const html = await response.text();

  // Parse and transform HTML
  const $ = load(html);

  // Apply accessibility transformations
  transformAccessibility($);

  // Return transformed HTML
  return $.html();
}

/**
 * Validates if a URL is accessible and safe to fetch
 * @param {string} url - URL to validate
 * @returns {boolean} - True if URL is valid and safe
 */
function isValidUrl(url) {
  try {
    const parsedUrl = new URL(url);

    // Only allow HTTP and HTTPS
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return false;
    }

    // Block localhost and internal IPs for security
    const hostname = parsedUrl.hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname.startsWith("127.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.") ||
      hostname.startsWith("172.")
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

module.exports = {
  fetchAndTransform,
  isValidUrl,
};
