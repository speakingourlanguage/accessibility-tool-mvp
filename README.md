# Web Accessibility Tool MVP

A lean, local MVP for transforming web pages to make them more accessible. This tool fetches any website and applies automatic accessibility improvements based on WCAG AA guidelines.

## Features

✅ **Image Alt Text**: Automatically adds alt text to images missing this attribute  
✅ **Form Labels**: Adds aria-label to unlabeled form inputs  
✅ **Keyboard Navigation**: Enhances keyboard accessibility with skip links and focus management  
✅ **Color Contrast**: Injects CSS to improve text contrast  
✅ **ARIA Landmarks**: Adds main, navigation and other landmark roles  
✅ **Heading Structure**: Ensures proper heading hierarchy  
✅ **Visual Indicator**: Shows when a page has been enhanced

## Quick Start

### Prerequisites

- Node.js v12+ (tested on v12.0.0)

### Installation

```bash
npm install
```

### Run Tests

```bash
npm test
```

### Start Server

```bash
npm start
```

The server will start at `http://localhost:3000`

## Usage

1. Open `http://localhost:3000` in your browser
2. Enter any website URL (e.g., `https://example.com`)
3. Click "Transform Site"
4. View the accessibility-enhanced version

## API Endpoint

Transform any website programmatically:

```
GET /transform?url=https://example.com
```

Returns the enhanced HTML with accessibility improvements applied.

## Project Structure

```
src/
├── index.js              # HTTP server and routing
└── lib/
    ├── proxy.js           # Web page fetching and URL validation
    └── accessibility.js   # Core accessibility transformations

test/
├── runner.js              # Simple test framework for Node v12
├── accessibility.test.js  # Tests for transformation functions
└── proxy.test.js          # Tests for proxy utilities
```

## Accessibility Transformations

### Image Alt Text

- Detects images without alt attributes
- Generates descriptive alt text from figcaptions, titles, or filenames
- Preserves existing alt text

### Form Enhancements

- Adds aria-label to unlabeled inputs using placeholders or nearby text
- Skips submit buttons and hidden inputs
- Preserves existing proper labels

### Keyboard Navigation

- Adds skip link to main content when missing
- Makes clickable divs/spans keyboard accessible with tabindex and role
- Enhances focus indicators with CSS

### ARIA Landmarks

- Adds main landmark to content areas (#main, #content, article, etc.)
- Adds navigation role to nav elements
- Creates semantic page structure

### Heading Structure

- Ensures every page has an h1 (screen reader only if needed)
- Uses page title as fallback heading text

### Visual Enhancements

- Improves text contrast with CSS injections
- Adds accessibility indicator badge
- Enhances focus visibility

## Testing

The project includes comprehensive tests covering:

- Individual transformation functions
- Complex HTML scenarios
- URL validation and security
- Edge cases and error handling

Run tests with: `npm test`

All 21 tests should pass ✅

## Development

### Test-Driven Development

1. Write tests for new features first
2. Implement the feature to make tests pass
3. Ensure all existing tests still pass

### Adding New Transformations

1. Add the transformation function to `src/lib/accessibility.js`
2. Call it from the main `transformAccessibility()` function
3. Write tests in `test/accessibility.test.js`
4. Run `npm test` to verify

## Architecture

This MVP uses a simple HTTP proxy architecture:

```
Browser → Local Server → Target Website → Accessibility Transform → Enhanced Page
```

The current implementation is optimized for rapid development and local testing. For production scaling, see the [architecture guide](ARCHITECTURE.md) for edge computing and caching strategies.

## Limitations

- **Node v12 Compatibility**: Uses older dependency versions for compatibility
- **No Caching**: Each request fetches and transforms fresh content
- **Security**: Blocks localhost/internal IPs but intended for local development only
- **AI Integration**: Currently uses rule-based transformations (AI features planned)

## Next Steps

1. **Add AI-Powered Alt Text**: Integrate vision APIs for smarter image descriptions
2. **Implement Caching**: Add Redis/memory caching for transformed pages
3. **Color Contrast AI**: Smart color palette adjustments
4. **Browser Extension**: Client-side version for instant transformations
5. **Edge Deployment**: Move to CDN edge functions for global scaling

## License

MIT License - Feel free to use this as a starting point for your accessibility tools!

---

**Built with:** Node.js, Cheerio, node-fetch  
**Tested on:** Node.js v12.0.0  
**Standards:** WCAG 2.1 AA compliance
