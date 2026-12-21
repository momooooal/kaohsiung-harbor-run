// Download pages are deliberately separate from the geographic map and cards.
export const recordings = [
  {
    id: 'harbor-108', path: '/gpx', title: '「公民參與討論」最推薦的跑步路線',
    file: 'kaohsiung-harbor-run-20261212.gpx', background: 'harbor-map.json',
    date: '2026.12.12', type: '單向', start: '獅甲站一帶', end: '哈瑪星站一帶',
    journey: '獅甲站一帶 → 哈瑪星站一帶',
  },
  {
    id: 'heart-5', path: '/gpx/heart-5', title: '愛河之心願景橋線',
    file: 'kaohsiung-heart-vision-bridge-20261220.gpx', background: 'heart-map.json',
    date: '2026.12.20', type: '往返', start: '凹子底站北側', end: '凹子底站附近',
    journey: '凹子底 → 願景橋周邊 → 凹子底',
    note: '起點和終點都在凹子底站一帶，兩點相距約 61 公尺。周邊地點不一定在實跑軌跡上。',
    nearby: ['aozihdi', 'marathons-world-kaohsiung', 'heart', 'panhua-restroom', 'hakka', 'vision'],
  },
];

export const recordingFor = id => recordings.find(item => item.id === id);

export function gpxPage(track = recordings[0]) {
  const route = '#/run/' + track.id;
  return `<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>
<symbol id="i-download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/></symbol>
<symbol id="i-watch" viewBox="0 0 24 24"><rect x="5.5" y="5" width="13" height="14" rx="4"/><path d="m8 5 1-4h6l1 4m-8 14 1 4h6l1-4m-4-11v5l3 2"/></symbol>
<symbol id="i-fit" viewBox="0 0 24 24"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/></symbol>
</defs></svg>
<div class="gpx-page wrap">
 <nav class="breadcrumbs" aria-label="所在位置"><a href="#/">首頁</a><span>/</span><a href="#/map">友善地圖</a><span>/</span><a href="${route}">${track.title}</a><span>/</span><span aria-current="page">GPX 路線</span></nav>
 <section class="gpx-hero" aria-labelledby="page-title">
  <div>
   <div class="eyebrow">團隊實跑路線</div>
   <h1 id="page-title">把路線帶進手錶</h1>
   <p class="gpx-subtitle">${track.title}</p>
   <p class="gpx-intro">先看看沿途怎麼跑，再下載 GPX，匯入支援的運動 App 或手錶。</p>
   <div class="gpx-stats">
    <div><strong><b id="distance-km">—</b><span> 公里</span></strong><small>實跑軌跡距離</small></div>
    <div><strong class="gpx-date">${track.date}</strong><small>實跑日期</small></div>
    <div><strong class="gpx-date">${track.type}</strong><small>${track.journey}</small></div>
   </div>
  </div>
  <aside class="gpx-download-card" aria-label="下載實跑路線">
   <div class="gpx-card-title"><svg class="gpx-icon"><use href="#i-watch"/></svg><h2>出發前，先存好路線</h2></div>
   <p>下載本次實跑的完整軌跡。</p>
   <a href="assets/gpx/${track.file}" download class="btn gpx-primary" id="download-gpx"><svg class="gpx-icon"><use href="#i-download"/></svg>下載 GPX</a>
   <div class="gpx-download-meta"><span>GPX 格式</span><span id="gpx-size">—</span></div>
   <button class="gpx-text-button" id="open-help" type="button">怎麼放進手錶？</button>
  </aside>
 </section>
 <section class="gpx-map-section" aria-labelledby="map-title">
  <div class="gpx-section-heading"><div><h2 id="map-title">實跑路線</h2><p>拖曳或縮放地圖，也可以沿著里程查看。${track.note || ''}</p></div><a class="gpx-return" href="${route}">查看路線介紹</a></div>
  <div class="gpx-workspace">
   <div class="gpx-map-card">
    <div class="gpx-map-tools"><label class="gpx-check"><input id="toggle-stops" type="checkbox" checked>顯示周邊地點</label><button class="btn gpx-small" type="button" id="fit-route"><svg class="gpx-icon"><use href="#i-fit"/></svg>看整條路線</button></div>
    <div class="gpx-map-shell"><div id="gpx-map" aria-busy="true" class="gpx-map" role="region" aria-label="實跑路線互動地圖"></div><span class="gpx-map-label">團隊實跑軌跡</span><span class="gpx-north" aria-hidden="true">▲<br>北</span></div>
    <div class="gpx-map-legend"><span><i></i>實跑軌跡</span><span>起點、終點與沿途位置</span></div>
    <div class="gpx-track-control"><div class="gpx-track-readout"><label for="route-progress">沿里程查看</label><output id="progress-value" for="route-progress">載入中…</output></div><input type="range" id="route-progress" min="0" max="0" step="any" value="0" aria-label="選擇實跑軌跡里程"><div class="gpx-range-ends"><button type="button" id="go-start">起點・${track.start}</button><button type="button" id="go-end">終點・${track.end}</button></div></div>
   </div>
   <aside class="gpx-stops-card" aria-labelledby="stops-title"><div class="gpx-stops-title"><h3 id="stops-title">路線周邊</h3><p>點選地點，在地圖上查看。</p></div><div class="gpx-stop-list" id="stop-list"></div><div class="gpx-stops-footer"><a href="${route}/resources">查看沿途廁所與補水</a></div></aside>
  </div>
 </section>
 <section class="gpx-resource-callout"><div><h2>補水、廁所與交通，一起查好</h2><p>回到路線頁，查看沿途資源、開放時間與使用方式。</p></div><a class="btn dark" href="${route}/resources">查看沿途資源</a></section>
 <p class="gpx-caption">距離依本次實跑紀錄計算。GPX 提供路線軌跡，沿途服務資訊請查看友善地圖。</p>
</div>
<dialog class="gpx-dialog" id="help-dialog" aria-labelledby="help-title"><div class="gpx-dialog-head"><h2 id="help-title">怎麼把路線放進手錶？</h2><button class="gpx-close" id="close-help" type="button" aria-label="關閉說明">×</button></div><div class="gpx-dialog-body"><ol class="gpx-steps"><li><div><strong>下載 GPX</strong><p>把路線檔存到手機或電腦。</p></div></li><li><div><strong>匯入運動 App</strong><p>使用支援 GPX 的 App 開啟，或在 App 的路線功能中匯入檔案。</p></div></li><li><div><strong>同步到手錶</strong><p>儲存路線並同步至相容手錶。出發前，先確認裝置能開啟路線。</p></div></li></ol><p class="gpx-help-note">路線顯示、轉彎提示與離線導航功能，依 App 和裝置支援而異。</p></div></dialog>
`;
}

// Draw the exact download, maintaining segment boundaries and track order.
function readTrack(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.documentElement.localName !== 'gpx') throw new Error('Invalid GPX');
  let distanceM = 0;
  const segments = Array.from(doc.querySelectorAll('trkseg'), (seg) => {
    let previous;
    return Array.from(seg.querySelectorAll('trkpt'), (pt) => {
      const coord = L.latLng(Number(pt.getAttribute('lat')), Number(pt.getAttribute('lon')));
      if (previous) distanceM += previous.distanceTo(coord);
      previous = coord;
      return [coord.lat, coord.lng, distanceM];
    });
  });
  const points = segments.flat();
  if (points.length < 2) throw new Error('Empty GPX');
  return { distanceM, segments, points };
}

export function mountGpx(catalog, track = recordings[0]) {
  const abort = new AbortController();
  const { signal } = abort;
  const byId = (id) => document.getElementById(id);
  const container = byId('gpx-map');
  let map;
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const help = byId('help-dialog');
  byId('open-help').onclick = () => help.showModal();
  byId('close-help').onclick = () => help.close();
  help.addEventListener('click', (e) => {
    if (e.target !== help) return;
    const r = help.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) help.close();
  });

  async function read(url, format) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error('GPX data unavailable');
    return response[format]();
  }
  async function load() {
    const [xml, D] = await Promise.all([
      read(byId('download-gpx').href, 'text'),
      read('assets/gpx/' + track.background, 'json'),
    ]);
    if (signal.aborted) return;
    const { points, segments, distanceM } = readTrack(xml);
    byId('distance-km').textContent = (distanceM / 1000).toFixed(2);
    byId('gpx-size').textContent = Math.ceil(new Blob([xml]).size / 1024) + ' KB';
    const bounds = L.latLngBounds(points.map(([lat, lng]) => [lat, lng]));
    map = L.map('gpx-map', {
      zoomControl: false,
      scrollWheelZoom: false,
      preferCanvas: true,
      minZoom: 12,
      maxZoom: 20,
      zoomSnap: 0.25,
    });
    map.setMaxBounds(
      L.latLngBounds([
        [D.bounds.south - 0.005, D.bounds.west - 0.005],
        [D.bounds.north + 0.005, D.bounds.east + 0.005],
      ]).pad(0.5),
    );
    const fit = () => map.fitBounds(bounds.pad(0.1), { padding: [30, 34], animate: false });
    fit();
    const renderer = L.canvas({ padding: 0.5 }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ imperial: false, metric: true, position: 'bottomleft', maxWidth: 100 }).addTo(map);
    map.attributionControl.setPrefix(
      '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>',
    );
    map.attributionControl.addAttribution(
      '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>',
    );
    const kinds = { park: -1, water: 0, waterway: 1, coastline: 2, road: 3 };
    L.geoJSON(
      {
        type: 'FeatureCollection',
        features: D.basemap.features
          .slice()
          .sort((a, b) => (kinds[a.properties.kind] ?? 3) - (kinds[b.properties.kind] ?? 3)),
      },
      {
        renderer,
        interactive: false,
        style: (f) => {
          const k = f.properties.kind,
            h = f.properties.highway;
          if (k === 'park') return { stroke:false, fillColor:'#e1eedc', fillOpacity:1 };
          if (k === 'water') return { color: '#abcace', weight: 1, fillColor: '#d2e5e6', fillOpacity: 1 };
          if (k === 'coastline') return { color: '#accbcc', weight: 1.4, opacity: 0.8 };
          if (k === 'waterway') return { color: '#b4d4d5', weight: 2, opacity: 0.75 };
          const major = ['motorway', 'trunk', 'primary', 'secondary'].includes(h);
          return { color: major ? '#c3cfc5' : '#d3dcd2', weight: major ? 3 : 1.4, opacity: 0.9 };
        },
      },
    ).addTo(map);
    segments.forEach((s) =>
      L.polyline(
        s.map(([lat, lng]) => [lat, lng]),
        { color: '#fff', weight: 8.5, opacity: 0.98, interactive: false, renderer, smoothFactor: 0 },
      ).addTo(map),
    );
    segments.forEach((s) =>
      L.polyline(
        s.map(([lat, lng]) => [lat, lng]),
        { color: '#096347', weight: 4.6, opacity: 1, interactive: false, renderer, smoothFactor: 0 },
      ).addTo(map),
    );
    const position = L.circleMarker([points[0][0], points[0][1]], {
      radius: 7,
      color: '#fff',
      weight: 3,
      fillColor: '#2f8f64',
      fillOpacity: 1,
      renderer,
      interactive: false,
    }).addTo(map);
    const stops = L.layerGroup().addTo(map),
      list = byId('stop-list');
    const nearest = (m) => {
      let a = 0,
        b = points.length - 1;
      while (a < b) {
        const mid = (a + b) >> 1;
        if (points[mid][2] < m) a = mid + 1;
        else b = mid;
      }
      return a;
    };
    const progress = (value, pan) => {
      const m = Math.max(0, Math.min(distanceM, Number(value))),
        i = nearest(m), b = points[i], a = points[i - 1] ?? b;
      const t = b[2] === a[2] ? 1 : (m - a[2]) / (b[2] - a[2]);
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      position.setLatLng([p[0], p[1]]);
      byId('route-progress').value = m;
      byId('route-progress').setAttribute('aria-valuetext', (m / 1000).toFixed(2) + ' 公里');
      byId('progress-value').textContent =
        (m / 1000).toFixed(2) + ' / ' + (distanceM / 1000).toFixed(2) + ' 公里';
      if (pan && !map.getBounds().pad(-0.12).contains([p[0], p[1]]))
        map.panTo([p[0], p[1]], { animate: false });
    };
    const select = (id) => {
      list
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      document
        .querySelectorAll('.gpx-poi-pin')
        .forEach((el) => el.classList.toggle('is-active', el.dataset.poi === id));
    };
    // A surrounding place is not an additional mandatory track vertex.
    // Selecting it focuses the map only. Never use proximity to switch legs.
    const places = track.nearby ? track.nearby.map((id, i) => {
      const poi = catalog.pois.find(p => p.poiId === id);
      return poi?.coordinates && {id, number:i + 1, name:poi.name, coordinates:poi.coordinates};
    }).filter(Boolean) : D.stops;
    places.forEach((s) => {
      const gym = s.id === 'gym',
        name = (s.id === 'hamasen' && catalog.pois.find(p => p.poiId === s.id)?.name) || s.groupLabel || s.name,
        label = gym ? '＋' : s.number;
      const marker = L.marker(s.coordinates, {
        title: name,
        keyboard: true,
        riseOnHover: true,
        icon: L.divIcon({
          className: '',
          html:
            '<div class="gpx-poi-pin' +
            (gym ? ' gym' : '') +
            '" data-poi="' +
            esc(s.id) +
            '">' +
            label +
            '</div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      })
        .bindPopup(
          '<div class="gpx-popup-title">' +
            esc(name) +
            '</div><a href="https://www.google.com/maps/search/?api=1&query=' +
            s.coordinates.join(',') +
            '" target="_blank" rel="noopener noreferrer">在 Google 地圖查看</a>',
          { maxWidth: 280 },
        )
        .addTo(stops);
      marker.on('click', () => select(s.id));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gpx-stop-btn' + (gym ? ' gym' : '');
      b.dataset.id = s.id;
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="gpx-stop-num">' + label + '</span><span>' + esc(name) + '</span>';
      b.onclick = () => {
        byId('toggle-stops').checked = true;
        stops.addTo(map);
        select(s.id);
        if (!s.gpxProximity) map.setView(s.coordinates, 17, {animate:false});
        else map.fitBounds(L.latLngBounds([s.coordinates, s.gpxProximity.nearestTrackCoordinates]).pad(0.7), {
          maxZoom: 17,
          animate: false,
          padding: [42, 42],
        });
        marker.openPopup();
        if (matchMedia('(max-width:800px)').matches) container.scrollIntoView({ block: 'center' });
        if (s.gpxProximity) progress(s.gpxProximity.alongTrackKm * 1000, false);
      };
      list.appendChild(b);
    });
    [
      [0, '起點'],
      [points.length - 1, '終點'],
    ].forEach(([index, name], i) => {
      const p = points[index];
      L.circleMarker([p[0], p[1]], {
        radius: 5,
        color: '#fff',
        weight: 2,
        fillColor: '#183d2f',
        fillOpacity: 1,
        renderer,
        interactive: false,
      }).addTo(map);
      L.marker([p[0], p[1]], {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: '',
          html: '<span class="gpx-end-label">' + name + '</span>',
          iconSize: [43, 26],
          iconAnchor: track.nearby ? (i ? [-10, 16] : [51, 19]) : (i ? [15, 44] : [-14, 36]),
        }),
      }).addTo(map);
    });
    const labels = L.layerGroup(),
      names = new Set();
    D.basemap.features
      .filter(
        (f) =>
          f.properties.kind === 'road' &&
          f.properties.name &&
          ['primary', 'secondary', 'tertiary'].includes(f.properties.highway),
      )
      .forEach((f) => {
        const n = f.properties.name,
          c = f.geometry.coordinates,
          q = c[Math.floor(c.length / 2)];
        if (names.size >= 18 || names.has(n) || !q || !bounds.pad(0.07).contains([q[1], q[0]])) return;
        names.add(n);
        L.marker([q[1], q[0]], {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: '',
            html: '<span class="gpx-road-label">' + esc(n) + '</span>',
            iconSize: [0, 0],
            iconAnchor: [20, 6],
          }),
        }).addTo(labels);
      });
    // The ice shop and ferry are only about 58 m apart. Offset the label, never the POI.
    const updateLabels = () => {
      container.classList.toggle('gpx-overview', map.getZoom() < 16);
      if (map.getZoom() >= 14.5) labels.addTo(map);
      else if (map.hasLayer(labels)) map.removeLayer(labels);
    };
    updateLabels();
    map.on('zoomend', updateLabels);
    byId('toggle-stops').onchange = (e) => (e.target.checked ? stops.addTo(map) : map.removeLayer(stops));
    byId('fit-route').onclick = () => {
      map.closePopup();
      fit();
    };
    byId('route-progress').max = distanceM;
    byId('route-progress').oninput = (e) => progress(e.target.value, true);
    byId('go-start').onclick = () => {
      map.closePopup();
      progress(0, false);
      map.setView([points[0][0], points[0][1]], 16, { animate: false });
    };
    byId('go-end').onclick = () => {
      map.closePopup();
      progress(distanceM, false);
      map.setView([points.at(-1)[0], points.at(-1)[1]], 16, { animate: false });
    };
    progress(0, false);

    container.removeAttribute('aria-busy');
  }
  load().catch((error) => {
    if (signal.aborted) return;
    map?.remove();
    map = null;
    container.removeAttribute('aria-busy');
    container.innerHTML =
      '<p class="gpx-map-error" role="alert">地圖暫時無法開啟，請重新整理頁面。GPX 檔案仍可下載。</p>';
    document
      .querySelectorAll('.gpx-map-card button,.gpx-map-card input')
      .forEach((el) => (el.disabled = true));
    console.error(error);
  });
  return () => {
    abort.abort();
    help.close();
    map?.remove();
  };
}
