import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useApp } from '../src/context/AppContext';
import { LUGARES } from '../src/data/lugares';
import { avisar } from '../src/utils/dialog';
import { colors } from '../src/theme';

const normalizar = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function EscolherLocal() {
  const { campo = 'destino' } = useLocalSearchParams();
  const { rascunho, setRascunho } = useApp();
  const [busca, setBusca] = useState('');
  const [localizando, setLocalizando] = useState(false);

  const lista = useMemo(() => {
    const b = normalizar(busca.trim());
    return LUGARES.filter((l) => !b || normalizar(l.nome + ' ' + l.detalhe).includes(b));
  }, [busca]);

  function escolher(lugar) {
    setRascunho({ ...rascunho, [campo]: lugar });
    router.canGoBack() ? router.back() : router.replace('/');
  }

  async function usarGps() {
    try {
      setLocalizando(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        avisar('Permissão negada', 'Ative a localização para usar sua posição atual.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: lat, longitude: lng } = pos.coords;
      let detalhe = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      try {
        const [end] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
        if (end) detalhe = [end.street, end.streetNumber, end.district || end.subregion].filter(Boolean).join(', ') || detalhe;
      } catch {}
      escolher({ id: 'gps-' + Date.now(), nome: 'Minha localização', detalhe, lat, lng });
    } catch (e) {
      avisar('Não foi possível obter sua localização', 'Verifique se o GPS está ligado e tente novamente.');
    } finally {
      setLocalizando(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.topo}>
        <Text style={styles.titulo}>{campo === 'origem' ? 'Onde você está?' : 'Para onde vai?'}</Text>
        <View style={styles.busca}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            autoFocus
            placeholder="Buscar local ou bairro"
            placeholderTextColor="#9CA3AF"
            value={busca}
            onChangeText={setBusca}
            style={styles.input}
          />
          {busca ? (
            <Pressable onPress={() => setBusca('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <FlatList
        data={lista}
        keyExtractor={(i) => i.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          campo === 'origem' ? (
            <Pressable style={styles.item} onPress={usarGps} disabled={localizando}>
              <View style={[styles.icone, { backgroundColor: '#DBEAFE' }]}>
                {localizando ? <ActivityIndicator color={colors.blue} /> : <Ionicons name="navigate" size={20} color={colors.blue} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.nome, { color: colors.blue }]}>Usar minha localização atual</Text>
                <Text style={styles.detalhe}>Pelo GPS do celular</Text>
              </View>
            </Pressable>
          ) : null
        }
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.muted, padding: 24 }}>Nenhum local encontrado.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => escolher(item)}>
            <View style={styles.icone}>
              <Ionicons name="location-outline" size={20} color={colors.dark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nome}>{item.nome}</Text>
              <Text style={styles.detalhe}>{item.detalhe}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topo: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: colors.border },
  titulo: { fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 12 },
  busca: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bg, borderRadius: 12, paddingHorizontal: 12 },
  input: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, fontSize: 16, color: colors.text },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: colors.bg },
  icone: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  nome: { fontSize: 16, fontWeight: '600', color: colors.text },
  detalhe: { color: colors.muted, marginTop: 2, fontSize: 13 },
});
