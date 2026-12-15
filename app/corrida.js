import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Linking, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Mapa from '../src/components/Mapa';
import { Avatar, Botao, Campo, Cartao, Estrelas } from '../src/components/ui';
import { useApp } from '../src/context/AppContext';
import { brl } from '../src/utils/calc';
import { confirmar } from '../src/utils/dialog';
import { colors } from '../src/theme';

// Duração (em segundos) de cada etapa da simulação
const T = { procura: 4, chegada: 10, espera: 3, viagem: 15 };
const ETAPAS = [
  { id: 'procurando', titulo: 'Procurando piloto...', icone: 'search' },
  { id: 'a_caminho', titulo: 'Piloto a caminho', icone: 'bicycle' },
  { id: 'chegou', titulo: 'Piloto chegou!', icone: 'hand-left' },
  { id: 'em_viagem', titulo: 'Em viagem', icone: 'navigate' },
  { id: 'concluida', titulo: 'Você chegou!', icone: 'checkmark-circle' },
];

const interpolar = (a, b, t) => ({ lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t });

export default function Corrida() {
  const { corridaAtiva, setCorridaAtiva, salvarCorrida, user, setRascunho } = useApp();
  const [segundos, setSegundos] = useState(0);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const inicio = useRef(Date.now());

  const fim = T.procura + T.chegada + T.espera + T.viagem;
  const etapa =
    segundos < T.procura ? 'procurando'
    : segundos < T.procura + T.chegada ? 'a_caminho'
    : segundos < T.procura + T.chegada + T.espera ? 'chegou'
    : segundos < fim ? 'em_viagem'
    : 'concluida';

  useEffect(() => {
    const id = setInterval(() => {
      const s = (Date.now() - inicio.current) / 1000;
      setSegundos(s);
      if (s >= fim) clearInterval(id);
    }, 400);
    return () => clearInterval(id);
  }, []);

  // Impede voltar com o botão do Android durante a corrida
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  const partida = useMemo(
    () => corridaAtiva && { lat: corridaAtiva.origem.lat + 0.007, lng: corridaAtiva.origem.lng - 0.006 },
    [corridaAtiva]
  );

  if (!corridaAtiva) return <Redirect href="/" />;
  const { origem, destino, piloto, preco, km, minutos, pagamento } = corridaAtiva;

  let posPiloto = null;
  if (etapa === 'a_caminho') posPiloto = interpolar(partida, origem, (segundos - T.procura) / T.chegada);
  else if (etapa === 'chegou') posPiloto = origem;
  else if (etapa === 'em_viagem') posPiloto = interpolar(origem, destino, (segundos - T.procura - T.chegada - T.espera) / T.viagem);
  else if (etapa === 'concluida') posPiloto = destino;

  const atual = ETAPAS.find((e) => e.id === etapa);
  const indice = ETAPAS.indexOf(atual);
  const restante =
    etapa === 'a_caminho' ? Math.ceil((T.procura + T.chegada - segundos) / 2) + ' min para chegar'
    : etapa === 'em_viagem' ? `Chegada em ~${Math.max(1, Math.ceil(minutos * (1 - (segundos - T.procura - T.chegada - T.espera) / T.viagem)))} min`
    : null;

  function encerrar(dados) {
    salvarCorrida({
      origem, destino, km, minutos, preco, pagamento,
      piloto: { nome: piloto.nome, moto: piloto.moto, placa: piloto.placa },
      data: new Date().toISOString(),
      ...dados,
    });
    setCorridaAtiva(null);
    setRascunho({ origem, destino: null });
    router.replace('/historico');
  }

  function cancelar() {
    confirmar('Cancelar corrida?', 'O piloto será avisado. Cancelamentos antes do embarque são gratuitos.', () =>
      encerrar({ status: 'cancelada', preco: 0 }), 'Cancelar corrida');
  }

  async function compartilhar() {
    const msg = `🏍️ Estou em uma corrida pelo Garupa\nDe: ${origem.nome}\nPara: ${destino.nome}\nPiloto: ${piloto.nome} — ${piloto.moto} ${piloto.cor}, placa ${piloto.placa}`;
    if (user?.emergencia?.telefone) {
      Linking.openURL(`https://wa.me/55${user.emergencia.telefone}?text=${encodeURIComponent(msg)}`);
    } else {
      try { await Share.share({ message: msg }); } catch {}
    }
  }

  function sos() {
    confirmar('Emergência', 'Deseja ligar para a Polícia Militar (190)?', () => Linking.openURL('tel:190'), 'Ligar 190');
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: '40%' }}>
        <Mapa
          pontos={[
            { ...origem, cor: colors.success, rotulo: 'Embarque' },
            { ...destino, cor: colors.danger, rotulo: 'Destino' },
          ]}
          linha
          piloto={posPiloto}
        />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Cartao>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.etapaIcone}>
              <Ionicons name={atual.icone} size={24} color={colors.dark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.etapaTitulo}>{atual.titulo}</Text>
              {restante ? <Text style={styles.muted}>{restante}</Text> : null}
              {etapa === 'chegou' ? <Text style={styles.muted}>Pegue o capacete e confira a placa.</Text> : null}
            </View>
          </View>
          <View style={styles.progresso}>
            {ETAPAS.map((e, i) => (
              <View key={e.id} style={[styles.barra, i <= indice && { backgroundColor: colors.primary }]} />
            ))}
          </View>
        </Cartao>

        {etapa !== 'procurando' ? (
          <Cartao estilo={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Avatar nome={piloto.nome} tamanho={52} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.piloto}>{piloto.nome}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                  <Ionicons name="star" size={14} color={colors.primary} />
                  <Text style={styles.muted}> {piloto.nota.toFixed(1)} · {piloto.corridas} corridas</Text>
                </View>
              </View>
              <View style={styles.placa}>
                <Text style={styles.placaTexto}>{piloto.placa}</Text>
              </View>
            </View>
            <Text style={[styles.muted, { marginTop: 10 }]}>{piloto.moto} · {piloto.cor}</Text>
          </Cartao>
        ) : null}

        <Cartao estilo={{ marginTop: 12 }}>
          <Linha icone="ellipse" cor={colors.success} texto={origem.nome} />
          <Linha icone="location" cor={colors.danger} texto={destino.nome} />
          <View style={styles.resumo}>
            <Text style={styles.muted}>{km.toFixed(1).replace('.', ',')} km · {pagamento === 'pix' ? 'Pix' : pagamento === 'cartao' ? 'Cartão' : 'Dinheiro'}</Text>
            <Text style={styles.preco}>{brl(preco)}</Text>
          </View>
        </Cartao>

        {etapa === 'concluida' ? (
          <Cartao estilo={{ marginTop: 12 }}>
            <Text style={styles.etapaTitulo}>Como foi sua corrida com {piloto.nome.split(' ')[0]}?</Text>
            <View style={{ alignItems: 'center', marginVertical: 14 }}>
              <Estrelas nota={nota} tamanho={36} onChange={setNota} />
            </View>
            <Campo placeholder="Deixe um comentário (opcional)" value={comentario} onChangeText={setComentario} multiline />
            <Botao titulo="Avaliar e finalizar" icone="checkmark" onPress={() => encerrar({ status: 'concluida', nota, comentario: comentario.trim() })} />
          </Cartao>
        ) : (
          <View style={{ flexDirection: 'row', marginTop: 12, gap: 10 }}>
            <Botao titulo="Compartilhar" icone="share-social" variante="contorno" onPress={compartilhar} estilo={{ flex: 1 }} />
            <Botao titulo="SOS" icone="warning" variante="perigo" onPress={sos} estilo={{ flex: 1 }} />
          </View>
        )}

        {['procurando', 'a_caminho', 'chegou'].includes(etapa) ? (
          <Botao titulo="Cancelar corrida" variante="contorno" onPress={cancelar} estilo={{ marginTop: 10 }} />
        ) : null}
      </ScrollView>
    </View>
  );
}

function Linha({ icone, cor, texto }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
      <Ionicons name={icone} size={14} color={cor} style={{ marginRight: 10 }} />
      <Text style={{ flex: 1, fontSize: 15, color: colors.text, fontWeight: '600' }} numberOfLines={1}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  etapaIcone: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  etapaTitulo: { fontSize: 18, fontWeight: '800', color: colors.text },
  muted: { color: colors.muted },
  progresso: { flexDirection: 'row', gap: 6, marginTop: 14 },
  barra: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.border },
  piloto: { fontSize: 17, fontWeight: '800', color: colors.text },
  placa: { borderWidth: 2, borderColor: colors.dark, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#fff' },
  placaTexto: { fontWeight: '900', letterSpacing: 1, color: colors.dark },
  resumo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderColor: colors.border },
  preco: { fontSize: 20, fontWeight: '900', color: colors.text },
});
