const { isValidUrl } = require("../src/lib/proxy.js");

describe("Proxy Module", () => {
  describe("isValidUrl", () => {
    it("should accept valid HTTP URLs", () => {
      assert.strictEqual(isValidUrl("http://example.com"), true);
      assert.strictEqual(isValidUrl("http://www.example.com"), true);
    });

    it("should accept valid HTTPS URLs", () => {
      assert.strictEqual(isValidUrl("https://example.com"), true);
      assert.strictEqual(isValidUrl("https://www.example.com"), true);
    });

    it("should reject invalid protocols", () => {
      assert.strictEqual(isValidUrl("ftp://example.com"), false);
      assert.strictEqual(isValidUrl("javascript:alert(1)"), false);
      assert.strictEqual(isValidUrl("data:text/html,<h1>Test</h1>"), false);
    });

    it("should reject localhost and internal IPs", () => {
      assert.strictEqual(isValidUrl("http://localhost"), false);
      assert.strictEqual(isValidUrl("http://127.0.0.1"), false);
      assert.strictEqual(isValidUrl("http://192.168.1.1"), false);
      assert.strictEqual(isValidUrl("http://10.0.0.1"), false);
      assert.strictEqual(isValidUrl("http://172.16.0.1"), false);
    });

    it("should reject malformed URLs", () => {
      assert.strictEqual(isValidUrl("not-a-url"), false);
      assert.strictEqual(isValidUrl(""), false);
      assert.strictEqual(isValidUrl("http://"), false);
    });

    it("should accept URLs with paths and query parameters", () => {
      assert.strictEqual(isValidUrl("https://example.com/page"), true);
      assert.strictEqual(
        isValidUrl("https://example.com/page?query=test"),
        true,
      );
      assert.strictEqual(isValidUrl("https://example.com/page#section"), true);
    });
  });
});
