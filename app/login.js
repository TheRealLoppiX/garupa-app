import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Botao, Campo } from '../src/components/ui';
import { useApp } from '../src/context/AppContext';
import { formatarTelefone, somenteDigitos } from '../src/utils/calc';
import { colors } from '../src/theme';

export default function Login() {
  const { entrar } = useApp();
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [erros, setErros] = useState({});

  function enviar() {
    const e = {};
    if (nome.trim().split(' ').filter(Boolean).length < 2) e.nome = 'Informe nome e sobrenome.';
    const tel = somenteDigitos(telefone);
    if (tel.length < 10 || tel.length > 11) e.telefone = 'Telefone com DDD (10 ou 11 dígitos).';
    if (email && !/^\S+@\S+\.\S+$/.test(email)) e.email = 'E-mail inválido.';
    setErros(e);
    if (Object.keys(e).length) return;
    entrar({ nome: nome.trim(), telefone: tel, email: email.trim() });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.primary }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.topo}>
            <View style={styles.logo}>
              <Ionicons name="bicycle" size={44} color={colors.primary} />
            </View>
            <Text style={styles.titulo}>Garupa</Text>
            <Text style={styles.subtitulo}>Mototáxi e caronas no Sertão,{'\n'}rápido, barato e seguro.</Text>
          </View>
          <View style={styles.form}>
            <Text style={styles.formTitulo}>Crie sua conta</Text>
            <Campo rotulo="Nome completo" placeholder="Ex.: Maria da Silva" value={nome} onChangeText={setNome} erro={erros.nome} autoCapitalize="words" />
            <Campo
              rotulo="Celular (WhatsApp)"
              placeholder="(87) 99999-0000"
              value={formatarTelefone(telefone)}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
              erro={erros.telefone}
            />
            <Campo rotulo="E-mail (opcional)" placeholder="voce@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={erros.email} />
            <Botao titulo="Começar" icone="arrow-forward" variante="escuro" onPress={enviar} />
            <Text style={styles.nota}>Seus dados ficam salvos apenas neste aparelho.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', paddingVertical: 40 },
  logo: { width: 84, height: 84, borderRadius: 26, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 38, fontWeight: '900', color: colors.dark, marginTop: 12 },
  subtitulo: { fontSize: 16, color: colors.dark, textAlign: 'center', marginTop: 6, opacity: 0.8 },
  form: { flex: 1, backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
  formTitulo: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 18 },
  nota: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 14 },
});
