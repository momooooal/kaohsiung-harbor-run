// Shidai Avenue, South 1st Street to Zhonghua 5th Road, looking from the road.
// July 2026 panoramas ZodHMdRSYIrj_Ov3DmqoUA, O4bgJMJebJWKxJLtVFyvqQ,
// xBtAhaMq5bRl2MuAVb28aw, x3UlKykd3icP0KrMqMwcpQ and 7_81Pj75Pk0UI26C5RuF8Q.
// Field, parking aisles, and park paths follow NLSC PHOTO2. Heights are approximate.
const openLot = [325, 535];
const hatchEnds = new Map([[195, 236], [333, 369]]);
export const shidaiDoubleLineStart = start => hatchEnds.get(start) ?? start;

// These OSM control nodes are in the carriageways. The July 2026 views
// from either end of South 2nd show mast bases at the pavement edges.
export const shidaiSouthTwoControl = ([x,z]) =>
  (x===2161.1 && z===1386.1) || (x===2131.2 && z===1397.3) || (x===2155.6 && z===1410.6);

// Pale grey and muted rose squares alternate across the western blocks.
// Align the joints to Shidai rather than to the east/north scene axes.
export function shidaiWestPavement(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    vec2 world = vUv * 5. - vec2(2445.35, 1300.42);
    vec2 tile = vec2(dot(world, vec2(-.9422,.335)), dot(world, vec2(-.335,-.9422))) / .45;
    vec2 edge = abs(fract(tile) - .5);
    float detail = 1. - smoothstep(.14, .52, max(fwidth(tile.x), fwidth(tile.y)));
    float grey = mix(.5, mod(floor(tile.x) + floor(tile.y), 2.), detail);
    float grain = dot(diffuseColor.rgb, vec3(.22,.71,.07));
    vec3 paving = mix(vec3(.54,.39,.35), vec3(.64,.60,.53), grey);
    diffuseColor.rgb = paving * (.65 + .75 * grain) * (1. - .13 * detail * smoothstep(.45,.49,max(edge.x,edge.y)));`);
}

export function shidaiWestGround(at, quad, strip, kerbTrees) {
  const band = (a, b, r0, r1, level, surface) =>
    quad(at(a, r0), at(a, r1), at(b, r0), at(b, r1), level, surface);
  const trace = (points, width, finish = 'line', height = .07) =>
    strip(points.map(([s, r]) => at(s, r)), width, finish, height);

  // South of the first block: an office car park with its entrance on the
  // side street. A narrower pedestrian approach runs between two stall rows.
  band(184, 298, -5.5, -36, .044, 'grass');
  band(182, 300, -16, -28.8, .052, 'road');
  band(178.8, 187.5, -18.1, -23.7, .054, 'road');
  band(247, 251, -7.1, -42, .055, 'slabs');
  for (const [a, b] of [[185, 245], [253.5, 296]]) {
    for (const [rear, aisle] of [[-12.3, -16.8], [-28.2, -23.6]]) {
      band(a, b, rear, aisle, .053, 'road');
      trace([[a, aisle], [b, aisle]], .09);
      for (let s = a; s <= b; s += 2.5) trace([[s, rear], [s, aisle]], .085);
    }
  }
  band(183.5, 299.5, -6.7, -8.3, .054, 'path');

  // South of South 2nd Street the next block is an open lawn, with a
  // separate small parking area entered from Zhonghua, behind the sidewalk.
  band(...openLot, -5.9, -36.4, .045, 'grass');
  band(324, 536, -6.55, -8.15, .054, 'path');
  const parking = [[457, -22, -22.4], [458.6, -18.2, -26.4],
    [462.5, -15.4, -29.5], [477, -14, -29.5], [537, -13.7, -29.1]];
  for (let i = 1; i < parking.length; i++) {
    const [a, left, right] = parking[i - 1], [b, nextLeft, nextRight] = parking[i];
    quad(at(a, left), at(a, right), at(b, nextLeft), at(b, nextRight), .055, 'road');
  }
  band(534, 540, -18.7, -23.9, .056, 'road');
  for (let s = 474; s < 534; s += 2.9) {
    trace([[s, -18.3], [s + 2.3, -14.8]], .086);
    trace([[s + 2.3, -24], [s, -28.4]], .086);
  }

  // The north park continues behind the narrow verge. Keep the public
  // path through the planted edge open opposite the intersection.
  band(179, 536, 39, 64, .039, 'grass');
  band(179, 536, 37.2, 39.2, .053, 'path');
  band(179, 536, 51.4, 53.3, .053, 'path');
  band(316, 319.1, 30.4, 65, .055, 'slabs');

  // Only cut out the existing tree positions. These are flush soil pits in
  // the tiled walk, with a square border, not a raised planter wall.
  for (const s of kerbTrees) {
    if (s < 184 || s > 532) continue;
    band(s-.76,s+.76,2.14,3.66,.075,'path');
    band(s-.66,s+.66,2.24,3.56,.078,'islandSoil');
  }

  // Painted median tapers on the west sides of the two side-street
  // crossings. End each diagonal at the converging painted edges.
  for (const [start, end] of hatchEnds) {
    const length = end - start;
    const lower = s => 15.13 - 2.05 * (end - s) / length;
    const upper = s => 15.13 + 2.05 * (end - s) / length;
    for (const edge of [lower, upper])
      trace([[start, edge(start)], [end, edge(end)]], .14, 'yellow', .064);
    trace([[start, lower(start)], [start, upper(start)]], .14, 'yellow', .064);
    for (let s = start + .7; s < end - 2; s += 2.95) {
      const next = s + (upper(s) - lower(s)) / (1 + 2.05 / length);
      trace([[s, lower(s)], [next, upper(next)]], .36, 'yellow', .064);
    }
  }
}

// Same footprint keys as the original mapped/infill shells. Their generic
// garage shutters and tall shop windows stand on the sites of two low
// pavilions, separated by the open forecourt seen behind the parking aisle.
export const shidaiPavilionKeys = ['2275,1406', '2221,1430', '2182,1436'];
const pavilions = [
  {corners:[[196,-42],[195,-52],[200,-51],[200,-68],[238,-70],[240,-35],
    [212,-34],[211,-51],[203,-51],[204,-43]], top:8.7, ink:0xd6d6ce},
  {corners:[[255,-47],[244,-47],[245,-58],[255,-57]], top:4.1, ink:0xcecfc7},
  {corners:[[294,-39],[294,-63],[266,-63],[266,-40]], top:7.45, ink:0x555b5a}
];

export function shidaiWestFrontage(at, {nearby, key, panel, beam, P, tree, slab}) {
  const visible = s => nearby.has(key(...at(s, 0)));
  if (![203, 276, 340, 425, 515].some(visible)) return;
  if (visible(310)) {
    // Low grey bollards follow the two rounded corners, not the centre of
    // the zebra crossing. The pedestrian track passes between adjacent posts.
    for (const [s,r] of [
      [296.8,3.52],[299.2,1.8],[300.95,.24],[301.7,-1.28],[302.2,-3.78],
      [325.3,4.05],[322.65,2.75],[321.1,1.1],[319.75,-1.22],[318.98,-3.8]
    ]) {
      const foot=at(s,r);
      beam(P(foot,.07),P(foot,.87),.15,0xaaa99e);
      beam(P(foot,.61),P(foot,.70),.155,0xab554c);
      beam(P(foot,.72),P(foot,.78),.156,0xe0ded2);
    }
    // Cross-avenue signal arms and the separate pedestrian signals further
    // down the side street. Dark lenses avoid displaying a crossing phase.
    for (const [s,r,south] of [[295.6,4.05,true],[326.6,4.1,true],
      [297.3,26.95,false],[324.35,26.9,false]]) {
      const foot=at(s,r), tip=at(s,r+(south?5.1:-5.1));
      beam(P(foot,.09),P(foot,5.75),.117,0x8d9792);
      beam(P(foot,5.42),P(tip,5.52),.082,0x87928d);
      const nearHead=at(s,r+(south?4.25:-4.25)), farHead=at(s,r+(south?5.35:-5.35));
      panel(nearHead,farHead,5.43,.39,.27,0x374644);
      panel(at(s-.17,r),at(s+.17,r),2.47,.62,.29,0x404b47);
    }
    for (const [s,r] of [[302.05,-5.88],[318.98,-6.25]]) {
      const foot=at(s,r);
      beam(P(foot,.07),P(foot,3.1),.085,0x8e9893);
      panel(at(s,r-.22),at(s,r+.22),2.63,.70,.26,0x414944);
    }
  }
  // Regular, separated concrete blocks mark the lawn side of a narrow
  // paved strip. Their gaps and both corners are visible from the road.
  for (let s = 327; s < 506; s += 1.58) {
    if (visible(s)) panel(at(s, -8.25), at(s + .98, -8.25), .18, .28, .29, 0xaaa99d);
  }
  // Distinct from the existing kerbside trees: a second row shades the
  // parking bays; the west block instead has scattered trees near the lot.
  for (const s of [190, 202, 218, 230, 240, 257, 268, 279, 291])
    tree(...at(s, -13), .76, .91);
  for (const s of [188,202,214,237,257,269,285,296])
    tree(...at(s, -32), .91, .97);
  for (const s of [462, 478, 501, 520]) tree(...at(s, -12.8), .66, .73);
  for (const [s, r] of [[341,-33],[354,-36],[368,-32],[397,-34],[431,-34]])
    tree(...at(s, r), .55, .65);
  for (const [a, b] of [[187, 244], [253, 294], [327, 393], [399, 473], [480, 523]]) {
    for (let s = a; s < b; s += 10) {
      const end = Math.min(s + 10, b);
      if (visible(s)) panel(at(s, 34.4), at(end, 34.4), .41, .65, 1.5, 0x647c43);
    }
  }
  for (const [a,b] of [[187,242],[257,295]])
    panel(at(a,-31),at(b,-31),.44,.72,1.16,0x657b46);
  // A low guarded entry from the side street at South 1st and the gate
  // on Zhonghua belong to the two car parks, away from the pedestrian route.
  for (const [s, r, color] of [[181.4,-18.9,0xd7c553],[181.4,-23.1,0xd7c553],
    [184.8,-18.9,0xd7c553],[184.8,-23.1,0xd7c553],
    [533.4,-18.9,0x58616a],[533.4,-23.4,0x58616a]]) {
    const p = at(s, r);
    beam(P(p, .06), P(p, .85), .075, color);
    beam(P(p, .61), P(p, .71), .079, 0xf2e5a4);
  }
  for (const {corners, top, ink} of pavilions) {
    const ring = corners.map(([s,r]) => at(s,r));
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      // The lower frontage is shaded glazing under a projecting upper
      // volume. Neither facade opens directly into the public sidewalk.
      panel(a, b, 1.64, 3.25, .15, 0x526260);
      panel(a, b, (3.23 + top) / 2, top - 3.23, .52, ink);
      panel(a, b, 3.22, .18, .72, 0xc2c4ba);
      const bays = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1]) / 3.3);
      for (let j = 0; j < bays; j++) {
        const t = j / bays, p = [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
        beam(P(p,.05), P(p,3.22), .09, 0xa8aba3);
      }
    }
    slab([...ring,ring[0]],top,ink);
  }
}
