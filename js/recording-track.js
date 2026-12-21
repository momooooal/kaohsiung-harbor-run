// The map and 3D use the same public track. Horizontal distance uses the
// Leaflet Earth radius. Neither elapsed time nor elevation affects chainage.
export function measureTrack(lines) {
  const rad = Math.PI / 180;
  let distanceM = 0;
  const segments = lines.map(line => line.map(([lat, lon], i) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw Error('Invalid track point');
    if (i) {
      const [a, b] = line[i - 1];
      const h = Math.sin((lat - a) * rad / 2) ** 2
        + Math.cos(lat * rad) * Math.cos(a * rad) * Math.sin((lon - b) * rad / 2) ** 2;
      distanceM += 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
    }
    return [lat, lon, distanceM];
  }));
  const points = segments.flat();
  if (points.length < 2) throw Error('Empty GPX');
  return { distanceM, segments, points };
}

export function readTrack(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.documentElement.localName !== 'gpx') throw Error('Invalid GPX');
  return measureTrack(Array.from(doc.querySelectorAll('trkseg'), segment =>
    Array.from(segment.querySelectorAll('trkpt'), p =>
      [parseFloat(p.getAttribute('lat')), parseFloat(p.getAttribute('lon'))])));
}
