// Tiny web server for trying the app on this laptop and on a phone in the
// same Wi-Fi. No packages needed: run "node server.js".

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

http
  .createServer((request, response) => {
    const urlPath = decodeURIComponent(request.url.split("?")[0]);
    // A folder address such as "/" or "/en/" shows the index.html inside it.
    const file = path.join(ROOT, urlPath.endsWith("/") ? urlPath + "index.html" : urlPath);

    // Never serve anything outside this folder.
    if (!file.startsWith(ROOT)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    fs.readFile(file, (error, data) => {
      if (error) {
        response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
        return;
      }
      response.writeHead(200, {
        "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      response.end(data);
    });
  })
  .listen(PORT, () => {
    console.log(`ShelfScout is running.\n  On this laptop:  http://localhost:${PORT}`);
    for (const addresses of Object.values(os.networkInterfaces())) {
      for (const address of addresses || []) {
        if (address.family === "IPv4" && !address.internal) {
          console.log(`  On your phone:   http://${address.address}:${PORT}  (same Wi-Fi)`);
        }
      }
    }
  });
