# Pontos & Quadrados

Jogo online para duas pessoas, feito em HTML/CSS/JavaScript, com Firebase Firestore para sincronização em tempo real e PWA para instalação na tela inicial.

## O que já está incluído

- Partidas para duas pessoas.
- Salas públicas e privadas com código.
- Busca de partida rápida por tamanho.
- Três tamanhos: rápida (5×5 pontos / 16 quadrados), média (7×7 / 36) e longa (9×9 / 64).
- Tabuleiro sincronizado em tempo real.
- Pontuação, inicial do jogador nos quadrados e jogada extra ao fechar quadrado.
- Regras com opção de não exibir novamente (preferência salva no navegador).
- PWA: manifest, service worker e ícones para instalar na tela inicial.
- Interface responsiva para celular, tablet e computador.

## 1. Criar e configurar o Firebase (necessário para jogar online)

O GitHub Pages hospeda os arquivos estáticos, mas não mantém salas online sozinho. O Firebase fornece o banco de dados em tempo real.

1. Acesse https://console.firebase.google.com/ e crie um projeto.
2. No projeto, adicione um aplicativo Web (ícone `</>`).
3. Copie a configuração do Firebase e preencha `firebase-config.js`.
4. Em **Authentication > Sign-in method**, habilite **Anonymous**.
5. Em **Firestore Database**, crie um banco de dados.
6. Abra a aba **Rules** do Firestore e cole o conteúdo de `firestore.rules`. Clique em **Publish**.

> Importante: as regras incluídas permitem que usuários autenticados leiam e atualizem documentos de salas. São adequadas para um protótipo entre pessoas conhecidas, mas não são uma proteção antifraude robusta: um cliente modificado poderia tentar alterar o estado de uma partida. Para um lançamento público maior, recomendo mover a validação das jogadas para Cloud Functions e restringir as regras do Firestore.

## 2. Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `pontos-e-quadrados`).
2. Envie todos os arquivos e a pasta `icons`.
3. No repositório, abra **Settings > Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub fornecer o endereço do site.

O site precisa ser servido por HTTPS para que a instalação PWA e o service worker funcionem corretamente. O GitHub Pages já oferece HTTPS.

## 3. Instalar como aplicativo

- **Android (Chrome):** abra o endereço publicado, menu ⋮ > Instalar app ou Adicionar à tela inicial.
- **iPhone/iPad (Safari):** abra o endereço, toque em Compartilhar > Adicionar à Tela de Início.
- **Computador (Chrome/Edge):** use o ícone de instalação na barra de endereço, quando disponível.

O aplicativo precisa de internet para criar e sincronizar partidas. O shell do site pode abrir em cache, mas o jogo online não funciona offline.

## Regras

1. Cada jogada liga dois pontos vizinhos na horizontal ou vertical.
2. Não são permitidas diagonais.
3. Ao fechar um quadrado, ele recebe a cor e a inicial do jogador.
4. Quem fecha um quadrado ganha outra jogada.
5. Quando todos os quadrados estiverem fechados, vence quem conquistou mais.

## Observações do protótipo

- O código da sala é curto e funciona como convite.
- Salas públicas aparecem na lista e podem ser encontradas pela partida rápida.
- A preferência de regras é salva localmente em cada navegador (`localStorage`).
- Não há ainda chat, reconexão com reserva de lugar após abandono, histórico de partidas ou sistema de contas.
- Salas abandonadas não são apagadas automaticamente; para uma versão pública, adicione uma rotina de limpeza com Cloud Functions.
