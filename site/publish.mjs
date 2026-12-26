// Only browser assets belong in the deployment. The trained snapshot is in Git.
import { cpSync, mkdirSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const output = new URL('dist/', root);
mkdirSync(output, { recursive: true });
for (const path of ['index.html', 'style.css', 'i18n.js', 'snapshot.js', 'map-view.js', 'study.js', 'app.js', 'assets']) {
  cpSync(new URL(path, root), new URL(path, output), { recursive: true });
}
