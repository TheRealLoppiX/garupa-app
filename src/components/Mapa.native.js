import { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { gerarHtmlMapa } from './mapaHtml';

// pontos: [{ lat, lng, cor, rotulo }]; piloto: { lat, lng } (opcional, animado)
export default function Mapa({ pontos = [], linha = false, piloto, estilo }) {
  const ref = useRef(null);
  const ultimo = useRef(piloto);
  const chave = JSON.stringify(pontos) + linha;
  const html = useMemo(() => gerarHtmlMapa(pontos, linha), [chave]);

  const enviar = (p) => p && ref.current?.injectJavaScript(`window.moverPiloto && window.moverPiloto(${p.lat}, ${p.lng}); true;`);

  useEffect(() => {
    ultimo.current = piloto;
    enviar(piloto);
  }, [piloto?.lat, piloto?.lng]);

  return (
    <View style={[{ flex: 1, overflow: 'hidden' }, estilo]}>
      <WebView
        key={chave}
        ref={ref}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://garupa.local/' }}
        onLoadEnd={() => enviar(ultimo.current)}
        style={{ flex: 1, backgroundColor: '#e8eef3' }}
        scrollEnabled={false}
      />
    </View>
  );
}
