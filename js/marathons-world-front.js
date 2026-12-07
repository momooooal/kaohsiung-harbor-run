import {marathonShopFront} from '../data/marathons-world-front.js';

// Roof edges and business pins include part of the adjacent garage. The
// outside edges of the shop sign were located from two January 2026 road
// views; height, recess and glazing proportions are visual approximations.
const [lat, lon] = marathonShopFront.entrance;
const centre = [(lon - 120.29) * 102820, (22.61 - lat) * 110750];
const length = 11.2;
const angle = Math.atan2(2.35, 10.97);
const tx = Math.sin(angle), tz = Math.cos(angle);
function at(along, inset = 0) {
  return [centre[0] + along * tx + inset * tz, centre[1] + along * tz - inset * tx];
}

// Keep the existing southern neighbour. Its old inferred north wall cut
// straight across the two shop windows and the covered pavement.
export function remainingGarage(ring) {
  const [south, north, backNorth, backSouth] = ring;
  if (south[0] !== 1395 || south[1] !== -5063 || north[0] !== 1392 || north[1] !== -5076) return ring;
  const front = at(length / 2);
  const t = (front[1] - south[1]) / (north[1] - south[1]);
  return [south, front, backSouth.map((value, i) => value + (backNorth[i] - value) * t), backSouth];
}

function makeFascia() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#203635';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#202b35';
  ctx.fillRect(0, 0, 390, canvas.height);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8f7eb';
  ctx.font = 'bold 45px Arial, sans-serif';
  ctx.fillText('GARMIN', 194, 65);
  ctx.font = 'bold 52px "Microsoft JhengHei", sans-serif';
  ctx.fillText('馬拉松世界', 574, 65);
  ctx.font = 'italic 29px Arial, sans-serif';
  ctx.fillText("Marathon’s World", 861, 67);
  return canvas;
}

export function marathonStorefront({nearby, key, group, panel, slab, tree}) {
  if (!nearby.has(key(...centre))) return;
  const half = length / 2;
  const face = (a, b, inset, y, h, depth, colour) => panel(at(a, inset), at(b, inset), y, h, depth, colour);
  const outline = (from, to, near, far) => [at(from, near), at(to, near), at(to, far), at(from, far), at(from, near)];
  const recess = 2.8;
  // Paved approach outside the arcade. Two planted pits sit near its curb,
  // leaving a continuous strip between them and the shop columns.
  const garageEnd = half + 8.15;
  slab(outline(-half, garageEnd, -6.25, 0), .065, 0xb7b3a6);
  for (let u = -half + .8; u < garageEnd; u += .92) {
    panel(at(u, -6.23), at(u, -.05), .068, .009, .018, 0x96968e);
  }
  for (let v = -5.7; v < 0; v += .86) face(-half, garageEnd, v, .068, .009, .018, 0x96968e);
  for (const u of [-half + .95, half + 1.25]) {
    slab(outline(u - .87, u + .87, -6.06, -4.5), .081, 0x798358);
    tree(...at(u, -5.28), .86, .88, .08);
  }
  slab(outline(-half, half, -.1, recess), .09, 0xa06c4c);
  slab(outline(-half, half, 0, 15.5), 5.65, 0x85817a);
  slab(outline(-half, half, 0, recess), 3.12, 0xaba59a);
  for (const end of [-half, half]) {
    panel(at(end, recess), at(end, 15.5), 2.82, 5.64, .16, 0xa8a297);
    panel(at(end, 0), at(end, recess), 4.38, 2.53, .16, 0xaaa59a);
  }
  face(-half, half, 15.5, 2.82, 5.64, .14, 0xb5b1a8);
  face(-half, half, .10, 4.37, 2.58, .22, 0xa09687);
  // Two recessed glazed bays and the dark piers outside them leave the
  // covered pavement open. Water is inside; there is no outdoor dispenser.
  face(-half, half, recess, 1.56, 2.96, .12, 0x405853);
  for (const section of [-half, -half / 2, 0, half / 2, half]) {
    face(section - .055, section + .055, recess - .09, 1.57, 2.96, .10, 0xb3b2a9);
  }
  face(-half, half, recess - .09, 2.47, .10, .10, 0x9faaa6);
  for (const s of [-half + .1, 0, half - .1]) {
    face(s - .15, s + .15, .22, 1.58, 3.05, .42, 0x414641);
  }
  // The broad shutter immediately south belongs to the neighbouring garage.
  // Its dark green lintel and grey jamb separate it from the glass shop.
  face(half + .04, garageEnd, -.15, 1.65, 3.25, .16, 0x9b9b91);
  face(half + .55, garageEnd - .72, -.27, 1.62, 3.10, .12, 0x81837e);
  for (let y = .28; y < 3.1; y += .145) {
    face(half + .56, garageEnd - .73, -.345, y, .018, .022, 0x696e69);
  }
  face(half + .04, garageEnd, -.18, 4.02, 1.52, .23, 0x32493c);
  // Original drawn display, with runners on the upper sign and text on the
  // separate fascia. No panorama pixels or commercial artwork are embedded.
  const upper = document.createElement('canvas');
  upper.width = 512;
  upper.height = 96;
  const ctx = upper.getContext('2d');
  ctx.fillStyle = '#65554a';
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = '#a69986';
  ctx.fillRect(0, 71, 512, 25);
  for (const [i, colour] of ['#cb997c','#dbb351','#9e6969','#9da08b','#c5ab87'].entries()) {
    ctx.save();
    ctx.translate(48 + 99 * i, 6 + 2 * (i % 2));
    ctx.lineCap = 'round';
    ctx.fillStyle = '#ceb496';
    ctx.beginPath(); ctx.arc(12, 12, 7, 0, 2 * Math.PI); ctx.fill();
    const stroke = (pts, ink, width) => {
      ctx.strokeStyle = ink; ctx.lineWidth = width; ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const pt of pts.slice(1)) ctx.lineTo(...pt);
      ctx.stroke();
    };
    stroke([[9,22],[-2,44]], colour, 14);
    stroke([[6,25],[18,35],[30,26]], '#d5bba2', 6);
    stroke([[1,24],[-12,26],[-20,39]], '#d5bba2', 6);
    stroke([[-2,45],[15,53],[27,74]], '#433e3b', 8);
    stroke([[-2,44],[-18,62],[-34,59]], '#514540', 7);
    ctx.restore();
  }
  function facadePlane(canvas, y, h, inset, title) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    const material = new THREE.MeshLambertMaterial({map:texture});
    material.addEventListener('dispose', () => texture.dispose());
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(length, h), material);
    const p = at(0, inset);
    mesh.name = title;
    mesh.rotation.y = Math.atan2(-tz, tx);
    mesh.position.set(p[0], y, p[1]);
    group(...centre).add(mesh);
  }
  facadePlane(makeFascia(), 3.30, .90, -.08, '馬拉松世界高雄店・博愛一路西向招牌');
  facadePlane(upper, 4.65, 1.64, -.08, '馬拉松世界高雄店・跑者圖案');

  const display = document.createElement('canvas');
  display.width = 512;
  display.height = 128;
  const glass = display.getContext('2d');
  glass.fillStyle = '#384240';
  glass.fillRect(0, 0, 512, 128);
  for (const x of [12, 110, 340, 424]) {
    glass.fillStyle = '#66675c';
    glass.fillRect(x, 16, 73, 96);
    for (const y of [39, 63, 87]) {
      glass.fillStyle = '#a19e89';
      glass.fillRect(x, y, 72, 3);
      for (let i = 0; i < 4; i++) {
        glass.fillStyle = ['#687674','#a59879','#7d655b','#879181'][i];
        glass.fillRect(x + i * 17 + 3, y - 10 + i, 11, 9 - i);
      }
    }
  }
  glass.fillStyle = '#72817b';
  glass.fillRect(225, 23, 58, 99);
  glass.fillStyle = '#3f4c49';
  glass.fillRect(229, 27, 49, 91);
  glass.fillStyle = 'rgba(171,198,183,.13)';
  for (const x of [0, 160, 325]) {
    glass.beginPath(); glass.moveTo(x, 12); glass.lineTo(x + 64, 12);
    glass.lineTo(x + 8, 114); glass.lineTo(x - 56, 114); glass.fill();
  }
  facadePlane(display, 1.50, 2.70, recess - .07, '馬拉松世界高雄店・騎樓內的玻璃店面');
}
