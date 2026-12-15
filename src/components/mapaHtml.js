// Gera uma página HTML com Leaflet + mapa do OpenStreetMap (tiles oficiais do OSM). Não exige chave de API.
export function gerarHtmlMapa(pontos = [], linha = false) {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{margin:0;padding:0;height:100%;width:100%;background:#e8eef3}
.leaflet-control-attribution{font-size:9px}</style></head>
<body><div id="map"></div><script>
var pts = ${JSON.stringify(pontos)};
var map = L.map('map', { zoomControl: false }).setView([-9.39, -40.505], 13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap', maxZoom: 19
}).addTo(map);
function pino(cor) {
  return L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 13],
    html: '<div style="width:16px;height:16px;border-radius:50%;background:' + cor + ';border:4px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.45)"></div>' });
}
var ll = [];
pts.forEach(function (p) {
  L.marker([p.lat, p.lng], { icon: pino(p.cor || '#1E1E24') }).addTo(map).bindTooltip(p.rotulo || '');
  ll.push([p.lat, p.lng]);
});
if (${linha ? 'true' : 'false'} && ll.length > 1) L.polyline(ll, { color: '#1E1E24', weight: 4, dashArray: '8 8' }).addTo(map);
function enquadrar() {
  map.invalidateSize();
  if (ll.length > 1) map.fitBounds(ll, { padding: [50, 50] });
  else if (ll.length === 1) map.setView(ll[0], 15);
}
enquadrar();
// Reajusta quando o contêiner muda de tamanho (ex.: carregou com altura 0)
var ultimoTam = '';
window.addEventListener('resize', function () {
  var tam = window.innerWidth + 'x' + window.innerHeight;
  if (tam !== ultimoTam && window.innerHeight > 0) { ultimoTam = tam; enquadrar(); }
});
var piloto = null;
window.moverPiloto = function (lat, lng) {
  if (!piloto) {
    piloto = L.marker([lat, lng], { zIndexOffset: 1000, icon: L.divIcon({ className: '', iconSize: [34, 34], iconAnchor: [17, 17],
      html: '<div style="width:34px;height:34px;border-radius:50%;background:#FFB300;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-size:18px">🏍️</div>' }) }).addTo(map);
  } else piloto.setLatLng([lat, lng]);
};
</script></body></html>`;
}
