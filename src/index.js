const http = require("http");
const url = require("url");
const { fetchAndTransform } = require("./lib/proxy.js");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);

  // Enable CORS for local development
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  if (parsedUrl.pathname === "/transform" && req.method === "GET") {
    const targetUrl = parsedUrl.query.url;

    if (!targetUrl) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Missing url parameter" }));
      return;
    }

    try {
      const transformedHtml = await fetchAndTransform(targetUrl);
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(transformedHtml);
    } catch (error) {
      console.error("Transform error:", error.message);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Failed to transform page" }));
    }
  } else if (
    parsedUrl.pathname === "/" ||
    parsedUrl.pathname === "/index.html"
  ) {
    // Serve simple test interface
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Accessibility Tool MVP</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .form-group { margin: 20px 0; }
        label { display: block; margin-bottom: 5px; font-weight: bold; }
        input[type="url"] { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 4px; }
        button { padding: 10px 20px; background: #0066cc; color: white; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #0052a3; }
        #result { margin-top: 20px; border: 1px solid #ddd; min-height: 200px; }
        iframe { width: 100%; height: 600px; border: none; }
    </style>
</head>
<body>
    <h1>Web Accessibility Transformation Tool</h1>
    <div class="form-group">
        <label for="url">Enter a website URL to make it accessible:</label>
        <input type="url" id="url" placeholder="https://example.com" required>
        <button onclick="transformSite()">Transform Site</button>
    </div>
    <div id="result"></div>
    
    <script>
        async function transformSite() {
            const urlInput = document.getElementById('url');
            const result = document.getElementById('result');
            const targetUrl = urlInput.value;
            
            if (!targetUrl) {
                alert('Please enter a URL');
                return;
            }
            
            result.innerHTML = '<p>Transforming site...</p>';
            
            try {
                const transformUrl = \`/transform?url=\${encodeURIComponent(targetUrl)}\`;
                result.innerHTML = \`<iframe src="\${transformUrl}"></iframe>\`;
            } catch (error) {
                result.innerHTML = \`<p style="color: red;">Error: \${error.message}</p>\`;
            }
        }
    </script>
</body>
</html>`;
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(html);
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Test interface: http://localhost:${PORT}`);
});
