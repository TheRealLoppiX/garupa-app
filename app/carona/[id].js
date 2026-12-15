import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, Botao, Cartao, Vazio } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { brl, formatarData, formatarTelefone } from '../../src/utils/calc';
import { avisar, confirmar } from '../../src/utils/dialog';
import { colors } from '../../src/theme';

export default function DetalheCarona() {
  const { id } = useLocalSearchParams();
  const { caronas, reservas, reservar, cancelarReserva, cancelarCarona, user } = useApp();
  const [vagas, setVagas] = useState(1);
  const c = caronas.find((x) => x.id === id);

  if (!c) return <Vazio icone="alert-circle-outline" titulo="Carona não encontrada" texto="Ela pode ter sido cancelada." />;

  const minhaReserva = reservas.find((r) => r.caronaId === c.id && r.status === 'ativa');
  const passou = new Date(c.data).getTime() < Date.now();
  const max = Math.max(0, c.vagasRestantes);

  function confirmarReserva() {
    confirmar(
      'Confirmar reserva',
      `${vagas} vaga${vagas > 1 ? 's' : ''} de ${c.origem} para ${c.destino}\n${formatarData(c.data)}\nTotal: ${brl(c.preco * vagas)} (pago ao motorista)`,
      () => {
        reservar(c, vagas);
        avisar('Reserva confirmada! 🎉', 'Combine os detalhes do embarque com o motorista pelo WhatsApp.');
      },
      'Reservar'
    );
  }

  function whatsapp() {
    const msg = `Olá, ${c.motorista.nome.split(' ')[0]}! Sou ${user.nome} e reservei ${minhaReserva?.vagas || 1} vaga(s) na sua carona ${c.origem} → ${c.destino} (${formatarData(c.data)}) pelo Garupa.`;
    Linking.openURL(`https://wa.me/55${c.motorista.telefone}?text=${encodeURIComponent(msg)}`);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Cartao>
        <Text style={styles.data}>{formatarData(c.data)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cidade}>{c.origem}</Text>
            <Text style={styles.muted}>Saída: {c.saida}</Text>
          </View>
          <Ionicons name="arrow-forward" size={22} color={colors.primaryDark} style={{ marginHorizontal: 8 }} />
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Text style={[styles.cidade, { textAlign: 'right' }]}>{c.destino}</Text>
          </View>
        </View>
        <View style={styles.infos}>
          <Info icone="cash-outline" titulo="Por vaga" valor={brl(c.preco)} />
          <Info icone="people-outline" titulo="Vagas" valor={max > 0 ? `${max} de ${c.vagas}` : 'Lotada'} />
          <Info icone={c.veiculo === 'moto' ? 'bicycle-outline' : 'car-outline'} titulo="Veículo" valor={c.veiculo === 'moto' ? 'Moto' : 'Carro'} />
        </View>
      </Cartao>

      <Cartao estilo={{ marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Avatar nome={c.motorista.nome} tamanho={52} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.nome}>{c.minha ? `${c.motorista.nome} (você)` : c.motorista.nome}</Text>
            {c.motorista.nota ? <Text style={styles.muted}>★ {c.motorista.nota.toFixed(1)} · motorista verificado</Text> : <Text style={styles.muted}>{formatarTelefone(c.motorista.telefone)}</Text>}
          </View>
        </View>
        <Text style={[styles.muted, { marginTop: 10 }]}>{c.modelo}</Text>
        {c.obs ? (
          <View style={styles.obs}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.muted} />
            <Text style={{ flex: 1, marginLeft: 8, color: colors.text }}>{c.obs}</Text>
          </View>
        ) : null}
      </Cartao>

      {c.minha ? (
        <Botao
          titulo="Cancelar minha carona"
          variante="perigo"
          icone="trash-outline"
          estilo={{ marginTop: 16 }}
          onPress={() => confirmar('Cancelar carona?', 'Ela deixará de aparecer para os passageiros.', () => { cancelarCarona(c.id); router.canGoBack() ? router.back() : router.replace('/caronas'); }, 'Cancelar carona')}
        />
      ) : minhaReserva ? (
        <Cartao estilo={{ marginTop: 16, backgroundColor: '#DCFCE7' }}>
          <Text style={{ fontWeight: '800', color: colors.success, fontSize: 16 }}>
            ✓ Você reservou {minhaReserva.vagas} vaga{minhaReserva.vagas > 1 ? 's' : ''} · {brl(c.preco * minhaReserva.vagas)}
          </Text>
          <Botao titulo="Falar no WhatsApp" icone="logo-whatsapp" variante="escuro" onPress={whatsapp} estilo={{ marginTop: 12 }} />
          <Botao
            titulo="Cancelar reserva"
            variante="contorno"
            estilo={{ marginTop: 8 }}
            onPress={() => confirmar('Cancelar reserva?', 'Sua vaga será liberada para outra pessoa.', () => cancelarReserva(minhaReserva.id), 'Cancelar reserva')}
          />
        </Cartao>
      ) : passou ? (
        <Text style={[styles.muted, { textAlign: 'center', marginTop: 20 }]}>Esta carona já partiu.</Text>
      ) : max > 0 ? (
        <Cartao estilo={{ marginTop: 16 }}>
          <Text style={styles.nome}>Quantas vagas?</Text>
          <View style={styles.stepper}>
            <Passo icone="remove" onPress={() => setVagas((v) => Math.max(1, v - 1))} desativado={vagas <= 1} />
            <Text style={styles.qtd}>{vagas}</Text>
            <Passo icone="add" onPress={() => setVagas((v) => Math.min(max, v + 1))} desativado={vagas >= max} />
          </View>
          <Botao titulo={`Reservar · ${brl(c.preco * vagas)}`} icone="checkmark-circle" onPress={confirmarReserva} />
        </Cartao>
      ) : (
        <Text style={[styles.muted, { textAlign: 'center', marginTop: 20 }]}>Carona lotada 😕</Text>
      )}
    </ScrollView>
  );
}

function Info({ icone, titulo, valor }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Ionicons name={icone} size={20} color={colors.primaryDark} />
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{titulo}</Text>
      <Text style={{ fontWeight: '800', color: colors.text, marginTop: 2 }}>{valor}</Text>
    </View>
  );
}

function Passo({ icone, onPress, desativado }) {
  return (
    <Pressable onPress={onPress} disabled={desativado} style={[styles.passo, desativado && { opacity: 0.35 }]}>
      <Ionicons name={icone} size={22} color={colors.dark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  data: { fontWeight: '700', color: colors.primaryDark, textTransform: 'capitalize' },
  cidade: { fontSize: 20, fontWeight: '900', color: colors.text },
  muted: { color: colors.muted, marginTop: 2 },
  infos: { flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderColor: colors.border },
  nome: { fontSize: 17, fontWeight: '800', color: colors.text },
  obs: { flexDirection: 'row', marginTop: 12, backgroundColor: colors.bg, padding: 12, borderRadius: 12 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 16 },
  passo: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  qtd: { fontSize: 28, fontWeight: '900', marginHorizontal: 28, color: colors.text },
});
