/**
 * Core accessibility transformations for web content
 * Applies WCAG AA compliance fixes to HTML using Cheerio
 */

/**
 * Main function to apply all accessibility transformations
 * @param {CheerioAPI} $ - Cheerio instance loaded with HTML
 */
function transformAccessibility($) {
  // Apply transformations in order of impact
  addMissingAltText($);
  fixFormLabels($);
  enhanceKeyboardNavigation($);
  fixColorContrast($);
  addLandmarks($);
  improveHeadingStructure($);

  // Add accessibility enhancement indicator
  addAccessibilityIndicator($);
}

/**
 * Adds alt text to images that are missing it
 * @param {CheerioAPI} $ - Cheerio instance
 */
function addMissingAltText($) {
  $("img").each((index, element) => {
    const $img = $(element);
    const alt = $img.attr("alt");

    // If no alt attribute or empty alt
    if (alt === undefined || alt === null) {
      // Try to get meaningful description from src, title, or surrounding context
      const src = $img.attr("src") || "";
      const title = $img.attr("title") || "";
      const figcaption = $img
        .closest("figure")
        .find("figcaption")
        .text()
        .trim();

      let altText = "";

      if (figcaption) {
        altText = figcaption;
      } else if (title) {
        altText = title;
      } else if (src) {
        // Extract filename and make it readable
        const filename = src.split("/").pop().split(".")[0];
        altText = filename
          .replace(/[-_]/g, " ")
          .replace(/([A-Z])/g, " $1")
          .trim();
        altText = altText || "Image";
      } else {
        altText = "Image";
      }

      $img.attr("alt", altText);
    }
  });
}

/**
 * Fixes form inputs missing labels
 * @param {CheerioAPI} $ - Cheerio instance
 */
function fixFormLabels($) {
  $("input, select, textarea").each((index, element) => {
    const $input = $(element);
    const id = $input.attr("id");
    const type = $input.attr("type");

    // Skip submit buttons and hidden inputs
    if (type === "submit" || type === "button" || type === "hidden") {
      return;
    }

    // Check if input already has proper labeling
    const hasLabel = $(`label[for="${id}"]`).length > 0;
    const hasAriaLabel = $input.attr("aria-label");
    const hasAriaLabelledby = $input.attr("aria-labelledby");

    if (!hasLabel && !hasAriaLabel && !hasAriaLabelledby) {
      // Try to find nearby text that could be a label
      let labelText = "";

      // Check placeholder
      const placeholder = $input.attr("placeholder");
      if (placeholder) {
        labelText = placeholder;
      }

      // Check preceding text node
      const prevText = $input.prev().text().trim();
      if (!labelText && prevText) {
        labelText = prevText;
      }

      // Check parent text
      if (!labelText) {
        const parentText = $input
          .parent()
          .clone()
          .children()
          .remove()
          .end()
          .text()
          .trim();
        if (parentText) {
          labelText = parentText;
        }
      }

      // Fallback based on input type
      if (!labelText) {
        labelText = getDefaultLabel(type || "text");
      }

      // Add aria-label if we found suitable text
      if (labelText) {
        $input.attr("aria-label", labelText);
      }
    }
  });
}

/**
 * Enhances keyboard navigation
 * @param {CheerioAPI} $ - Cheerio instance
 */
function enhanceKeyboardNavigation($) {
  // Add skip link if not present
  const hasSkipLink = $('a[href="#main"], a[href="#content"]').length > 0;
  if (!hasSkipLink) {
    const skipLink =
      '<a href="#main" class="skip-link" style="position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;">Skip to main content</a>';
    $("body").prepend(skipLink);
  }

  // Ensure interactive elements are keyboard accessible
  $("div[onclick], span[onclick]").each((index, element) => {
    const $el = $(element);
    if (!$el.attr("tabindex")) {
      $el.attr("tabindex", "0");
      $el.attr("role", "button");
    }
  });
}

/**
 * Improves color contrast (basic CSS injection)
 * @param {CheerioAPI} $ - Cheerio instance
 */
function fixColorContrast($) {
  // Inject CSS to improve common contrast issues
  const contrastCSS = `
    <style>
      /* Accessibility enhancements */
      .a11y-enhanced {
        --contrast-ratio: 1.2;
      }
      
      /* Improve text contrast */
      body { color: #000 !important; }
      a { color: #0066cc !important; }
      a:visited { color: #551a8b !important; }
      
      /* Ensure focus indicators are visible */
      *:focus {
        outline: 2px solid #0066cc !important;
        outline-offset: 2px !important;
      }
      
      /* Skip link styling */
      .skip-link:focus {
        position: static !important;
        width: auto !important;
        height: auto !important;
        overflow: visible !important;
        background: #000 !important;
        color: #fff !important;
        padding: 8px 16px !important;
        text-decoration: none !important;
        z-index: 9999 !important;
      }
    </style>
  `;

  $("head").append(contrastCSS);
}

/**
 * Adds ARIA landmarks
 * @param {CheerioAPI} $ - Cheerio instance
 */
function addLandmarks($) {
  // Add main landmark if not present
  if ($('main, [role="main"]').length === 0) {
    // Try to identify main content area
    const mainSelectors = [
      "#main",
      "#content",
      ".main",
      ".content",
      "article",
      ".post",
      ".entry",
    ];

    for (const selector of mainSelectors) {
      const $el = $(selector).first();
      if ($el.length) {
        $el.attr("role", "main");
        $el.attr("id", "main");
        break;
      }
    }
  }

  // Add navigation landmarks
  $("nav").each((index, element) => {
    const $nav = $(element);
    if (!$nav.attr("role")) {
      $nav.attr("role", "navigation");
    }
  });
}

/**
 * Improves heading structure
 * @param {CheerioAPI} $ - Cheerio instance
 */
function improveHeadingStructure($) {
  // Ensure there's an h1
  if ($("h1").length === 0) {
    const title = $("title").text() || "Page Content";
    $("body").prepend(`<h1 class="sr-only">${title}</h1>`);
  }

  // Add visually hidden styles for screen reader only content
  const srOnlyCSS = `
    <style>
      .sr-only {
        position: absolute !important;
        width: 1px !important;
        height: 1px !important;
        padding: 0 !important;
        margin: -1px !important;
        overflow: hidden !important;
        clip: rect(0, 0, 0, 0) !important;
        white-space: nowrap !important;
        border: 0 !important;
      }
    </style>
  `;

  if ($(".sr-only").length > 0) {
    $("head").append(srOnlyCSS);
  }
}

/**
 * Adds indicator that page has been enhanced for accessibility
 * @param {CheerioAPI} $ - Cheerio instance
 */
function addAccessibilityIndicator($) {
  const indicator = `
    <div id="a11y-indicator" style="position: fixed; top: 10px; right: 10px; background: #28a745; color: white; padding: 8px 12px; border-radius: 4px; font-size: 12px; z-index: 10000; font-family: Arial, sans-serif;">
      ✓ Accessibility Enhanced
    </div>
  `;

  $("body").append(indicator);

  // Add class to body for enhanced content
  $("body").addClass("a11y-enhanced");
}

/**
 * Helper function to get default label based on input type
 * @param {string} type - Input type
 * @returns {string} - Default label text
 */
function getDefaultLabel(type) {
  const defaults = {
    email: "Email address",
    password: "Password",
    text: "Text input",
    search: "Search",
    tel: "Phone number",
    url: "Website URL",
    number: "Number",
    date: "Date",
    time: "Time",
    checkbox: "Checkbox",
    radio: "Radio button",
  };

  return defaults[type] || "Input field";
}

module.exports = {
  transformAccessibility,
};
