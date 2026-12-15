import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Botao, Campo, Cartao, Chip } from '../src/components/ui';
import { useApp } from '../src/context/AppContext';
import { CIDADES } from '../src/data/lugares';
import { brl } from '../src/utils/calc';
import { avisar } from '../src/utils/dialog';
import { colors } from '../src/theme';

function proximosDias() {
  const nomes = ['Hoje', 'Amanhã'];
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { offset: i, rotulo: nomes[i] || d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }) };
  });
}

export default function Oferecer() {
  const { user, publicarCarona } = useApp();
  const [origem, setOrigem] = useState('Petrolina');
  const [destino, setDestino] = useState('');
  const [saida, setSaida] = useState('');
  const [dia, setDia] = useState(1);
  const [hora, setHora] = useState('07:00');
  const [veiculo, setVeiculo] = useState('carro');
  const [modelo, setModelo] = useState('');
  const [vagas, setVagas] = useState(3);
  const [preco, setPreco] = useState('5');
  const [obs, setObs] = useState('');
  const [erros, setErros] = useState({});

  function mascaraHora(t) {
    const d = t.replace(/\D/g, '').slice(0, 4);
    setHora(d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d);
  }

  function publicar() {
    const e = {};
    if (origem.trim().length < 3) e.origem = 'Informe a cidade de origem.';
    if (destino.trim().length < 3) e.destino = 'Informe o destino.';
    else if (destino.trim().toLowerCase() === origem.trim().toLowerCase()) e.destino = 'Destino igual à origem.';
    if (saida.trim().length < 3) e.saida = 'Informe o ponto de encontro.';
    if (modelo.trim().length < 3) e.modelo = 'Ex.: Fiat Uno branco.';
    const m = /^(\d{2}):(\d{2})$/.exec(hora);
    const data = new Date();
    data.setDate(data.getDate() + dia);
    if (!m || +m[1] > 23 || +m[2] > 59) e.hora = 'Use o formato HH:MM.';
    else {
      data.setHours(+m[1], +m[2], 0, 0);
      if (data.getTime() < Date.now() + 10 * 60 * 1000) e.hora = 'Escolha um horário pelo menos 10 min no futuro.';
    }
    const valor = parseFloat(preco.replace(',', '.'));
    if (!(valor >= 0) || valor > 500) e.preco = 'Valor inválido.';
    setErros(e);
    if (Object.keys(e).length) return;

    publicarCarona({
      origem: origem.trim(),
      destino: destino.trim(),
      saida: saida.trim(),
      data: data.toISOString(),
      vagas: veiculo === 'moto' ? 1 : vagas,
      preco: valor,
      veiculo,
      modelo: modelo.trim(),
      obs: obs.trim(),
      motorista: { nome: user.nome, telefone: user.telefone },
    });
    avisar('Carona publicada! 🚗', 'Ela já aparece na lista para outros passageiros.');
    router.canGoBack() ? router.back() : router.replace('/caronas');
  }

  const vagasEfetivas = veiculo === 'moto' ? 1 : vagas;
  const valorNum = parseFloat(preco.replace(',', '.')) || 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.secao}>Trajeto</Text>
        <Campo rotulo="Saindo de" value={origem} onChangeText={setOrigem} erro={erros.origem} />
        <Sugestoes valor={origem} onEscolher={setOrigem} />
        <Campo rotulo="Indo para" placeholder="Ex.: Juazeiro" value={destino} onChangeText={setDestino} erro={erros.destino} />
        <Sugestoes valor={destino} onEscolher={setDestino} excluir={origem} />
        <Campo rotulo="Ponto de encontro" placeholder="Ex.: Em frente à UNIVASF" value={saida} onChangeText={setSaida} erro={erros.saida} />

        <Text style={styles.secao}>Quando</Text>
        <View style={styles.linhaChips}>
          {proximosDias().map((d) => (
            <Chip key={d.offset} texto={d.rotulo} ativo={dia === d.offset} onPress={() => setDia(d.offset)} />
          ))}
        </View>
        <Campo rotulo="Horário de saída" value={hora} onChangeText={mascaraHora} keyboardType="number-pad" placeholder="07:00" erro={erros.hora} />

        <Text style={styles.secao}>Veículo</Text>
        <View style={styles.linhaChips}>
          <Chip texto="Carro" icone="car-outline" ativo={veiculo === 'carro'} onPress={() => setVeiculo('carro')} />
          <Chip texto="Moto" icone="bicycle-outline" ativo={veiculo === 'moto'} onPress={() => setVeiculo('moto')} />
        </View>
        <Campo rotulo="Modelo e cor" placeholder={veiculo === 'moto' ? 'Ex.: Honda CG 160 preta' : 'Ex.: Fiat Uno branco'} value={modelo} onChangeText={setModelo} erro={erros.modelo} />
        {veiculo === 'carro' ? (
          <>
            <Text style={styles.rotulo}>Vagas oferecidas</Text>
            <View style={styles.linhaChips}>
              {[1, 2, 3, 4].map((n) => (
                <Chip key={n} texto={String(n)} ativo={vagas === n} onPress={() => setVagas(n)} />
              ))}
            </View>
          </>
        ) : (
          <Text style={[styles.rotulo, { marginBottom: 14 }]}>Carona de moto: 1 vaga (leve capacete extra).</Text>
        )}
        <Campo rotulo="Valor por vaga (R$)" value={preco} onChangeText={setPreco} keyboardType="decimal-pad" erro={erros.preco} />
        <Campo rotulo="Observações (opcional)" placeholder="Ex.: Aceito Pix, sem bagagem grande" value={obs} onChangeText={setObs} multiline />

        <Cartao estilo={{ backgroundColor: colors.primarySoft, marginBottom: 14 }}>
          <Text style={{ color: colors.text }}>
            Com {vagasEfetivas} passageiro{vagasEfetivas > 1 ? 's' : ''} você divide os custos e recebe até{' '}
            <Text style={{ fontWeight: '900' }}>{brl(valorNum * vagasEfetivas)}</Text>.
          </Text>
        </Cartao>
        <Botao titulo="Publicar carona" icone="megaphone-outline" onPress={publicar} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Sugestoes({ valor, onEscolher, excluir }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: -6, marginBottom: 10 }} keyboardShouldPersistTaps="handled">
      {CIDADES.filter((c) => c !== excluir).map((c) => (
        <Chip key={c} texto={c} ativo={valor === c} onPress={() => onEscolher(c)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  secao: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 12, marginTop: 6 },
  rotulo: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  linhaChips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
});
