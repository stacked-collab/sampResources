const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const { seasons } = require("./build-season-banners.cjs");
const root = path.resolve(__dirname, "..");
async function main() {
  const originals = JSON.parse(
    await fs.readFile(path.join(root, "assets/seasons/originals.json"), "utf8"),
  );
  for (const [name, expected] of Object.entries(originals)) {
    const actual = crypto
      .createHash("sha256")
      .update(await fs.readFile(path.join(root, name)))
      .digest("hex");
    assert.equal(actual, expected, `Original was modified: ${name}`);
  }
  for (const [season, { color }] of Object.entries(seasons)) {
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    for (const theme of ["dark", "light"]) {
      const name = `banner-${theme}-${season}.png`;
      const image = sharp(path.join(root, name)),
        meta = await image.metadata();
      assert.equal(meta.width, 2508);
      assert.equal(meta.height, 627);
      assert.equal(meta.format, "png");
      // Verify the original W region, not just a similarly colored decoration.
      const { data, info } = await image
        .extract({ left: 900, top: 265, width: 210, height: 125 })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      let matches = 0;
      for (let i = 0; i < data.length; i += info.channels) {
        if (rgb.every((c, j) => data[i + j] === c)) matches++;
      }
      assert(matches > 100, `${name}: incorrect W color`);
      const small = await sharp(path.join(root, name))
        .resize(264, 66)
        .png()
        .toBuffer();
      assert(small.length > 1000, `${name}: invalid card thumbnail`);
    }
    const logo = sharp(path.join(root, `logo-minimalism-${season}.png`));
    const meta = await logo.metadata();
    assert.equal(meta.width, 1254);
    assert.equal(meta.height, 1254);
    console.log(
      `${season}: native PNG sizes, W color, 264x66 thumbnail and square logo OK`,
    );
  }
  console.log("All original banners and the original logo are unchanged.");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
