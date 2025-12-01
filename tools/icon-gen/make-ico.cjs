const fs = require('fs');
const path = require('path');

async function makeIco() {
  const pngToIco = require('png-to-ico');
  const buildDir = path.join(__dirname, '..', '..', 'build');
  const outDir = path.join(buildDir, 'icons');
  const icoOut = path.join(buildDir, 'icon.ico');

  const sizes = [256, 48, 32, 16];
  const pngPaths = sizes.map(s => path.join(outDir, `icon_${s}.png`));

  for (const p of pngPaths) {
    if (!fs.existsSync(p)) throw new Error('Missing PNG for ICO: ' + p);
  }

  const buffer = await pngToIco(pngPaths);
  fs.writeFileSync(icoOut, buffer);
  console.log('Wrote multi-resolution ICO to', icoOut);
}

makeIco().catch(err => {
  console.error('Failed to create ICO:', err && err.message);
  process.exit(1);
});
