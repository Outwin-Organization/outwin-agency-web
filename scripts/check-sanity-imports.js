const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function walk(dir, cb) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (file === 'node_modules' || file === '.next') continue;
      walk(full, cb);
    } else {
      cb(full);
    }
  }
}

const patterns = [/lib\/sanity\//i, /sanityClient\.js/i, /lib\/sanityclient/i];
const matches = [];

walk(root, (file) => {
  if (!file.endsWith('.js') && !file.endsWith('.jsx') && !file.endsWith('.ts') && !file.endsWith('.tsx')) return;
  try {
    const content = fs.readFileSync(file, 'utf8');
    for (const p of patterns) {
      if (p.test(content)) {
        matches.push({ file, pattern: p.toString() });
        break;
      }
    }
  } catch (e) {
    // ignore
  }
});

if (matches.length === 0) {
  console.log('No legacy Sanity imports found.');
  process.exit(0);
}

console.log('Legacy Sanity import occurrences:');
for (const m of matches) {
  console.log('-', path.relative(root, m.file), m.pattern);
}

console.log('\nRecommendation: Prefer imports from `@/lib/sanity` or `src/lib/sanity/*`.');
process.exit(0);
