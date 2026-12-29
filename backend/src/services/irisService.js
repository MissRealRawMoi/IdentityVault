const crypto = require("crypto");

/**
 * Simple IrisCode-style template handler
 * In production you would replace the mock generation with a real
 * Gabor-filter / deep-learning iris encoder that outputs \~2048-bit binary code.
 */
class IrisService {
  /**
   * Hash an iris template so we never store the raw code
   * @param {string|Buffer} irisTemplate - binary or base64 IrisCode
   * @returns {string} hex hash
   */
  static hashTemplate(irisTemplate) {
    const buffer = Buffer.isBuffer(irisTemplate)
      ? irisTemplate
      : Buffer.from(irisTemplate, "base64");
    return crypto.createHash("sha256").update(buffer).digest("hex");
  }

  /**
   * Mock template generator for development / testing
   * Replace this later with real iris encoding
   */
  static generateMockTemplate(seed = null) {
    const data = seed || crypto.randomBytes(256);
    return crypto.createHash("sha256").update(data).digest("base64");
  }

  /**
   * Compare two hashed templates (simple equality for now)
   * Real systems use Hamming distance on the raw IrisCode before hashing
   */
  static templatesMatch(hashA, hashB) {
    if (!hashA || !hashB) return false;
    return crypto.timingSafeEqual(
      Buffer.from(hashA, "hex"),
      Buffer.from(hashB, "hex")
    );
  }
}

module.exports = IrisService;
