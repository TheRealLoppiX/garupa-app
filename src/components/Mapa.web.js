import { createElement, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { gerarHtmlMapa } from './mapaHtml';

// Versão web do mapa: usa um <iframe> com o mesmo HTML do Leaflet.
export default function Mapa({ pontos = [], linha = false, piloto, estilo }) {
  const ref = useRef(null);
  const ultimo = useRef(piloto);
  const chave = JSON.stringify(pontos) + linha;
  const html = useMemo(() => gerarHtmlMapa(pontos, linha), [chave]);

  const enviar = (p) => {
    const w = ref.current?.contentWindow;
    if (p && w && w.moverPiloto) w.moverPiloto(p.lat, p.lng);
  };

  useEffect(() => {
    ultimo.current = piloto;
    enviar(piloto);
  }, [piloto?.lat, piloto?.lng]);

  return (
    <View style={[{ flex: 1, overflow: 'hidden' }, estilo]}>
      {createElement('iframe', {
        key: chave,
        ref,
        srcDoc: html,
        title: 'Mapa',
        onLoad: () => setTimeout(() => enviar(ultimo.current), 300),
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}
