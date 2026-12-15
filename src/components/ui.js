import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, shadow } from '../theme';

export function Botao({ titulo, onPress, variante = 'primario', icone, desativado, estilo }) {
  const v = VARIANTES[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: v.bg, borderColor: v.borda },
        pressed && { opacity: 0.8 },
        desativado && { opacity: 0.45 },
        estilo,
      ]}
    >
      {icone ? <Ionicons name={icone} size={20} color={v.cor} style={{ marginRight: 8 }} /> : null}
      <Text style={[styles.botaoTexto, { color: v.cor }]}>{titulo}</Text>
    </Pressable>
  );
}

const VARIANTES = {
  primario: { bg: colors.primary, cor: colors.dark, borda: colors.primary },
  escuro: { bg: colors.dark, cor: '#fff', borda: colors.dark },
  contorno: { bg: 'transparent', cor: colors.dark, borda: colors.border },
  perigo: { bg: '#FEE2E2', cor: colors.danger, borda: '#FEE2E2' },
};

export function Cartao({ children, estilo }) {
  return <View style={[styles.cartao, estilo]}>{children}</View>;
}

export function Campo({ rotulo, erro, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      {rotulo ? <Text style={styles.rotulo}>{rotulo}</Text> : null}
      <TextInput
        placeholderTextColor="#9CA3AF"
        {...props}
        style={[styles.input, erro && { borderColor: colors.danger }, props.multiline && { height: 90, textAlignVertical: 'top' }]}
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

export function Chip({ texto, ativo, onPress, icone }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, ativo && styles.chipAtivo]} accessibilityRole="button" accessibilityState={{ selected: !!ativo }}>
      {icone ? <Ionicons name={icone} size={16} color={ativo ? colors.dark : colors.muted} style={{ marginRight: 6 }} /> : null}
      <Text style={[styles.chipTexto, ativo && { color: colors.dark, fontWeight: '700' }]}>{texto}</Text>
    </Pressable>
  );
}

export function Estrelas({ nota = 0, tamanho = 18, onChange }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={onChange ? () => onChange(n) : undefined} disabled={!onChange} hitSlop={6} accessibilityLabel={`${n} estrela${n > 1 ? 's' : ''}`}>
          <Ionicons name={n <= nota ? 'star' : 'star-outline'} size={tamanho} color={colors.primary} style={{ marginRight: 4 }} />
        </Pressable>
      ))}
    </View>
  );
}

export function Vazio({ icone, titulo, texto }) {
  return (
    <View style={{ alignItems: 'center', padding: 32 }}>
      <Ionicons name={icone} size={48} color="#D1D5DB" />
      <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 12 }}>{titulo}</Text>
      {texto ? <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 6 }}>{texto}</Text> : null}
    </View>
  );
}

export function Avatar({ nome = '?', tamanho = 44, cor = colors.primary }) {
  const iniciais = nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  return (
    <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: cor, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontWeight: '800', color: colors.dark, fontSize: tamanho * 0.38 }}>{iniciais}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  botao: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, borderWidth: 1.5,
  },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  cartao: { backgroundColor: colors.card, borderRadius: 18, padding: 16, ...shadow },
  rotulo: { fontSize: 13, fontWeight: '600', color: colors.muted, marginBottom: 6 },
  input: {
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.text,
  },
  erro: { color: colors.danger, fontSize: 12, marginTop: 4 },
  chip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.border, marginRight: 8, marginBottom: 8,
  },
  chipAtivo: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipTexto: { color: colors.muted, fontWeight: '600' },
});
