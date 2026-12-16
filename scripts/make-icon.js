// Draws the home screen icon from the app name and colours in customise/. The build commands run this first.
// To use your own picture instead, save it as customise/images/app-icon.png, 1024 by 1024.
const fs = require('fs');
const path = require('path');
const { initWasm, Resvg } = require('@resvg/resvg-wasm');
const { appName } = require('../customise/app.json');
const { brand, tabs } = require('../customise/colours.json');

const root = path.join(__dirname, '..');
const ownIcon = path.join(root, 'customise/images/app-icon.png');
const font = fs.readFileSync(require.resolve('@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf'));

const size = 1024;
const tiles = 420;
// Android cuts the icon to a shape, often a circle. Anything this close to the middle is always shown.
const androidRadius = 320;
const androidVisible = 683;

const svg = (body) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${body}</svg>`, { font: { fontBuffers: [font], defaultFontFamily: 'Nunito ExtraBold' } });
const escaped = (text) => text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
const textAt = (line, fontSize, x, y) => `<text x="${x}" y="${y}" font-family="Nunito ExtraBold" font-size="${fontSize}" fill="${brand.on}">${escaped(line)}</text>`;

/** A long name of several words goes on two lines, split where the lines are most even. */
function nameLines(name) {
  const words = name.trim().split(/\s+/);
  const whole = words.join(' ');
  if (whole.length <= 9 || words.length === 1) return [whole];
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  const longest = (lines) => Math.max(...lines.map((line) => line.length));
  return splits.reduce((best, lines) => (longest(lines) < longest(best) ? lines : best));
}

/** The four tiles with the name under them, centred on 0,0. */
function drawLogo() {
  const gap = tiles * 0.08;
  const tile = (tiles - gap) / 2;
  const squares = (top) => ['food', 'style', 'perks', 'scan'].map((id, i) =>
    `<rect x="${-tiles / 2 + (i % 2) * (tile + gap)}" y="${top + (i > 1 ? tile + gap : 0)}" width="${tile}" height="${tile}" rx="${tile * 0.3}" fill="${tabs[id].main}"/>`).join('');

  // The font has no letters for other alphabets, such as Arabic or Chinese, so those names get the tiles alone.
  if (!/^[\p{Script=Latin}\p{Script=Cyrillic}\p{N}\p{P}\p{Z}\p{Sm}\p{Sc}]+$/u.test(appName.trim())) {
    console.log(`The icon's font can't write "${appName}", so the icon shows only the tiles.`);
    return { body: squares(-tiles / 2), radius: (tiles / 2) * Math.SQRT2 };
  }

  const lines = nameLines(appName);
  const widths = lines.map((line) => svg(textAt(line, 100, 100, 500)).getBBox());
  const fontSize = Math.min(lines.length > 1 ? 170 : 240, 84000 / Math.max(...widths.map((box) => box.width)));
  const capitals = fontSize * 0.71;
  const lineHeight = fontSize * 0.98;
  const space = 70;
  const height = tiles + space + capitals + lineHeight * (lines.length - 1);
  const top = -height / 2;
  const words = lines.map((line, i) => {
    const x = -((widths[i].x - 100 + widths[i].width / 2) * fontSize) / 100;
    return textAt(line, fontSize, x, top + tiles + space + capitals + lineHeight * i);
  }).join('');
  const halfWidth = Math.max(tiles, ...widths.map((box) => (box.width * fontSize) / 100)) / 2;
  return { body: squares(top) + words, radius: Math.hypot(halfWidth, height / 2) };
}

async function main() {
  await initWasm(fs.readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));
  const save = (file, body) => fs.writeFileSync(path.join(root, 'assets', file), svg(body).render().asPng());
  const background = `<rect width="${size}" height="${size}" fill="${brand.main}"/>`;

  if (fs.existsSync(ownIcon)) {
    const picture = (width) => `<image x="${(size - width) / 2}" y="${(size - width) / 2}" width="${width}" height="${width}" href="data:image/png;base64,${fs.readFileSync(ownIcon).toString('base64')}"/>`;
    save('icon.png', background + picture(size));
    save('icon-foreground.png', picture(androidVisible));
    console.log('Made the app icon from customise/images/app-icon.png.');
    return;
  }
  const { body, radius } = drawLogo();
  const centred = (scale) => `<g transform="translate(${size / 2} ${size / 2}) scale(${scale})">${body}</g>`;
  save('icon.png', background + centred(1));
  save('icon-foreground.png', centred(Math.min(0.75, androidRadius / radius)));
  console.log(`Made the app icon for "${appName}".`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
