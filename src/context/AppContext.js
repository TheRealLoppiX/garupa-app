import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { caronasExemplo } from '../data/seed';
import { uid } from '../utils/calc';

const CHAVE = 'garupa:v1';
const INICIAL = { user: null, corridas: [], minhasCaronas: [], reservas: [] };

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [estado, setEstado] = useState(INICIAL);
  const [carregado, setCarregado] = useState(false);
  // Rascunho do pedido de mototáxi (origem/destino escolhidos na tela inicial)
  const [rascunho, setRascunho] = useState({ origem: null, destino: null });
  // Corrida em andamento (não persistida)
  const [corridaAtiva, setCorridaAtiva] = useState(null);
  const [exemplos] = useState(caronasExemplo);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((raw) => raw && setEstado({ ...INICIAL, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setCarregado(true));
  }, []);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE, JSON.stringify(estado)).catch(() => {});
  }, [estado, carregado]);

  const atualizar = useCallback((fn) => setEstado((e) => ({ ...e, ...fn(e) })), []);

  // Todas as caronas (exemplos + publicadas pelo usuário) com vagas restantes calculadas
  const caronas = useMemo(() => {
    const todas = [...estado.minhasCaronas, ...exemplos];
    return todas
      .map((c) => {
        const reservadas = estado.reservas
          .filter((r) => r.caronaId === c.id && r.status === 'ativa')
          .reduce((s, r) => s + r.vagas, 0);
        return { ...c, vagasRestantes: c.vagas - reservadas - (c.reservasExternas || 0) };
      })
      .sort((a, b) => new Date(a.data) - new Date(b.data));
  }, [estado.minhasCaronas, estado.reservas, exemplos]);

  const acoes = useMemo(
    () => ({
      entrar: (user) => atualizar(() => ({ user: { ...user, desde: new Date().toISOString() } })),
      atualizarPerfil: (dados) => atualizar((e) => ({ user: { ...e.user, ...dados } })),
      sair: () => {
        setRascunho({ origem: null, destino: null });
        atualizar(() => ({ user: null }));
      },
      apagarTudo: () => {
        setRascunho({ origem: null, destino: null });
        setEstado(INICIAL);
      },
      salvarCorrida: (corrida) => atualizar((e) => ({ corridas: [{ ...corrida, id: corrida.id || uid() }, ...e.corridas] })),
      avaliarCorrida: (id, nota, comentario) =>
        atualizar((e) => ({ corridas: e.corridas.map((c) => (c.id === id ? { ...c, nota, comentario } : c)) })),
      publicarCarona: (carona) =>
        atualizar((e) => ({ minhasCaronas: [{ ...carona, id: uid(), minha: true, criadaEm: new Date().toISOString() }, ...e.minhasCaronas] })),
      cancelarCarona: (id) =>
        atualizar((e) => ({
          minhasCaronas: e.minhasCaronas.filter((c) => c.id !== id),
          reservas: e.reservas.map((r) => (r.caronaId === id ? { ...r, status: 'cancelada' } : r)),
        })),
      reservar: (carona, vagas) =>
        atualizar((e) => ({
          reservas: [
            { id: uid(), caronaId: carona.id, vagas, status: 'ativa', criadaEm: new Date().toISOString(), carona: { ...carona } },
            ...e.reservas,
          ],
        })),
      cancelarReserva: (id) =>
        atualizar((e) => ({ reservas: e.reservas.map((r) => (r.id === id ? { ...r, status: 'cancelada' } : r)) })),
    }),
    [atualizar]
  );

  const valor = {
    ...estado,
    carregado,
    caronas,
    rascunho,
    setRascunho,
    corridaAtiva,
    setCorridaAtiva,
    ...acoes,
  };

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
