# 🎲 Jogos Matemáticos PIPA — 6º Ano (website para GitHub Pages — v13)

Website completo e autônomo com os **7 jogos digitais do 6º Ano** (Componente Curricular AFMAT02 — Jogos Matemáticos / Programa PIPA — SEE-MG / Metodologia Mind Lab):

1. **Let's Go** (`jogos/lets-go.html`) — soma de 2 dados, espaço amostral de 36 pares, probabilidade e risco (`EF06MA30`)
2. **Decifrando Códigos** (`jogos/decifrando-codigos.html`) — ordenação (0 a 11), intervalos, desigualdades e dedução (`EF06MA01`)
3. **Gamão** (`jogos/gamao.html`) — contagem, múltiplos (duplos 4×), divisores de 24 e probabilidade (`EF06MA06`)
4. **Equilíbrio** (`jogos/equilibrio.html`) — múltiplos, parcelas iguais e visão espacial hexagonal (`EF06MA03`)
5. **Formas e Cores** (`jogos/formas-e-cores.html`) — poliominós, área, perímetro e frações de 484 (`EF06MA24`)
6. **Quatro Elementos** (`jogos/quatro-elementos.html`) — fração de quantidade (13/52 = 1/4), soma 1 + … + 12 = 78 (`EF06MA09`)
7. **Mancala** (`jogos/mancala.html`) — divisão euclidiana (S = 13 × q + r) e jogos africanos de semeadura (`EF06MA03`)

## ✨ O que mudou na versão 11

### Correções (antes de usar em sala)
- **Vitória registrada por evento do jogo**, nunca pela leitura do texto da tela. Acabaram a vitória falsa do Quatro Elementos ("Bot Terra venceu o altar"), a derrota que virava vitória no Let's Go ("VITÓRIA DE COMPUTADOR") e as vitórias em dobro (Mancala, Equilíbrio, Formas e Cores). Cada partida conta uma única vez.
- **Previsão vale uma vez por jogada.** Depois de responder, as opções travam até a próxima jogada no tabuleiro.
- **Detetive de Falácias ligado ao tabuleiro:** o toque no tabuleiro é validado como contraexemplo (e não vira jogada enquanto o modo está ativo).
- **Rascunho Espacial e Ponto de Virada retirados** (não tinham efeito real; o Ponto de Virada mostrava um texto inventado). No lugar, o **fim de partida** mostra o placar e a melhor jogada real.
- **`manifest.webmanifest` e ícones incluídos**: o site pode ser instalado como aplicativo e funciona offline após a 1ª visita. O service worker agora busca a versão nova quando há internet.
- **Conteúdo matemático corrigido:** "menor múltiplo comum" (MMC), falácia 3 da Mancala, Quatro Elementos com 1 a 12 + Mago (sem "Curinga" nem 13), trilhas do Let's Go (não são proporcionais: 13 : 3 ≠ 6 : 1), puzzle do Equilíbrio com a regra real do jogo, falácia do duplo no Gamão, explicação da peça #1 no Decifrando.
- **Alternativas embaralhadas** a cada abertura e com tamanhos parecidos (a certa deixou de ser sempre a "A" e a mais longa). Cada erro tem um retorno específico.
- **Grade Zebra não revela mais se um chute está certo:** só premia quando a lógica obriga o número.
- **Empate no Quatro Elementos não favorece mais o estudante:** os pontos do altar são divididos (divisão com resto; o resto fica no altar).

### Tela enxuta (tabuleiro primeiro)
- No celular, o tabuleiro aparece na primeira tela (antes a faixa de status ficava ~2 telas abaixo).
- Acessibilidade em um único botão **♿**; regras, dicas, desafios e configurações na gaveta **🧰 Ajuda**.
- **Tutorial jogável de 3 passos** na primeira visita de cada jogo (o 2º passo só avança quando o estudante joga).
- **Ferramentas liberadas aos poucos** (uma nova a cada partida concluída). O professor pode liberar tudo na própria gaveta.

### Raciocínio dentro da jogada
- **Mancala (piloto):** em até 3 momentos decisivos por partida o jogo pede **prever** onde cai a última semente (tocando no tabuleiro), **justificar**, **testar** (animação) e **comparar**, com retorno para o erro cometido (ex.: contar o armazém da IA). Trilha de **15 quebra-cabeças** em 3 níveis com **números sorteados a cada tentativa**, **Modo Criador** com código para trocar entre duplas, conta rápida com números novos, opção de 6 sementes por cova, árvore que cresce no armazém e história da família Mancala.
- **Let's Go:** o Oráculo começa fechado; antes de abrir, o estudante aposta se o risco é seguro, médio ou arriscado. Botão para **simular 100 lançamentos** e comparar com os 36 pares.
- **Decifrando Códigos:** bônus por acertar sem chute (quando só um número é possível).
- **Equilíbrio:** pontos possíveis escondidos até o estudante pedir para conferir; combo visível sobre o tabuleiro (ex.: 2 × (5×7 + 3×4) = 94); em tela de toque, 1º toque mostra o Raio-X e o 2º encaixa.
- **Dica em 3 degraus:** pergunta → destaque no tabuleiro → exemplo parecido.
- **Partidas rápidas:** Gamão em versão curta (8 peças) e Formas e Cores em tabuleiro 14 × 14.

### Motivação e professor
- **3 estrelas por jogo:** vencer, cumprir uma meta matemática e explicar a estratégia (a explicação é avaliada como sem motivo, parcial ou completa).
- **Expedição PIPA** no portal: 7 territórios e uma pipa que se completa com as vitórias, mais a **missão da semana** (mesma semente para a turma toda) com meta coletiva.
- **Painel do Professor → 📈 Habilidades:** acertos por habilidade, erros mais frequentes e qualidade das justificativas, a partir das jogadas e respostas reais (também no CSV e no boletim copiado). Roteiro de **fechamento de 5 minutos** em cada estação.

## 🚀 Como publicar no GitHub Pages

1. **Extraia** este `.zip` numa pasta do computador.
2. Em [github.com](https://github.com), crie um repositório público (ex.: `jogos-matematica-6ano`).
3. Clique em **"uploading an existing file"** e arraste **todo o conteúdo extraído**: `index.html`, `README.md`, `manifest.webmanifest`, `sw.js`, a pasta `assets/` (com `icons/`) e a pasta `jogos/`.
4. Clique em **Commit changes**.
5. Vá em **Settings → Pages**.
6. Em **Build and deployment → Source**, escolha **Deploy from a branch**, a branch **`main`** e a pasta **`/ (root)`**, e clique em **Save**.
7. Em cerca de 1 minuto o link público estará no ar.

> Se você já publicou uma versão anterior, basta substituir os arquivos. Quem já abriu o site recebe a versão nova na próxima visita com internet.

## 🧪 Observações e validação da versão 13
- O progresso (medalhas, estrelas, habilidades) fica salvo **no navegador** de cada aparelho. Para juntar a turma, use **📋 Copiar Boletim** e cole os boletins no Painel do Professor.
- **Testes funcionais focados em Formas e Cores:** a página foi executada em Chromium com seu HTML, CSS e JavaScript do jogo. Foram testadas as 21 peças, o tabuleiro 22 × 22, rotação, espelhamento, atualização da miniatura, quatro giros seguidos, dois espelhamentos seguidos, escolha de posição, confirmação, cancelamento, bloqueio de posição inválida e resposta da IA.
- **Computador e toque:** foi verificado que clicar/tocar na grade não ocupa casas antes da confirmação. O fluxo também foi testado com emulação de tela mobile de 390 × 844 e toque real simulado pelo navegador.
- **Limite da validação:** isso confirma o comportamento automatizado da página, mas não substitui uma partida observada nos computadores e celulares físicos da escola. Os outros seis jogos não foram reavaliados nesta correção, pois seus arquivos não foram alterados.

## 🛠️ Correções da versão 13 — Formas e Cores
- **Confirmação obrigatória no computador e no celular:** clicar/tocar na grade apenas seleciona uma posição. O estudante precisa clicar em **“Sim, confirmar posição”** para ocupar as casas.
- **Pergunta explícita:** a faixa de confirmação pergunta “Tem certeza de que esta é a posição correta?” e informa coordenadas, área e perímetro.
- **Cancelar ou escolher outra posição:** o estudante pode cancelar a seleção ou clicar em outra casa antes de confirmar.
- **Girar e espelhar com retorno visual:** a miniatura da peça selecionada é atualizada no inventário, e a prévia no tabuleiro acompanha cada transformação. A faixa de status também informa qual transformação foi aplicada.
- **Seleção segura:** trocar de peça limpa a posição selecionada anteriormente, evitando confirmar sem querer a posição de outra peça.
- **Cache offline v13:** o service worker usa um novo identificador de cache para substituir os arquivos da v12 em aparelhos instalados.
