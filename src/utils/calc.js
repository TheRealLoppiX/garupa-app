export const TARIFA = { base: 4, porKm: 1.8, minimo: 6, velocidadeKmh: 28 };

// Distância em linha reta (fórmula de Haversine) em km.
export function haversine(a, b) {
  const R = 6371;
  const toRad = (g) => (g * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Estimativa da corrida: aplica fator de 1,3 para aproximar a distância pelas ruas.
export function estimarCorrida(origem, destino) {
  const km = Math.max(0.5, haversine(origem, destino) * 1.3);
  const minutos = Math.max(3, Math.round((km / TARIFA.velocidadeKmh) * 60 + 2));
  const preco = Math.max(TARIFA.minimo, TARIFA.base + km * TARIFA.porKm);
  return { km: Number(km.toFixed(1)), minutos, preco: Math.round(preco * 2) / 2 };
}

export const brl = (v) => 'R$ ' + Number(v || 0).toFixed(2).replace('.', ',');

export function formatarData(iso) {
  const d = new Date(iso);
  const hoje = new Date();
  const amanha = new Date();
  amanha.setDate(hoje.getDate() + 1);
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === hoje.toDateString()) return `Hoje, ${hora}`;
  if (d.toDateString() === amanha.toDateString()) return `Amanhã, ${hora}`;
  const dia = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  return `${dia}, ${hora}`;
}

export const somenteDigitos = (s) => (s || '').replace(/\D/g, '');

export function formatarTelefone(s) {
  const d = somenteDigitos(s).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
