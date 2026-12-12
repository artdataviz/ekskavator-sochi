// Renders flat 16:9 frames for /zavod-rippa/ from the cube tiles of the tour.
// The tour lives in its own repo (artdataviz/ekskavator-sochi-tour); pass its folder:
//   node scripts/render-frames.mjs ../tour/ekskavator-sochi-tour [scene ...]
// Look at every frame after a change: its alt text in src/content/pages/zavod-rippa.md says what it must show.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const [tour, ...only] = process.argv.slice(2);
if (!tour) throw new Error('Usage: node scripts/render-frames.mjs <tour folder> [scene ...]');

const out = 'src/assets/pages';
const [W, H, FACE] = [1600, 900, 2048];

// Where each frame looks, in krpano terms: yaw to the right, pitch down, horizontal field of view.
const views = {
  showroom5: { yaw: 0, pitch: 6 },
  showroom6: { yaw: -65.94, pitch: -2.76 },
  sales: { yaw: 0, pitch: 6 },
  shipping: { yaw: 0, pitch: 6 },
  history: { yaw: 0, pitch: 6 },
  mini4: { yaw: 0, pitch: 6 },
  mini_store: { yaw: 0, pitch: 6 },
  assembly: { yaw: 0, pitch: 6 },
  forging: { yaw: 0, pitch: 6 },
  welding: { yaw: 0, pitch: 6 },
  painting: { yaw: 0, pitch: 6 },
  large_base: { yaw: 0, pitch: 6 },
};

const xml = readFileSync(join(tour, 'tour.xml'), 'utf8');
const scenes = Object.fromEntries(
  [...xml.matchAll(/<scene name="(\w+)"[^>]*pano_id="(\w+)"[\s\S]*?<view hlookat="([-\d.]+)" vlookat="([-\d.]+)"[\s\S]*?multires="([\d,]+)"/g)].map(
    ([, name, pano, yaw, pitch, levels]) => [name, { pano, yaw: Number(yaw), pitch: Number(pitch), levels: levels.split(',').map(Number) }],
  ),
);

/** One cube face of the largest level, scaled to FACE px, as raw RGB. */
async function face(pano, levels, side) {
  const [tile, ...sizes] = levels;
  const level = sizes.length;
  const size = sizes.at(-1);
  const n = Math.ceil(size / tile);
  const tiles = [];
  for (let v = 1; v <= n; v++) {
    for (let h = 1; h <= n; h++) {
      tiles.push({ input: join(tour, 'panos', pano, `mres_${side}`, `l${level}`, String(v), `l${level}_${side}_${v}_${h}.jpg`), left: (h - 1) * tile, top: (v - 1) * tile });
    }
  }
  const full = await sharp({ create: { width: size, height: size, channels: 3, background: '#000' } }).composite(tiles).png({ compressionLevel: 0 }).toBuffer();
  return sharp(full).resize(FACE, FACE).removeAlpha().raw().toBuffer();
}

async function render(name) {
  const scene = scenes[name];
  if (!scene) throw new Error(`No scene ${name} in tour.xml`);
  const { yaw, pitch, fov } = { yaw: scene.yaw, pitch: scene.pitch, fov: 100, ...views[name] };
  const faces = Object.fromEntries(await Promise.all([...'lfrbud'].map(async (side) => [side, await face(scene.pano, scene.levels, side)])));
  const img = Buffer.alloc(W * H * 3);
  const focal = W / 2 / Math.tan((fov * Math.PI) / 360);
  const [cy, sy, cp, sp] = [Math.cos((yaw * Math.PI) / 180), Math.sin((yaw * Math.PI) / 180), Math.cos((pitch * Math.PI) / 180), Math.sin((pitch * Math.PI) / 180)];
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      // Camera space: x right, y down, z forward. Pitch turns about x, yaw about y.
      const [u, v] = [(px + 0.5 - W / 2) / focal, (py + 0.5 - H / 2) / focal];
      const y = v * cp + sp;
      const zc = cp - v * sp;
      const x = u * cy + zc * sy;
      const z = zc * cy - u * sy;
      const [ax, ay, az] = [Math.abs(x), Math.abs(y), Math.abs(z)];
      let side, s, t;
      if (az >= ax && az >= ay) [side, s, t] = z > 0 ? ['f', x / az, y / az] : ['b', -x / az, y / az];
      else if (ax >= ay) [side, s, t] = x > 0 ? ['r', -z / ax, y / ax] : ['l', z / ax, y / ax];
      else [side, s, t] = y < 0 ? ['u', x / ay, z / ay] : ['d', x / ay, -z / ay];
      // Bilinear sample.
      const fx = Math.min(Math.max(((s + 1) / 2) * FACE - 0.5, 0), FACE - 1);
      const fy = Math.min(Math.max(((t + 1) / 2) * FACE - 0.5, 0), FACE - 1);
      const [x0, y0] = [Math.floor(fx), Math.floor(fy)];
      const [x1, y1] = [Math.min(x0 + 1, FACE - 1), Math.min(y0 + 1, FACE - 1)];
      const [wx, wy] = [fx - x0, fy - y0];
      const src = faces[side];
      const o = (py * W + px) * 3;
      for (let c = 0; c < 3; c++) {
        const top = src[(y0 * FACE + x0) * 3 + c] * (1 - wx) + src[(y0 * FACE + x1) * 3 + c] * wx;
        const bottom = src[(y1 * FACE + x0) * 3 + c] * (1 - wx) + src[(y1 * FACE + x1) * 3 + c] * wx;
        img[o + c] = top * (1 - wy) + bottom * wy;
      }
    }
  }
  const file = join(out, `zavod-${name.replace('_', '-')}.jpg`);
  await sharp(img, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`${file}: yaw ${yaw}, pitch ${pitch}, fov ${fov}`);
}

for (const name of only.length ? only : Object.keys(views)) await render(name);
