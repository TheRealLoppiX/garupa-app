# 🏍️ Garupa — Mototáxi e Caronas no Sertão

Aplicativo móvel desenvolvido em **React Native (Expo)** que reúne em um só lugar duas formas de transporte muito usadas no interior do Nordeste: o **mototáxi** e a **carona solidária**.

> 📲 **Download do APK:** [Garupa-v1.0.0.apk](https://github.com/TheRealLoppiX/garupa-app/releases/download/v1.0.0/Garupa-v1.0.0.apk) · [página da release](https://github.com/TheRealLoppiX/garupa-app/releases/tag/v1.0.0)

---

## 💡 Proposta

Em cidades médias como **Petrolina-PE e Juazeiro-BA**, o mototáxi é o meio de transporte mais rápido e barato para trajetos curtos, mas ainda funciona “no grito”: o passageiro não sabe quanto vai pagar, quem é o piloto, nem tem como avisar alguém se algo der errado. Ao mesmo tempo, estudantes e trabalhadores fazem todos os dias os mesmos trajetos entre cidades e campi (ex.: Petrolina ⇄ Juazeiro, Centro ⇄ IF Sertão-PE Zona Rural) com assentos vazios no carro.

O **Garupa** resolve os dois problemas:

- **Mototáxi com preço justo e transparente**, calculado antes da corrida, com identificação do piloto e recursos de segurança;
- **Mural de caronas** para dividir custos de viagens entre cidades e campi da região.

**Público-alvo:** estudantes (IF Sertão-PE, UNIVASF), trabalhadores e moradores da região do Vale do São Francisco.

---

## ✅ Funcionalidades

### 1. Cadastro e perfil do usuário
- Cadastro com nome, celular (com máscara) e e-mail opcional, com validação dos campos.
- Edição dos dados no perfil, com estatísticas (corridas, caronas oferecidas, nota média dada).
- Cadastro de **contato de emergência**.
- Sair da conta e apagar todos os dados do aparelho.

### 2. Pedido de mototáxi com mapa e estimativa de preço
- Mapa interativo (OpenStreetMap/Leaflet) mostrando embarque, destino e trajeto.
- Escolha de locais por **busca** (sem diferenciar acentos) entre pontos de referência de Petrolina/Juazeiro ou pela **localização atual via GPS** (`expo-location`).
- Botão para inverter embarque/destino e **destinos rápidos** (aprende os destinos mais usados).
- Cálculo automático de **distância** (fórmula de Haversine com fator de rua), **tempo estimado** e **preço** (tarifa base + valor por km, com mínimo).
- Escolha da forma de pagamento: Pix, dinheiro ou cartão.

### 3. Acompanhamento da corrida em tempo real (simulado) + segurança
- Etapas da corrida: *procurando piloto → piloto a caminho → piloto chegou → em viagem → concluída*, com barra de progresso.
- Moto se movendo no mapa até o passageiro e depois até o destino.
- Dados do piloto: nome, nota, modelo/cor da moto e **placa**.
- **Compartilhar trajeto** com o contato de emergência pelo WhatsApp (ou menu de compartilhamento do sistema).
- Botão **SOS** que liga para o 190.
- Cancelamento gratuito antes do embarque.
- **Avaliação** do piloto com estrelas e comentário ao final.

### 4. Caronas: buscar e reservar
- Lista de caronas futuras com origem, destino, ponto de encontro, horário, preço por vaga e vagas restantes.
- Busca por cidade/ponto de saída e filtro por tipo de veículo (carro ou moto).
- Tela de detalhes com dados do motorista, veículo e observações.
- **Reserva de vagas** (escolha da quantidade), com controle de vagas disponíveis e indicação de carona lotada.
- Contato com o motorista pelo **WhatsApp** com mensagem pronta e cancelamento da reserva.

### 5. Oferecer carona
- Formulário para publicar uma carona: origem e destino (com sugestões de cidades), ponto de encontro, dia (próximos 6 dias), horário, veículo, modelo, número de vagas, valor e observações.
- Validações (horário no futuro, destino diferente da origem, formato HH:MM etc.).
- Mostra quanto o motorista recebe ao dividir os custos.
- A carona publicada aparece imediatamente na lista e pode ser cancelada.

### 6. Histórico e gastos
- Resumo com número de corridas, caronas, km rodados e **total gasto** (separado por mototáxi e caronas).
- Lista de corridas (concluídas e canceladas) com possibilidade de avaliar/reavaliar.
- Lista de reservas de carona com status (confirmada, realizada, cancelada).

> Todos os dados são salvos **localmente no aparelho** com `AsyncStorage`, então o app funciona sem servidor.

---

## 📱 Telas

<table>
  <tr>
    <td align="center"><img src="docs/1-login.jpg" width="220"><br><b>Cadastro</b></td>
    <td align="center"><img src="docs/2-inicio.jpg" width="220"><br><b>Pedir mototáxi</b></td>
    <td align="center"><img src="docs/3-corrida.jpg" width="220"><br><b>Corrida em andamento</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/4-avaliacao.jpg" width="220"><br><b>Avaliação do piloto</b></td>
    <td align="center"><img src="docs/5-caronas.jpg" width="220"><br><b>Lista de caronas</b></td>
    <td align="center"><img src="docs/6-reserva.jpg" width="220"><br><b>Reservar vaga</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/7-oferecer.jpg" width="220"><br><b>Oferecer carona</b></td>
    <td align="center"><img src="docs/8-historico.jpg" width="220"><br><b>Histórico e gastos</b></td>
    <td align="center"><img src="docs/9-perfil.jpg" width="220"><br><b>Perfil</b></td>
  </tr>
</table>

---

## 🛠️ Tecnologias

- [React Native](https://reactnative.dev/) + [Expo SDK 58](https://expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/) — navegação por arquivos (pilha + abas)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) — persistência local
- [expo-location](https://docs.expo.dev/versions/latest/sdk/location/) — GPS e geocodificação reversa
- [react-native-webview](https://github.com/react-native-webview/react-native-webview) + [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) — mapa sem necessidade de chave de API
- Context API do React para o estado global
- Linking / Share para WhatsApp, telefone e compartilhamento

## 📂 Estrutura

```
app/                    # Telas (Expo Router)
  _layout.js            # Pilha principal + proteção de rotas (login)
  login.js              # Cadastro
  (tabs)/               # Abas: index (mototáxi), caronas, historico, perfil
  local.js              # Busca de locais / GPS
  corrida.js            # Corrida em andamento + avaliação
  carona/[id].js        # Detalhes e reserva de carona
  oferecer.js           # Publicar carona
src/
  components/           # Componentes de UI e mapa (nativo e web)
  context/AppContext.js # Estado global + persistência
  data/                 # Locais da região, caronas e pilotos de exemplo
  utils/                # Cálculo de preço/distância, formatação, diálogos
```

---

## ▶️ Como executar

Pré-requisito: [Node.js](https://nodejs.org/) 20+.

```bash
npm install
npx expo start
```

- **No celular:** instale o app **Expo Go** e leia o QR Code exibido no terminal.
- **No navegador:** pressione `w` (ou rode `npm run web`).

## 📦 Gerando o APK

O APK é gerado na nuvem com o **EAS Build** (não precisa de Android Studio):

```bash
npx eas-cli@latest login          # conta gratuita em expo.dev
npx eas-cli@latest build -p android --profile preview
```

Ao final, o EAS mostra um link para baixar o `.apk`, que pode ser instalado diretamente no Android (permitindo “fontes desconhecidas”).

---

## ⚠️ Observações

- Este é um **projeto acadêmico**: pilotos, corridas e caronas de exemplo são **simulados**; não há pagamento real nem comunicação com servidores.
- As coordenadas dos pontos de referência são aproximadas.
- O mapa precisa de conexão com a internet para carregar.

## 👤 Autor

Projeto acadêmico desenvolvido no IF Sertão-PE.
