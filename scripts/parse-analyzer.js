const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", ".next", "analyze", "client.html");
const raw = fs.readFileSync(file, "utf8");

const idx = raw.indexOf("window.chartData");
if (idx === -1) {
  console.error("window.chartData not found");
  process.exit(1);
}
const after = raw.indexOf("=", idx);
const startOfArray = raw.indexOf("[", after);
if (startOfArray === -1) {
  console.error("start of chartData array not found");
  process.exit(1);
}

// bracket depth parser to find matching closing bracket
let depth = 0;
let endIndex = -1;
for (let i = startOfArray; i < raw.length; i++) {
  const ch = raw[i];
  if (ch === "[") depth++;
  else if (ch === "]") {
    depth--;
    if (depth === 0) {
      endIndex = i;
      break;
    }
  }
}

if (endIndex === -1) {
  console.error("end of chartData array not found");
  process.exit(1);
}

const jsonText = raw.slice(startOfArray, endIndex + 1).trim();
let data;
try {
  data = JSON.parse(jsonText);
} catch (e) {
  console.error("JSON parse error", e.message);
  process.exit(1);
}

function collectModules(group, out) {
  if (!group) return;
  if (Array.isArray(group)) {
    group.forEach((g) => collectModules(g, out));
    return;
  }
  if (group.id || group.path) {
    out.push({
      label: group.label || group.path || group.id || "(anon)",
      path: group.path || null,
      parsedSize: group.parsedSize || 0,
      statSize: group.statSize || 0,
      gzipSize: group.gzipSize || 0,
      id: group.id || null,
    });
  }
  if (group.groups) collectModules(group.groups, out);
}

// Summarize top chunks by parsedSize
const chunks = data.map((chunk) => ({
  label: chunk.label,
  parsedSize: chunk.parsedSize || 0,
  statSize: chunk.statSize || 0,
  gzipSize: chunk.gzipSize || 0,
  groups: chunk.groups || [],
}));

chunks.sort((a, b) => b.parsedSize - a.parsedSize);

const topChunks = chunks.slice(0, 12);

const summary = topChunks.map((chunk) => {
  const mods = [];
  collectModules(chunk.groups, mods);
  mods.sort((a, b) => (b.parsedSize || 0) - (a.parsedSize || 0));
  return {
    label: chunk.label,
    parsedSize: chunk.parsedSize,
    statSize: chunk.statSize,
    gzipSize: chunk.gzipSize,
    topModules: mods.slice(0, 10),
  };
});

console.log(
  JSON.stringify(
    { generatedAt: new Date().toISOString(), topChunks: summary },
    null,
    2,
  ),
);
