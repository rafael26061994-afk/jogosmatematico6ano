# Relatório de implementação — Laboratório Digital PIPA v14

## Escopo preservado

A atualização foi aplicada sobre a estrutura recebida, sem reconstruir o laboratório do zero. Foram mantidos o portal `index.html`, os sete arquivos originais de jogo, `assets/style.css`, `assets/ui.js`, o manifesto, os ícones, o sistema de progresso e o service worker. As alterações de jogo foram feitas dentro dos HTMLs existentes, junto a dois módulos pedagógicos compartilhados e uma folha de estilos adicional.

## Implementações por jogo

| Jogo | Modalidade contra IA | Modalidade local para dois alunos |
|---|---|---|
| Let's Go | Mantida a IA e o mecanismo original de somas dos quatro dados. | Reutilizada a modalidade local já existente, ligada à nova seleção de modo e aos nomes dos participantes. |
| Decifrando Códigos | Mantida a investigação do código do estudante pela IA. | Os dois códigos permanecem secretos; os alunos alternam o papel de investigador, usam a ordem, as cores, a peça-pista e a Grade Zebra para tentar revelar as quatro peças do adversário. |
| Gamão | Mantidas as jogadas da IA e o motor original. | Cada participante controla um lado do tabuleiro. Foram preservados dados, movimentos legais, duplos, captura, barra e retirada de peças. |
| Equilíbrio | Mantida a jogada automática da IA. | Alternância entre as duas cores no tabuleiro hexagonal, sem chamada da IA durante a partida local. |
| Formas e Cores | Mantida a IA e o inventário original de poliominós. | Alternância entre os inventários dos dois participantes, mantendo giro, espelhamento, prévia, confirmação de posição, regra de contato pelas quinas e cálculo de área/perímetro. |
| Quatro Elementos | Mantida a IA nas três posições adversárias. | Cada aluno controla duas das quatro posições originais (Gelo/Terra e Fogo/Vento). As quatro cartas da rodada são escolhidas pelos participantes, preservando as 13 rodadas, as regras de elemento ativo/Mago e a distribuição dos pontos dos altares. |
| Mancala | Mantida a IA e o tabuleiro Kalah original. | Um aluno controla a fileira inferior e o outro a superior. Foram preservadas semeadura, armazéns, captura, jogada bônus e recolhimento final. |

Em todos os jogos, a escolha de modalidade ocorre antes de iniciar a partida. Os nomes são opcionais e permanecem apenas na memória da sessão; nomes vazios assumem “Jogador 1” e “Jogador 2”. O indicador de turno usa azul para o primeiro participante e laranja para o segundo.

## Recursos pedagógicos adicionados

- Menu inicial comum em cada jogo: **Aprenda a Jogar**, **Assista ao Vídeo Explicativo**, **Aprender Jogando**, **Desafio de Compreensão** e **Começar a Jogar**.
- Sete tutoriais escritos com objetivo, tabuleiro, peças, início, jogadas, regras, pontuação, vitória, exemplos e estratégias.
- Cinco questões específicas por jogo: três sobre regras e duas situações práticas, com feedback e explicação da resposta.
- Dois exercícios situacionais por jogo na área **Aprender Jogando**. Esse treino usa perguntas/situações clicáveis e não altera a pontuação oficial.
- Sete roteiros de vídeo em português brasileiro, com cenas, narração, orientação visual, animações e textos de tela.
- Sete arquivos de legenda SRT. Os tempos são estimados e devem ser sincronizados após a gravação/edição final.
- Narração opcional por síntese de voz do navegador, quando suportada, com controles de pausar e continuar por cena.
- Ações adicionais ao fim da partida: voltar ao menu e trocar os participantes.

## Arquivos novos e atualizados

- `assets/pipa-learning-content.js`: tutoriais, questões e cenas específicas dos sete jogos.
- `assets/pipa-learning.js`: navegação pedagógica, seleção da modalidade, nomes, indicador de turno, narração e ações de encerramento.
- `assets/pipa-learning.css`: apresentação responsiva das novas áreas.
- `materiais/roteiros/`: sete roteiros completos.
- `materiais/legendas/`: sete legendas SRT.
- `README.md` e `sw.js`: documentação da atualização e versão de cache offline v14.
- `jogos/*.html`: integração do módulo comum e adaptações da lógica local de cada jogo.

## Verificações efetivamente realizadas

- `node --check` executado nos dois módulos compartilhados.
- `node --check` executado nos scripts inline das sete páginas HTML.
- Auditoria de caminhos locais em `index.html` e nas sete páginas: nenhum `href`/`src` local ausente encontrado.
- Auditoria dos IDs HTML: nenhum ID duplicado encontrado nas oito páginas verificadas.
- Conferência de integração: as sete páginas incluem os três arquivos novos e chamam `pipaGameReady(...)`.
- Validação estrutural dos sete SRTs: índices sequenciais, marcações de tempo válidas, progressivas, sem sobreposição e com duração positiva.

## O que não foi possível validar nesta execução

O navegador Chromium disponível no ambiente bloqueou a navegação para as páginas locais com `ERR_BLOCKED_BY_ADMINISTRATOR`. Por isso, não foi possível executar uma sessão real de ponta a ponta em navegador para cada jogo, testar cada transição clicando na interface, nem verificar visualmente os layouts em resoluções desktop/tablet/celular. Os testes estáticos acima **não substituem** esses testes funcionais.

Também permanecem pendentes uma partida observada em dispositivos físicos e a validação pedagógica dos tutoriais com professor/alunos do 6º ano.

## Limitações de entrega

1. **Vídeos MP4:** não foram renderizados nesta execução. Não há arquivos de vídeo simulados. O site apresenta o roteiro por cenas e, quando o navegador oferece `speechSynthesis`, permite ouvir a narração. Os roteiros e SRTs fornecem a base para gravar e editar os sete vídeos reais.
2. **Aprender Jogando:** foi entregue como treino de duas situações práticas por jogo com feedback imediato. Ainda não é um modo de treino que conduz o estudante por jogadas no tabuleiro real, com dicas contextuais a cada clique. Essa extensão requer um fluxo de treino separado em cada motor, capaz de criar e restaurar estado sem afetar partidas oficiais.
3. **Testes de partidas:** a sintaxe e os recursos estáticos foram verificados; a partida completa em navegador ainda exige teste após publicação ou em um ambiente local sem o bloqueio do navegador.

## Publicação

Faça backup do repositório atual, extraia o ZIP e envie **todo o conteúdo** da pasta `jogosmatematico6ano-main` para a raiz do repositório publicado no GitHub Pages. Preserve `assets/`, `jogos/` e `materiais/`. O README principal também contém as etapas de publicação e as orientações para atualizar o cache v14.
