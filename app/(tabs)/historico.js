import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Cartao, Chip, Estrelas, Vazio } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { brl, formatarData } from '../../src/utils/calc';
import { colors } from '../../src/theme';

export default function Historico() {
  const { corridas, reservas, caronas, avaliarCorrida } = useApp();
  const [aba, setAba] = useState('moto');

  const concluidas = corridas.filter((c) => c.status === 'concluida');
  const reservasAtivas = reservas.filter((r) => r.status === 'ativa');
  const gastoMoto = concluidas.reduce((s, c) => s + c.preco, 0);
  const gastoCarona = reservasAtivas.reduce((s, r) => s + r.carona.preco * r.vagas, 0);
  const km = concluidas.reduce((s, c) => s + c.km, 0);

  const dados = aba === 'moto' ? corridas : reservas;

  return (
    <FlatList
      data={dados}
      keyExtractor={(i) => i.id}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      ListHeaderComponent={
        <View>
          <View style={styles.resumo}>
            <Resumo icone="bicycle" valor={concluidas.length} rotulo="corridas" />
            <Resumo icone="car" valor={reservasAtivas.length} rotulo="caronas" />
            <Resumo icone="speedometer" valor={km.toFixed(1).replace('.', ',')} rotulo="km rodados" />
          </View>
          <Cartao estilo={{ marginBottom: 14, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="wallet-outline" size={26} color={colors.primaryDark} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ color: colors.muted }}>Total gasto</Text>
              <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>{brl(gastoMoto + gastoCarona)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.mini}>Mototáxi {brl(gastoMoto)}</Text>
              <Text style={styles.mini}>Caronas {brl(gastoCarona)}</Text>
            </View>
          </Cartao>
          <View style={{ flexDirection: 'row' }}>
            <Chip texto="Mototáxi" icone="bicycle-outline" ativo={aba === 'moto'} onPress={() => setAba('moto')} />
            <Chip texto="Caronas" icone="car-outline" ativo={aba === 'carona'} onPress={() => setAba('carona')} />
          </View>
        </View>
      }
      ListEmptyComponent={
        aba === 'moto' ? (
          <Vazio icone="bicycle-outline" titulo="Nenhuma corrida ainda" texto="Suas viagens de mototáxi aparecem aqui." />
        ) : (
          <Vazio icone="car-outline" titulo="Nenhuma carona reservada" texto="Reserve uma vaga na aba Caronas." />
        )
      }
      renderItem={({ item }) =>
        aba === 'moto' ? (
          <ItemCorrida c={item} onAvaliar={(n) => avaliarCorrida(item.id, n, item.comentario || '')} />
        ) : (
          <ItemReserva r={item} existe={caronas.some((c) => c.id === item.caronaId)} />
        )
      }
    />
  );
}

function Resumo({ icone, valor, rotulo }) {
  return (
    <Cartao estilo={{ flex: 1, alignItems: 'center', paddingVertical: 14 }}>
      <Ionicons name={icone} size={20} color={colors.primaryDark} />
      <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 4 }}>{valor}</Text>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{rotulo}</Text>
    </Cartao>
  );
}

function ItemCorrida({ c, onAvaliar }) {
  const cancelada = c.status === 'cancelada';
  return (
    <Cartao estilo={{ marginTop: 10 }}>
      <View style={styles.linha}>
        <Text style={styles.data}>{formatarData(c.data)}</Text>
        <Text style={[styles.preco, cancelada && { color: colors.muted, textDecorationLine: 'line-through' }]}>{cancelada ? 'Cancelada' : brl(c.preco)}</Text>
      </View>
      <Text style={styles.trajeto} numberOfLines={1}>{c.origem.nome}</Text>
      <Text style={styles.trajeto} numberOfLines={1}>→ {c.destino.nome}</Text>
      <View style={[styles.linha, { marginTop: 10 }]}>
        <Text style={styles.mini}>{c.piloto.nome} · {c.piloto.placa}</Text>
        {!cancelada ? <Estrelas nota={c.nota || 0} tamanho={16} onChange={onAvaliar} /> : null}
      </View>
      {c.comentario ? <Text style={[styles.mini, { fontStyle: 'italic', marginTop: 6 }]}>“{c.comentario}”</Text> : null}
    </Cartao>
  );
}

function ItemReserva({ r, existe }) {
  const passou = new Date(r.carona.data).getTime() < Date.now();
  const status =
    r.status === 'cancelada' ? { t: 'Cancelada', cor: colors.muted }
    : passou ? { t: 'Realizada', cor: colors.blue }
    : { t: 'Confirmada', cor: colors.success };
  return (
    <Pressable onPress={() => existe && router.push(`/carona/${r.caronaId}`)} disabled={!existe}>
      <Cartao estilo={{ marginTop: 10 }}>
        <View style={styles.linha}>
          <Text style={styles.data}>{formatarData(r.carona.data)}</Text>
          <Text style={{ color: status.cor, fontWeight: '800' }}>{status.t}</Text>
        </View>
        <Text style={styles.trajeto}>{r.carona.origem} → {r.carona.destino}</Text>
        <View style={[styles.linha, { marginTop: 8 }]}>
          <Text style={styles.mini}>{r.carona.motorista.nome} · {r.vagas} vaga{r.vagas > 1 ? 's' : ''}</Text>
          <Text style={styles.preco}>{brl(r.carona.preco * r.vagas)}</Text>
        </View>
      </Cartao>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  resumo: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  data: { fontWeight: '700', color: colors.muted, textTransform: 'capitalize' },
  preco: { fontSize: 16, fontWeight: '900', color: colors.text },
  trajeto: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 6 },
  mini: { color: colors.muted, fontSize: 13 },
});
