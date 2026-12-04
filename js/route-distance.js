// Great-circle length in metres, using the same mean Earth radius as Leaflet.
export function routeMetres(legs) {
  const rad = Math.PI / 180;
  let total = 0;
  for (const {coordinates} of legs) {
    for (let i=1; i<coordinates.length; i++) {
      const [lat,lon] = coordinates[i-1], [nextLat,nextLon] = coordinates[i];
      const a = Math.sin((nextLat-lat)*rad/2)**2 +
        Math.cos(lat*rad)*Math.cos(nextLat*rad)*Math.sin((nextLon-lon)*rad/2)**2;
      total += 12742000*Math.asin(Math.min(1,Math.sqrt(a)));
    }
  }
  return total;
}
