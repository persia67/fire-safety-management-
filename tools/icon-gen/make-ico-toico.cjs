const fs = require('fs');
const path = require('path');
const toIco = require('to-ico');

(async function() {
  const buildDir = path.join(__dirname, '..', '..', 'build');
  const outDir = path.join(buildDir, 'icons');
  const icoOut = path.join(buildDir, 'icon.ico');

  const sizes = [256, 128, 64, 48, 32, 16];
  const pngPaths = sizes.map(s => path.join(outDir, `icon_${s}.png`)).filter(p => fs.existsSync(p));
  if (pngPaths.length === 0) throw new Error('No PNGs found to build ICO');

  const buffers = pngPaths.map(p => fs.readFileSync(p));
  const icoBuf = await toIco(buffers);
  fs.writeFileSync(icoOut, icoBuf);
  console.log('Wrote ICO with to-ico to', icoOut);
})().catch(err => {
  console.error('to-ico failed:', err && err.message);
  process.exit(1);
});
