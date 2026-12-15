import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Avatar, Botao, Campo, Cartao } from '../../src/components/ui';
import { useApp } from '../../src/context/AppContext';
import { formatarTelefone, somenteDigitos } from '../../src/utils/calc';
import { avisar, confirmar } from '../../src/utils/dialog';
import { colors } from '../../src/theme';

export default function Perfil() {
  const { user, corridas, minhasCaronas, atualizarPerfil, sair, apagarTudo } = useApp();
  const [nome, setNome] = useState(user.nome);
  const [telefone, setTelefone] = useState(user.telefone);
  const [contato, setContato] = useState(user.emergencia?.nome || '');
  const [telContato, setTelContato] = useState(user.emergencia?.telefone || '');
  const [erros, setErros] = useState({});

  const notas = corridas.filter((c) => c.nota);
  const media = notas.length ? notas.reduce((s, c) => s + c.nota, 0) / notas.length : null;

  function salvar() {
    const e = {};
    if (nome.trim().split(' ').filter(Boolean).length < 2) e.nome = 'Informe nome e sobrenome.';
    const tel = somenteDigitos(telefone);
    if (tel.length < 10) e.telefone = 'Telefone inválido.';
    const telC = somenteDigitos(telContato);
    if (telC && telC.length < 10) e.telContato = 'Telefone inválido.';
    if (telC && !contato.trim()) e.contato = 'Informe o nome do contato.';
    setErros(e);
    if (Object.keys(e).length) return;
    atualizarPerfil({
      nome: nome.trim(),
      telefone: tel,
      emergencia: telC ? { nome: contato.trim(), telefone: telC } : null,
    });
    avisar('Perfil salvo', 'Suas informações foram atualizadas.');
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Cartao estilo={{ alignItems: 'center' }}>
        <Avatar nome={user.nome} tamanho={72} />
        <Text style={styles.nome}>{user.nome}</Text>
        <Text style={styles.muted}>Passageiro desde {new Date(user.desde).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</Text>
        <View style={styles.stats}>
          <Stat valor={corridas.filter((c) => c.status === 'concluida').length} rotulo="corridas" />
          <Stat valor={minhasCaronas.length} rotulo="caronas oferecidas" />
          <Stat valor={media ? media.toFixed(1) : '—'} rotulo="nota média dada" />
        </View>
      </Cartao>

      <Text style={styles.secao}>Meus dados</Text>
      <Campo rotulo="Nome" value={nome} onChangeText={setNome} erro={erros.nome} />
      <Campo rotulo="Celular" value={formatarTelefone(telefone)} onChangeText={setTelefone} keyboardType="phone-pad" erro={erros.telefone} />

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 4 }}>
        <Ionicons name="shield-checkmark" size={18} color={colors.danger} />
        <Text style={[styles.secao, { marginTop: 0, marginBottom: 0, marginLeft: 6 }]}>Contato de emergência</Text>
      </View>
      <Text style={[styles.muted, { marginBottom: 12 }]}>Durante a corrida, o botão “Compartilhar” envia seu trajeto para este contato pelo WhatsApp.</Text>
      <Campo rotulo="Nome do contato" placeholder="Ex.: Mãe" value={contato} onChangeText={setContato} erro={erros.contato} />
      <Campo rotulo="Celular do contato" placeholder="(87) 99999-0000" value={formatarTelefone(telContato)} onChangeText={setTelContato} keyboardType="phone-pad" erro={erros.telContato} />

      <Botao titulo="Salvar alterações" icone="save-outline" onPress={salvar} />
      <Botao titulo="Sair da conta" icone="log-out-outline" variante="contorno" estilo={{ marginTop: 10 }} onPress={() => confirmar('Sair?', 'Seu histórico continuará salvo neste aparelho.', sair, 'Sair')} />
      <Botao
        titulo="Apagar todos os meus dados"
        icone="trash-outline"
        variante="perigo"
        estilo={{ marginTop: 10 }}
        onPress={() => confirmar('Apagar tudo?', 'Perfil, histórico, reservas e caronas publicadas serão apagados deste aparelho. Isso não pode ser desfeito.', apagarTudo, 'Apagar')}
      />
      <Text style={[styles.muted, { textAlign: 'center', marginTop: 20, fontSize: 12 }]}>Garupa v1.0.0 · Projeto acadêmico</Text>
    </ScrollView>
  );
}

function Stat({ valor, rotulo }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: '900', color: colors.text }}>{valor}</Text>
      <Text style={{ color: colors.muted, fontSize: 11, textAlign: 'center' }}>{rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  nome: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10 },
  muted: { color: colors.muted, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderColor: colors.border, alignSelf: 'stretch' },
  secao: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 22, marginBottom: 12 },
});
