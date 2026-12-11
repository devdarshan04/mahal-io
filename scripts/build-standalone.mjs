import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src', 'styles.css'), 'utf8');
const js = fs
  .readFileSync(path.join(root, 'scratch-bundle.js'), 'utf8')
  .replace(/<\/script>/gi, '<\\/script>');

const out = html
  .replace('<link rel="stylesheet" href="./src/styles.css" />', () => `<style>${css}</style>`)
  .replace(
    /<script>[\s\S]*?<\/script>\s*<script type="module" src="\.\/src\/main\.js"><\/script>/,
    () => `<script>${js}</script>`
  );

fs.writeFileSync(path.join(root, 'taj-mahal-standalone.html'), out, 'utf8');
