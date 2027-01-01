import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
};
const port = Number(process.argv[2] || 4173);
export const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  const allowed =
    /^(index\.html|styles\.css|script\.js|js\/[a-z]+\.js|assets\/logo\.png|audios\/split-2\.mp3)$/;
  if (!allowed.test(file) || !['GET', 'HEAD'].includes(req.method)) return res.writeHead(404).end();
  try {
    const data = await readFile(new URL(file, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(port, '127.0.0.1', () => console.log('JunkieTypes running on http://localhost:' + port));
