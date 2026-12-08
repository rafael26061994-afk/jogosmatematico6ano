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


## 🪁 Atualização v14 — Aprendizagem guiada e dois participantes

### O que foi acrescentado
- **Tela inicial comum em cada jogo:** antes de iniciar, o estudante encontra Aprenda a Jogar, Assista ao Vídeo Explicativo, Aprender Jogando, Desafio de Compreensão e a escolha para começar a partida.
- **Modalidades em todos os sete jogos:** jogar contra a IA original ou jogar contra outro aluno no mesmo dispositivo, com nomes opcionais e indicador permanente de turno.
- **Adaptação das mecânicas, sem substituir os jogos:**
  - Let's Go: reaproveita a modalidade local já existente no jogo e conecta os nomes/indicador da nova tela.
  - Decifrando Códigos: os participantes alternam o papel de investigador; cada um mantém o próprio código e tenta descobrir as quatro peças do outro.
  - Gamão: os dois lados do tabuleiro podem ser controlados localmente; dados, movimentos legais, capturas, barra e retirada permanecem na regra original.
  - Equilíbrio: alterna a vez entre os dois lados do mesmo tabuleiro hexagonal, preservando as 19 peças, pontuação e reações em cadeia.
  - Formas e Cores: alterna os inventários azul/vermelho, mantendo poliominós, giro, espelhamento, confirmação, regra de quinas e cálculo de área/perímetro.
  - Quatro Elementos: dois alunos controlam, alternadamente, duas posições cada uma das quatro posições originais; as treze rodadas e os cálculos dos altares continuam os mesmos. O resultado soma as duas posições de cada participante.
  - Mancala: cada aluno controla uma fileira de seis covas, mantendo semeadura, captura, volta pelo tabuleiro, jogada bônus e comparação dos armazéns.
- **Materiais para aprender:** sete tutoriais textuais, sete roteiros narrados em cenas e sete arquivos SRT.
- **Desafio de compreensão:** cinco perguntas específicas por jogo (três de regras e duas situações práticas), com feedback e explicação da resposta.
- **Aprender Jogando:** duas situações práticas específicas por jogo, com tentativa e retorno imediato, sem alterar o placar de partidas oficiais.
- **Narração de apoio no navegador:** a área de roteiro permite ouvir cada cena com a síntese de voz disponível, avançar/voltar, pausar e retomar a narração.
- **Cache offline:** service worker atualizado para v14 e inclui os novos módulos pedagógicos.

### Materiais adicionados
- `assets/pipa-learning.js` — menu, tutoriais, roteiros, desafios, seleção de modo e indicador de turno.
- `assets/pipa-learning-content.js` — conteúdos específicos dos sete jogos.
- `assets/pipa-learning.css` — interface responsiva das novas áreas.
- `materiais/roteiros/` — sete roteiros de produção com narração pt-BR, cenas, textos na tela, imagens/animações e orientações.
- `materiais/legendas/` — sete arquivos de legenda `.srt`.

### Limites e transparência da entrega
- **Vídeos MP4:** não foram renderizados. A ferramenta disponível nesta execução não produz arquivos de vídeo completos com narração, animações e edição. O site apresenta o roteiro por cenas e pode reproduzir a narração por síntese de voz do navegador; os roteiros e SRTs permitem gravar e editar os vídeos reais depois.
- **Treino interativo:** a área Aprender Jogando oferece duas situações práticas clicáveis e feedback, mas ainda não é um simulador completo que controla o tabuleiro real de cada jogo passo a passo. Essa integração exigiria um modo de treino nativo separado para cada motor de jogo, com isolamento e restauração do estado da partida.
- **Testes de navegador:** a verificação sintática dos módulos e scripts inline dos sete HTMLs foi concluída. A navegação automatizada do navegador foi bloqueada pelo ambiente local (`ERR_BLOCKED_BY_ADMINISTRATOR`), portanto não foi possível validar visualmente nem executar partidas completas de ponta a ponta nesta sessão. O pacote não declara esses testes como aprovados.
- **Revisão em aparelhos físicos:** ainda necessária para confirmar toque, leitura e layout em celulares e tablets reais, além de conferir as regras com a turma/professor.

## 🚀 Publicação da v14 no GitHub Pages

1. Faça backup do repositório atual.
2. Extraia `Laboratorio_Digital_PIPA_atualizado.zip`.
3. Envie o conteúdo da pasta `jogosmatematico6ano-main` para a raiz do repositório, preservando a estrutura `assets/`, `jogos/` e `materiais/`.
4. Faça commit na branch publicada pelo GitHub Pages. Não publique apenas a pasta `materiais/` ou apenas os arquivos HTML.
5. Após o deploy, abra cada um dos sete jogos e confira primeiro a tela de escolha de modalidade e os nomes dos participantes.
6. Em aparelhos que mantêm a versão anterior em cache, atualize a página com conexão à internet; o service worker v14 troca o cache antigo na ativação.

## 🎬 Atualização v15 — Vídeos no modal “Como Jogar”

O portal inicial agora carrega o vídeo explicativo correspondente ao jogo diretamente no modal **❓ Como Jogar**, preservando o resumo das regras e o botão de leitura em voz alta (TTS).

- Os sete vídeos usam os endereços `youtube-nocookie.com` com os intervalos de tempo definidos para cada jogo.
- O player usa proporção responsiva **16:9**, largura de 100% e adaptações para telas pequenas.
- O link **Abrir vídeo no YouTube** permanece disponível abaixo do player como alternativa quando a incorporação estiver bloqueada pela rede.
- O botão **Fechar**, o clique no fundo do modal e a tecla **ESC** fecham o modal. Ao fechar, o `src` do iframe é definido como string vazia (`""`) e um `srcdoc=""` mantém a área em branco, evitando que a URL vazia faça o iframe navegar para a própria página.
- O botão TTS e o texto explicativo original continuam no modal.
- O identificador do cache offline foi atualizado para `pipa-6ano-v15`.

**Observação:** os vídeos vêm do YouTube e, portanto, não ficam disponíveis offline. A reprodução depende da conectividade e das permissões da rede/dispositivo da escola. O link alternativo não remove bloqueios de acesso ao próprio YouTube.

### Publicação da v15

Publique a pasta completa do projeto no GitHub Pages, substituindo os arquivos da versão anterior. Em aparelhos com a versão PWA instalada, abra o portal com conexão à internet para que o service worker v15 seja instalado e substitua o cache anterior.
