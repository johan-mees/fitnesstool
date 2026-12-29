// Kleine testserver die docs/ onder /fitnesstool/ aanbiedt, zoals GitHub Pages.
const http = require('http'), fs = require('fs'), path = require('path');
const SOORT = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
exports.start = (map) => new Promise((ok) => {
  const s = http.createServer((q, a) => {
    let p = new URL(q.url, 'http://x').pathname;
    if (!p.startsWith('/fitnesstool/')) return a.writeHead(404).end();
    p = path.join(map, p.slice(13) || 'index.html');
    if (!p.startsWith(map) || !fs.existsSync(p)) return a.writeHead(404).end();
    a.writeHead(200, { 'content-type': SOORT[p.split('.').pop()] || 'text/plain' }).end(fs.readFileSync(p));
  });
  s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/fitnesstool/`, stop: () => { s.closeAllConnections(); return new Promise((r) => s.close(r)); } }));
});
