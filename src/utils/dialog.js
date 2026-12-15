import { Alert, Platform } from 'react-native';

// Alert.alert não exibe botões na versão web; usa window.confirm/alert nesse caso.
export function confirmar(titulo, mensagem, onOk, textoOk = 'Confirmar') {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n\n${mensagem}`)) onOk();
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Voltar', style: 'cancel' },
    { text: textoOk, style: 'destructive', onPress: onOk },
  ]);
}

export function avisar(titulo, mensagem) {
  if (Platform.OS === 'web') window.alert(`${titulo}\n\n${mensagem}`);
  else Alert.alert(titulo, mensagem);
}
