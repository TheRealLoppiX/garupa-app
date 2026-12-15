import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Mapa from '../../src/components/Mapa';
import { Botao, Cartao, Chip } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { LUGARES } from '../../src/data/lugares';
import { PILOTOS } from '../../src/data/seed';
import { brl, estimarCorrida } from '../../src/utils/calc';
import { avisar } from '../../src/utils/dialog';
import { colors, shadow } from '../../src/theme';

const PAGAMENTOS = [
  { id: 'pix', nome: 'Pix', icone: 'qr-code-outline' },
  { id: 'dinheiro', nome: 'Dinheiro', icone: 'cash-outline' },
  { id: 'cartao', nome: 'Cartão', icone: 'card-outline' },
];

export default function Inicio() {
  const insets = useSafeAreaInsets();
  const { user, rascunho, setRascunho, setCorridaAtiva, corridas } = useApp();
  const { origem, destino } = rascunho;
  const [pagamento, setPagamento] = useState('pix');

  const estimativa = useMemo(() => (origem && destino ? estimarCorrida(origem, destino) : null), [origem, destino]);

  const pontos = [
    origem && { lat: origem.lat, lng: origem.lng, cor: colors.success, rotulo: 'Embarque: ' + origem.nome },
    destino && { lat: destino.lat, lng: destino.lng, cor: colors.danger, rotulo: 'Destino: ' + destino.nome },
  ].filter(Boolean);

  // Destinos mais usados pelo usuário (ou sugestões padrão)
  const sugestoes = useMemo(() => {
    const cont = {};
    corridas.forEach((c) => (cont[c.destino.id] = (cont[c.destino.id] || 0) + 1));
    const usados = LUGARES.filter((l) => cont[l.id]).sort((a, b) => cont[b.id] - cont[a.id]);
    const padrao = LUGARES.filter((l) => ['if-centro', 'univasf', 'shopping', 'rodoviaria', 'orla'].includes(l.id));
    return [...usados, ...padrao.filter((p) => !usados.includes(p))].slice(0, 5);
  }, [corridas]);

  function inverter() {
    setRascunho({ origem: destino, destino: origem });
  }

  function pedir() {
    if (!origem || !destino) return;
    if (origem.id === destino.id || estimativa.km < 0.6) {
      avisar('Destino muito próximo', 'Escolha um destino diferente do ponto de embarque.');
      return;
    }
    const piloto = PILOTOS[Math.floor(Math.random() * PILOTOS.length)];
    setCorridaAtiva({ origem, destino, ...estimativa, pagamento, piloto, inicio: new Date().toISOString() });
    router.push('/corrida');
  }

  const primeiroNome = user?.nome?.split(' ')[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ height: '42%' }}>
        <Mapa pontos={pontos} linha />
        <View style={[styles.saudacao, { top: insets.top + 10 }]}>
          <Text style={styles.saudacaoTexto}>Olá, {primeiroNome} 👋</Text>
        </View>
      </View>

      <ScrollView style={styles.painel} contentContainerStyle={{ padding: 18, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Para onde vamos?</Text>

        <Cartao estilo={{ padding: 6 }}>
          <CampoLocal icone="ellipse" cor={colors.success} rotulo="Embarque" valor={origem?.nome} onPress={() => router.push('/local?campo=origem')} />
          <View style={styles.divisor} />
          <CampoLocal icone="location" cor={colors.danger} rotulo="Destino" valor={destino?.nome} onPress={() => router.push('/local?campo=destino')} />
          <Pressable style={styles.inverter} onPress={inverter} accessibilityLabel="Inverter embarque e destino">
            <Ionicons name="swap-vertical" size={20} color={colors.dark} />
          </Pressable>
        </Cartao>

        {!destino ? (
          <>
            <Text style={styles.secao}>Destinos rápidos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {sugestoes.map((l) => (
                <Chip key={l.id} texto={l.nome.split(' — ')[0]} icone="flag-outline" onPress={() => setRascunho({ ...rascunho, destino: l })} />
              ))}
            </ScrollView>
          </>
        ) : null}

        {estimativa ? (
          <>
            <Cartao estilo={{ marginTop: 16 }}>
              <View style={styles.linhaMoto}>
                <View style={styles.iconeMoto}>
                  <Ionicons name="bicycle" size={28} color={colors.dark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.servico}>Garupa Moto</Text>
                  <Text style={styles.detalhe}>
                    {estimativa.km.toFixed(1).replace('.', ',')} km · aprox. {estimativa.minutos} min
                  </Text>
                </View>
                <Text style={styles.preco}>{brl(estimativa.preco)}</Text>
              </View>
            </Cartao>

            <Text style={styles.secao}>Pagamento</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {PAGAMENTOS.map((p) => (
                <Chip key={p.id} texto={p.nome} icone={p.icone} ativo={pagamento === p.id} onPress={() => setPagamento(p.id)} />
              ))}
            </View>

            <Botao titulo={`Pedir mototáxi · ${brl(estimativa.preco)}`} icone="flash" onPress={pedir} estilo={{ marginTop: 10 }} />
          </>
        ) : (
          <Cartao estilo={{ marginTop: 18, backgroundColor: colors.primarySoft, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="shield-checkmark" size={26} color={colors.primaryDark} />
            <Text style={{ flex: 1, marginLeft: 12, color: colors.text }}>
              Pilotos com capacete extra, placa identificada e botão de emergência durante toda a corrida.
            </Text>
          </Cartao>
        )}
      </ScrollView>
    </View>
  );
}

function CampoLocal({ icone, cor, rotulo, valor, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.campo} accessibilityRole="button" accessibilityLabel={`${rotulo}: ${valor || 'não definido'}`}>
      <Ionicons name={icone} size={16} color={cor} style={{ marginRight: 12 }} />
      <View style={{ flex: 1, paddingRight: 40 }}>
        <Text style={styles.campoRotulo}>{rotulo}</Text>
        <Text style={[styles.campoValor, !valor && { color: '#9CA3AF' }]} numberOfLines={1}>
          {valor || (rotulo === 'Embarque' ? 'Onde você está?' : 'Para onde vai?')}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  saudacao: { position: 'absolute', left: 16, backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, ...shadow },
  saudacaoTexto: { fontWeight: '700', color: colors.dark },
  painel: { flex: 1, marginTop: -20, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  titulo: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 12 },
  campo: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12 },
  campoRotulo: { fontSize: 11, color: colors.muted, fontWeight: '600', textTransform: 'uppercase' },
  campoValor: { fontSize: 16, fontWeight: '600', color: colors.text, marginTop: 2 },
  divisor: { height: 1, backgroundColor: colors.border, marginLeft: 40, marginRight: 12 },
  inverter: {
    position: 'absolute', right: 14, top: '50%', marginTop: -18, width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  secao: { fontSize: 14, fontWeight: '700', color: colors.muted, marginTop: 18, marginBottom: 10 },
  linhaMoto: { flexDirection: 'row', alignItems: 'center' },
  iconeMoto: { width: 52, height: 52, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  servico: { fontSize: 17, fontWeight: '800', color: colors.text },
  detalhe: { color: colors.muted, marginTop: 2 },
  preco: { fontSize: 20, fontWeight: '900', color: colors.text },
});
