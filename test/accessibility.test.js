const { load } = require("cheerio");
const { transformAccessibility } = require("../src/lib/accessibility.js");

describe("Accessibility Transformations", () => {
  describe("addMissingAltText", () => {
    it("should add alt text to images without alt attributes", () => {
      const html = '<img src="test.jpg">';
      const $ = load(html);

      transformAccessibility($);

      const altText = $("img").attr("alt");
      assert.strictEqual(typeof altText, "string");
      assert.ok(altText.length > 0);
    });

    it("should not modify images that already have alt text", () => {
      const html = '<img src="test.jpg" alt="Existing alt text">';
      const $ = load(html);

      transformAccessibility($);

      const altText = $("img").attr("alt");
      assert.strictEqual(altText, "Existing alt text");
    });

    it("should use figcaption as alt text when available", () => {
      const html = `
        <figure>
          <img src="test.jpg">
          <figcaption>A beautiful sunset</figcaption>
        </figure>
      `;
      const $ = load(html);

      transformAccessibility($);

      const altText = $("img").attr("alt");
      assert.strictEqual(altText, "A beautiful sunset");
    });
  });

  describe("fixFormLabels", () => {
    it("should add aria-label to unlabeled inputs", () => {
      const html = '<input type="text" placeholder="Enter your name">';
      const $ = load(html);

      transformAccessibility($);

      const ariaLabel = $("input").attr("aria-label");
      assert.strictEqual(ariaLabel, "Enter your name");
    });

    it("should not modify inputs that already have labels", () => {
      const html = `
        <label for="name">Name:</label>
        <input type="text" id="name">
      `;
      const $ = load(html);

      transformAccessibility($);

      // Should not add aria-label since proper label exists
      const ariaLabel = $("input").attr("aria-label");
      assert.strictEqual(ariaLabel, undefined);
    });

    it("should skip submit and hidden inputs", () => {
      const html = `
        <input type="submit" value="Submit">
        <input type="hidden" name="token" value="abc123">
      `;
      const $ = load(html);

      transformAccessibility($);

      // Should not add aria-label to these types
      $("input").each((index, element) => {
        const ariaLabel = $(element).attr("aria-label");
        assert.strictEqual(ariaLabel, undefined);
      });
    });
  });

  describe("enhanceKeyboardNavigation", () => {
    it("should add skip link when not present", () => {
      const html = "<body><div>Content</div></body>";
      const $ = load(html);

      transformAccessibility($);

      const skipLink = $("a.skip-link");
      assert.strictEqual(skipLink.length, 1);
      assert.strictEqual(skipLink.attr("href"), "#main");
    });

    it("should add keyboard accessibility to clickable divs", () => {
      const html = '<div onclick="doSomething()">Click me</div>';
      const $ = load(html);

      transformAccessibility($);

      const $div = $("div[onclick]");
      assert.strictEqual($div.attr("tabindex"), "0");
      assert.strictEqual($div.attr("role"), "button");
    });
  });

  describe("addLandmarks", () => {
    it("should add main landmark when not present", () => {
      const html = '<div id="main">Main content</div>';
      const $ = load(html);

      transformAccessibility($);

      const $main = $("#main");
      assert.strictEqual($main.attr("role"), "main");
    });

    it("should add navigation role to nav elements", () => {
      const html = '<nav><ul><li><a href="/">Home</a></li></ul></nav>';
      const $ = load(html);

      transformAccessibility($);

      const $nav = $("nav");
      assert.strictEqual($nav.attr("role"), "navigation");
    });
  });

  describe("improveHeadingStructure", () => {
    it("should add h1 when not present", () => {
      const html =
        "<html><head><title>Test Page</title></head><body><div>Content</div></body></html>";
      const $ = load(html);

      transformAccessibility($);

      const $h1 = $("h1");
      assert.strictEqual($h1.length, 1);
      assert.strictEqual($h1.text(), "Test Page");
      assert.ok($h1.hasClass("sr-only"));
    });

    it("should not add h1 when already present", () => {
      const html = "<body><h1>Existing heading</h1><div>Content</div></body>";
      const $ = load(html);

      transformAccessibility($);

      const $h1 = $("h1");
      assert.strictEqual($h1.length, 1);
      assert.strictEqual($h1.text(), "Existing heading");
    });
  });

  describe("addAccessibilityIndicator", () => {
    it("should add accessibility indicator", () => {
      const html = "<body><div>Content</div></body>";
      const $ = load(html);

      transformAccessibility($);

      const indicator = $("#a11y-indicator");
      assert.strictEqual(indicator.length, 1);
      assert.ok(indicator.text().includes("Accessibility Enhanced"));
    });

    it("should add a11y-enhanced class to body", () => {
      const html = "<body><div>Content</div></body>";
      const $ = load(html);

      transformAccessibility($);

      const $body = $("body");
      assert.ok($body.hasClass("a11y-enhanced"));
    });
  });

  describe("complete transformation", () => {
    it("should handle complex HTML with multiple issues", () => {
      const html = `
        <html>
          <head><title>Test Site</title></head>
          <body>
            <div onclick="menu()">Menu</div>
            <img src="logo.png">
            <form>
              <input type="email" placeholder="Your email">
              <input type="submit" value="Subscribe">
            </form>
            <div id="content">
              <h2>Welcome</h2>
              <p>Some content here.</p>
            </div>
          </body>
        </html>
      `;
      const $ = load(html);

      transformAccessibility($);

      // Check that multiple transformations were applied
      assert.ok($("body").hasClass("a11y-enhanced"));
      assert.ok($("img").attr("alt"));
      assert.ok($('input[type="email"]').attr("aria-label"));
      assert.ok($("div[onclick]").attr("tabindex"));
      assert.ok($('[role="main"]').length > 0); // Should have main landmark
      assert.ok($(".skip-link").length > 0);
    });
  });
});
