# Pontos & Quadrados

Jogo local para duas pessoas, feito em HTML, CSS e JavaScript. Os dois jogadores usam o mesmo celular, tablet ou computador e se alternam a cada jogada — como no jogo de papel e caneta.

## O que está incluído

- Dois jogadores no mesmo aparelho (sem Firebase, contas, salas ou conexão online).
- Três tamanhos: rápida (5×5 pontos / 16 quadrados), média (7×7 / 36) e longa (9×9 / 64).
- Pontuação, cores e inicial do jogador nos quadrados conquistados.
- Jogada extra quando um jogador fecha um ou mais quadrados.
- Regras com opção de não exibir novamente (preferência salva no navegador).
- PWA: manifest, service worker e ícones para instalar na tela inicial.
- Interface responsiva para celular, tablet e computador.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `pontos-e-quadrados`).
2. Envie os arquivos desta pasta e a pasta `icons`.
3. No repositório, abra **Settings > Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`, depois salve.
6. Aguarde o GitHub fornecer o endereço do site.

O GitHub Pages oferece HTTPS, necessário para a instalação PWA e o service worker.

## Instalar como aplicativo

- **Android (Chrome):** abra o endereço publicado, menu ⋮ > Instalar app ou Adicionar à tela inicial.
- **iPhone/iPad (Safari):** abra o endereço, toque em Compartilhar > Adicionar à Tela de Início.
- **Computador (Chrome/Edge):** use o ícone de instalação na barra de endereço, quando disponível.

Depois de carregar o jogo uma primeira vez, o service worker pode manter os arquivos disponíveis em cache para uso offline.

## Regras

1. Cada jogada liga dois pontos vizinhos na horizontal ou vertical.
2. Não são permitidas diagonais.
3. Ao fechar um quadrado, ele recebe a cor e a inicial de quem completou o quarto lado.
4. Quem fecha um quadrado ganha outra jogada.
5. Quando todos os quadrados estiverem fechados, vence quem conquistou mais.

## Como jogar presencialmente

1. Uma pessoa informa o nome do Jogador 1 e a outra o do Jogador 2.
2. Escolham o tamanho do tabuleiro e toquem em **Começar partida**.
3. Os jogadores se alternam e passam o aparelho após cada jogada. Se alguém fechar um quadrado, joga novamente.
