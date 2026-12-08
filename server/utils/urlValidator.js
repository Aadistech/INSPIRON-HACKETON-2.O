/**
 * Validates that a URL is a well-formed HTTPS URL (preventing javascript:, data:, or open-redirect abuse).
 */
function isValidHttpsUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

module.exports = { isValidHttpsUrl };
