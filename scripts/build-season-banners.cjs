/* Render original open.mp banners with the approved WGTA seasonal artwork.
 * No generated text or upscaled 320px logo: recolor the original full-size W.
 */
const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");
const root = path.resolve(__dirname, "..");
const W = 2508,
  H = 627;
const seasons = {
  halloween: {
    label: "Halloween",
    color: "#ffad60",
    art: "halloween-lowpoly-v4.png",
    glow: "#a85020",
  },
  navidad: {
    label: "Navidad",
    color: "#e45e70",
    art: "navidad-tree-v3.png",
    glow: "#9c4a45",
  },
  pascuas: {
    label: "Pascuas",
    color: "#91dfbc",
    art: "pascuas-eggs-v3.png",
    glow: "#4c926b",
  },
};
const image = (bytes, x, y, width, height) =>
  `<image x="${x}" y="${y}" width="${width}" height="${height}" href="data:image/png;base64,${bytes.toString("base64")}"/>`;
const svgImage = (source, x, y, width, height) =>
  `<image x="${x}" y="${y}" width="${width}" height="${height}" href="data:image/svg+xml;base64,${Buffer.from(source).toString("base64")}"/>`;
const filters = `<filter id="neutral" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix values="0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 1 0"/></filter><filter id="red-letter" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 4 -4 0 0 0"/></filter>`;
function recolor(bytes, width, height, color, detail = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${filters}<g id="original">${image(bytes, 0, 0, width, height)}</g><mask id="w" x="0" y="0" width="${width}" height="${height}" maskUnits="userSpaceOnUse"><use href="#original" filter="url(#red-letter)"/></mask><radialGradient id="glow"><stop stop-color="${color}" stop-opacity=".24"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><filter id="shadow"><feGaussianBlur stdDeviation="13"/></filter></defs><use href="#original" filter="url(#neutral)"/><rect width="${width}" height="${height}" fill="${color}" mask="url(#w)"/>${detail}</svg>`;
}
async function raster(svg, width, height) {
  // Raster filters and vector decoration at 2x, then Lanczos downsample once.
  const master = await sharp(Buffer.from(svg), { density: 144 })
    .png()
    .toBuffer();
  return sharp(master)
    .resize(width, height, { kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9 })
    .toBuffer();
}
function christmasLights() {
  let out =
    '<path d="M-20 2Q155 90 330 2Q505 90 680 2Q855 90 1030 2Q1205 90 1380 2Q1555 90 1730 2Q1905 90 2080 2Q2290 100 2530 2" fill="none" stroke="#34453b" stroke-width="5"/>';
  const colors = ["#f0b867", "#c94b57", "#78b58e", "#ece2ac"];
  for (let i = 0; i < 18; i++) {
    const x = 65 + i * 140,
      local = (x % 350) / 350,
      y = 2 + 176 * local * (1 - local);
    out += `<path d="M${x} ${y}v14" stroke="#33463b" stroke-width="5"/><rect x="${x - 7}" y="${y + 11}" width="14" height="12" rx="2" fill="#405044"/><ellipse cx="${x}" cy="${y + 34}" rx="10" ry="17" fill="${colors[i % 4]}"/><path d="M${x - 3} ${y + 25}v10" stroke="#fff5db" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`;
  }
  return out;
}
async function main() {
  const shapes = JSON.parse(
    await fs.readFile(
      path.join(root, "assets/seasons/decorations.json"),
      "utf8",
    ),
  );
  const preview = [];
  for (const [season, design] of Object.entries(seasons)) {
    const art = await fs.readFile(
      path.join(root, "assets/seasons", design.art),
    );
    for (const theme of ["dark", "light"]) {
      const original = await fs.readFile(
        path.join(root, `banner-${theme}.png`),
      );
      let detail = `<ellipse cx="2190" cy="410" rx="450" ry="350" fill="url(#glow)"/>`;
      if (season === "halloween") {
        const web =
          theme === "light"
            ? shapes.web
                .replaceAll("#d7cee2", "#6d606c")
                .replaceAll("#bcb0cd", "#716372")
            : shapes.web;
        detail += `<g opacity="${theme === "dark" ? ".58" : ".76"}">${svgImage(web, 0, 0, 440, 342)}</g>`;
        detail += svgImage(shapes.bat, 1578, 166, 212, 172);
        for (const [x, y, w, r] of [
          [450, 110, 125, -15],
          [590, 210, 90, 22],
          [1850, 85, 105, -10],
          [2330, 90, 80, 18],
        ]) {
          detail += `<g transform="rotate(${r} ${x + w / 2} ${y + w / 2})">${svgImage(shapes.bat, x, y, w, w * 0.778)}</g>`;
        }
        detail += `<ellipse cx="2180" cy="576" rx="270" ry="20" fill="#08080a" opacity=".32" filter="url(#shadow)"/>`;
        detail += image(art, 1790, 105, 700, 467);
      } else if (season === "navidad") {
        detail += christmasLights();
        detail += svgImage(shapes.hat, 1377, 91, 289, 235);
        detail += `<ellipse cx="2200" cy="581" rx="220" ry="17" fill="#08080a" opacity=".24" filter="url(#shadow)"/>`;
        detail += image(art, 1915, 65, 555, 555);
        for (let i = 0; i < 32; i++) {
          const x = (i * 431 + 97) % W,
            y = (i * 173 + 81) % H;
          if (x > 780 && x < 1770 && y > 90 && y < 470) continue;
          detail += `<circle cx="${x}" cy="${y}" r="${3 + (i % 4)}" fill="${theme === "dark" ? "#f1f6f7" : "#72919d"}" opacity="${theme === "dark" ? ".65" : ".42"}"/>`;
        }
      } else {
        detail += svgImage(shapes.ears, 1381, 83, 204, 204);
        for (const [x, y, c] of [
          [75, 0, "#8abb9e"],
          [195, -70, "#ad96c8"],
          [330, -25, "#d9b363"],
        ]) {
          detail += svgImage(
            shapes.egg.replaceAll("var(--egg-base)", c),
            x,
            y,
            75,
            200,
          );
        }
        detail += `<ellipse cx="2160" cy="578" rx="270" ry="18" fill="#08080a" opacity=".25" filter="url(#shadow)"/>`;
        detail += image(art, 1780, 119, 710, 473);
      }
      const output = `banner-${theme}-${season}.png`;
      const png = await raster(
        recolor(original, W, H, design.color, detail),
        W,
        H,
      );
      await fs.writeFile(path.join(root, output), png);
      preview.push({ season, theme, label: design.label, bytes: png });
      console.log(`${output}: ${W}x${H}, ${png.length} bytes`);
    }
    const logo = await fs.readFile(path.join(root, "logo-minimalism.png"));
    const meta = await sharp(logo).metadata();
    await fs.writeFile(
      path.join(root, `logo-minimalism-${season}.png`),
      await raster(
        recolor(logo, meta.width, meta.height, design.color),
        meta.width,
        meta.height,
      ),
    );
  }
  await fs.mkdir(path.join(root, "previews"), { recursive: true });
  const cards = [];
  for (let i = 0; i < preview.length; i++) {
    const item = preview[i],
      x = 24 + (i % 2) * 628,
      y = 76 + Math.floor(i / 2) * 220;
    cards.push(
      `<text x="${x}" y="${y}" font-family="sans-serif" font-size="17" font-weight="700" fill="#ddd">${item.label} · ${item.theme === "dark" ? "Oscuro" : "Claro"}</text>${image(item.bytes, x, y + 18, 604, 151)}`,
    );
  }
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="740"><rect width="1280" height="740" fill="#111315"/><text x="24" y="34" font-family="sans-serif" font-size="23" font-weight="700" fill="#fff">Banners de temporada · WGTA / open.mp</text>${cards.join("")}</svg>`;
  await fs.writeFile(
    path.join(root, "previews/seasonal-banners.png"),
    await sharp(Buffer.from(sheet)).png().toBuffer(),
  );
}
module.exports = { seasons };
if (require.main === module)
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
