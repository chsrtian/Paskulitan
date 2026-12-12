import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const lock = {};
for (const name of readdirSync('.claude/skills').sort()) {
  const base = '.claude/skills/' + name;
  const hash = createHash('sha256');
  function scan(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = dir + '/' + entry.name;
      if (entry.isDirectory()) scan(path);
      else if (entry.isFile()) hash.update(path).update(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'));
      else throw Error(path);
    }
  }
  scan(base);
  lock[name] = hash.digest('hex');
  cpSync(base, '.agents/skills/' + name, { recursive: true });
}
writeFileSync('skills-mirror.lock.json', JSON.stringify(lock, null, 2) + '\n');
