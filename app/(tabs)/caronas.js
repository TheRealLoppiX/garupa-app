import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, Cartao, Chip, Vazio } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { brl, formatarData } from '../../src/utils/calc';
import { colors, shadow } from '../../src/theme';

const normalizar = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Caronas() {
  const { caronas, reservas } = useApp();
  const [busca, setBusca] = useState('');
  const [veiculo, setVeiculo] = useState('todos');

  const lista = useMemo(() => {
    const b = normalizar(busca.trim());
    const agora = Date.now();
    return caronas.filter(
      (c) =>
        new Date(c.data).getTime() > agora &&
        (veiculo === 'todos' || c.veiculo === veiculo) &&
        (!b || normalizar(`${c.origem} ${c.destino} ${c.saida}`).includes(b))
    );
  }, [caronas, busca, veiculo]);

  const reservadas = new Set(reservas.filter((r) => r.status === 'ativa').map((r) => r.caronaId));

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={lista}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListHeaderComponent={
          <View>
            <View style={styles.busca}>
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                placeholder="Buscar cidade ou ponto de saída"
                placeholderTextColor="#9CA3AF"
                value={busca}
                onChangeText={setBusca}
                style={styles.input}
              />
            </View>
            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <Chip texto="Todas" ativo={veiculo === 'todos'} onPress={() => setVeiculo('todos')} />
              <Chip texto="Carro" icone="car-outline" ativo={veiculo === 'carro'} onPress={() => setVeiculo('carro')} />
              <Chip texto="Moto" icone="bicycle-outline" ativo={veiculo === 'moto'} onPress={() => setVeiculo('moto')} />
            </View>
            <Text style={styles.contagem}>{lista.length} carona{lista.length === 1 ? '' : 's'} disponíve{lista.length === 1 ? 'l' : 'is'}</Text>
          </View>
        }
        ListEmptyComponent={<Vazio icone="car-outline" titulo="Nenhuma carona encontrada" texto="Tente outra busca ou ofereça uma carona você mesmo." />}
        renderItem={({ item: c }) => (
          <Pressable onPress={() => router.push(`/carona/${c.id}`)}>
            <Cartao estilo={{ marginBottom: 12 }}>
              <View style={styles.linha}>
                <Text style={styles.data}>{formatarData(c.data)}</Text>
                <Text style={styles.preco}>{brl(c.preco)}</Text>
              </View>
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <View style={{ alignItems: 'center', marginRight: 10, paddingTop: 4 }}>
                  <View style={[styles.ponto, { backgroundColor: colors.success }]} />
                  <View style={styles.traco} />
                  <View style={[styles.ponto, { backgroundColor: colors.danger }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cidade}>{c.origem}</Text>
                  <Text style={styles.saida} numberOfLines={1}>Saída: {c.saida}</Text>
                  <Text style={[styles.cidade, { marginTop: 8 }]}>{c.destino}</Text>
                </View>
              </View>
              <View style={[styles.linha, styles.rodape]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <Avatar nome={c.motorista.nome} tamanho={30} />
                  <Text style={styles.motorista} numberOfLines={1}>
                    {c.minha ? 'Você' : c.motorista.nome.split(' ')[0]}
                    {c.motorista.nota ? <Text style={{ color: colors.muted, fontWeight: '400' }}>  ★ {c.motorista.nota.toFixed(1)}</Text> : null}
                  </Text>
                </View>
                {c.minha ? <Selo texto="Sua carona" cor={colors.blue} /> : reservadas.has(c.id) ? <Selo texto="Reservada" cor={colors.success} /> : null}
                <View style={styles.vagas}>
                  <Ionicons name={c.veiculo === 'moto' ? 'bicycle' : 'car'} size={14} color={colors.dark} />
                  <Text style={styles.vagasTexto}>
                    {c.vagasRestantes > 0 ? `${c.vagasRestantes} vaga${c.vagasRestantes > 1 ? 's' : ''}` : 'Lotada'}
                  </Text>
                </View>
              </View>
            </Cartao>
          </Pressable>
        )}
      />
      <Pressable style={styles.fab} onPress={() => router.push('/oferecer')} accessibilityRole="button">
        <Ionicons name="add" size={22} color={colors.dark} />
        <Text style={styles.fabTexto}>Oferecer carona</Text>
      </Pressable>
    </View>
  );
}

function Selo({ texto, cor }) {
  return (
    <View style={{ backgroundColor: cor + '1A', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginRight: 8 }}>
      <Text style={{ color: cor, fontWeight: '700', fontSize: 12 }}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  busca: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.border },
  input: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, fontSize: 16, color: colors.text },
  contagem: { color: colors.muted, fontWeight: '600', marginBottom: 10, marginTop: 4 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  data: { fontWeight: '700', color: colors.muted, textTransform: 'capitalize' },
  preco: { fontSize: 18, fontWeight: '900', color: colors.text },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  traco: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 3 },
  cidade: { fontSize: 17, fontWeight: '800', color: colors.text },
  saida: { color: colors.muted, fontSize: 13, marginTop: 2 },
  rodape: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderColor: colors.border },
  motorista: { marginLeft: 8, fontWeight: '700', color: colors.text, flexShrink: 1 },
  vagas: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  vagasTexto: { marginLeft: 4, fontWeight: '700', color: colors.dark, fontSize: 12 },
  fab: {
    position: 'absolute', right: 16, bottom: 16, flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 999, ...shadow, elevation: 6,
  },
  fabTexto: { fontWeight: '800', color: colors.dark, marginLeft: 6 },
});
