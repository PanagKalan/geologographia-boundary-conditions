// Copies the frozen research data modules and examples from the published site (../docs)
// into dist/, so that scripts/build-gallery.mjs can rebuild the exhibition from source.
// These modules are exports of the MATLAB/MRST research; they are not regenerated here.
import fs from 'node:fs';
const from = '../docs', to = 'dist';
const files = ['evidence.js', 'ml-data.js', 'atlas-data.js', 'reference-data.js', 'spatial-data.js',
  'world-data.js', 'field-data.js', 'ml-core.js', 'score-core.js', 'spatial-core.js', 'theatre-core.js', 'sound.js'
  ];
fs.mkdirSync(to, { recursive: true });
for (const f of files) fs.copyFileSync(`${from}/${f}`, `${to}/${f}`);
fs.cpSync(`${from}/examples`, `${to}/examples`, { recursive: true });
console.log(`seeded ${files.length} files and examples/ into ${to}/`);
