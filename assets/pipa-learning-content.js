/* Materiais de aprendizagem elaborados a partir das regras implementadas nas páginas originais. */
window.PIPA_LEARNING_CONTENT = {
  'lets-go': {
    name: "Let's Go", icon: '🐒',
    objective: 'Ser o primeiro participante a conquistar o topo de três palmeiras, avançando nas trilhas das somas de 2 a 12.',
    board: 'O tabuleiro tem 11 palmeiras, identificadas pelas somas de 2 a 12. Cada trilha tem uma quantidade de degraus definida no jogo: as somas centrais têm trilhas mais longas e as pontas, mais curtas.',
    pieces: 'Cada participante tem seus próprios macaquinhos. Os macaquinhos temporários representam avanços ainda não salvos; as posições salvas continuam na trilha quando o turno termina.',
    start: 'Na sua vez, clique em “Rolar 4 Dados”. Depois, forme dois pares com os quatro resultados e escolha as somas que deseja usar.',
    moves: 'Uma soma avança um macaquinho uma casa na palmeira correspondente. Você pode manter até três macaquinhos temporários ativos no mesmo turno. Depois de avançar, escolha entre rolar novamente ou parar e salvar.',
    rules: ['Uma palmeira já conquistada não pode ser avançada pelo outro participante.', 'Se uma rolagem não oferecer nenhuma soma utilizável para os macaquinhos ativos, todo o avanço temporário daquele turno é perdido.', 'Ao parar, os avanços temporários são gravados e as posições que chegaram ao topo são conquistadas.'],
    scoring: 'Não há pontos numéricos: cada participante conta quantas palmeiras conquistou. O primeiro a conquistar três vence.',
    win: 'Vence quem conquistar primeiro três palmeiras. A partida também registra o resultado final e permite revanche.',
    examples: ['Com os dados 2, 5, 3 e 6, uma combinação possível é 2+5=7 e 3+6=9. Os macaquinhos podem avançar nas palmeiras 7 e 9.', 'Depois de avançar, parar e salvar protege o progresso. Rolar novamente pode render mais avanço, mas aumenta o risco de perder tudo que ainda não foi salvo.'],
    strategies: ['Observe quantas das 36 combinações de dois dados podem ajudar seus macaquinhos.', 'Não mantenha três trilhas difíceis ativas sem avaliar o risco.', 'Use o Oráculo para comparar a chance de continuar com a segurança de salvar.'],
    practice: [
      {q:'Qual é o objetivo da partida?', options:['Conquistar três palmeiras','Somar 36 pontos','Chegar primeiro à palmeira 7'], a:0, why:'O jogo termina quando um participante conquista três palmeiras.'},
      {q:'Quantos dados são rolados em cada jogada?', options:['Dois','Quatro','Seis'], a:1, why:'Os quatro resultados são organizados em dois pares, cada um formando uma soma.'},
      {q:'O que acontece quando você para e salva?', options:['O avanço temporário é perdido','Os avanços temporários passam a ser permanentes','O turno continua automaticamente'], a:1, why:'Salvar grava a posição dos macaquinhos e pode conquistar uma palmeira que chegou ao topo.'},
      {q:'Você rolou 2, 5, 3 e 6. Qual opção forma duas somas válidas?', options:['2+5 e 3+6','2+2 e 6+6','2+6+5 e 3'], a:0, why:'Os quatro dados devem ser divididos em dois pares: 2+5=7 e 3+6=9.'},
      {q:'Você já avançou em três palmeiras e pensa em rolar de novo. Qual atitude reduz o risco de perder esse avanço?', options:['Parar e salvar','Rolar sem consultar as combinações','Ignorar os resultados'], a:0, why:'Ao parar e salvar, o avanço temporário é gravado. Continuar pode causar uma rodada sem soma utilizável.'}
    ],
    scenes: [
      ['Conheça o desafio', 'Olá! Este é o Let’s Go. O desafio é conquistar três palmeiras antes do outro participante. As palmeiras representam as somas de dois dados, de 2 até 12. Cada trilha possui uma quantidade própria de degraus.', 'Mostrar o tabuleiro inteiro e destacar as 11 palmeiras, da soma 2 à soma 12.'],
      ['Role e forme pares', 'Na sua vez, role os quatro dados. Junte os resultados em dois pares. Por exemplo: 2 com 5 forma 7, e 3 com 6 forma 9. Escolha as somas que ajudam seus macaquinhos a subir.', 'Animar quatro dados caindo; desenhar setas 2+5→7 e 3+6→9.'],
      ['Avanço temporário', 'Cada soma avança um macaquinho na palmeira correspondente. Você pode trabalhar com até três macaquinhos temporários no mesmo turno. O avanço ainda não está garantido: ele precisa ser salvo.', 'Destacar três macaquinhos e marcar as posições temporárias com contorno pontilhado.'],
      ['Risco ou segurança', 'Depois de avançar, você pode rolar de novo ou parar e salvar. Se continuar e nenhuma soma servir aos macaquinhos ativos, perde todo o avanço temporário do turno. O Oráculo mostra quantas combinações entre 36 podem ajudar.', 'Comparar os botões “Rolar novamente” e “Parar e salvar”; mostrar grade com 36 combinações.'],
      ['Como vencer', 'Quando você salva um macaquinho que chegou ao topo, conquista aquela palmeira. Quem conquistar três palmeiras primeiro vence. Pense nas probabilidades, avalie o risco e escolha a hora certa de parar. Bom jogo!', 'Destacar três palmeiras conquistadas e exibir mensagem de vitória.']
    ]
  },
  'decifrando-codigos': {
    name:'Decifrando Códigos', icon:'🔐', objective:'Descobrir os números das quatro peças ocultas do outro participante, usando a ordem crescente, as cores e as pistas.',
    board:'Cada participante possui uma fileira com quatro peças em ordem crescente. As peças podem ser pretas ou brancas e seus valores vão de 0 a 11. O jogo usa um monte central e uma peça-pista sorteada.',
    pieces:'As peças mostram uma posição, uma cor e um número. Na fileira do adversário, o número fica oculto até ser descoberto. Peças reveladas ajudam a limitar os valores possíveis das peças vizinhas.',
    start:'Observe suas próprias peças e a peça-pista. Escolha uma peça oculta do adversário para investigar e faça um palpite numérico.',
    moves:'Use os limites das peças reveladas à esquerda e à direita, a ordem crescente e a informação de que não há repetição do mesmo valor dentro da mesma cor. A Grade Zebra permite marcar números possíveis ou eliminados.',
    rules:['Os valores vão de 0 a 11 e as peças devem permanecer em ordem crescente.', 'Um palpite correto revela a peça e permite continuar ou encerrar o turno.', 'Um palpite errado revela a peça-pista do turno na própria fileira e encerra a tentativa.'],
    scoring:'O objetivo é revelar as quatro peças secretas do adversário antes que ele revele as suas. Acertos por dedução, quando existe apenas um candidato, são reconhecidos como raciocínio sem chute.',
    win:'Vence quem descobrir primeiro todas as quatro peças ocultas da outra fileira.',
    examples:['Se uma peça revelada à esquerda vale 3 e outra à direita vale 7, o valor da peça entre elas precisa respeitar a ordem e ficar entre esses limites.', 'Se todas as possibilidades menos uma foram eliminadas na Grade Zebra, o único número restante é uma dedução segura.'],
    strategies:['Leia as pistas antes de escolher um número.', 'Use paridade e cor para eliminar candidatos.', 'Evite chutar quando ainda existem várias possibilidades.'],
    practice:[
      {q:'Quais são os valores possíveis das peças?',options:['1 a 13','0 a 11','0 a 20'],a:1,why:'O conjunto do jogo contém valores de 0 até 11.'},
      {q:'Por que a ordem das peças é importante?',options:['Ajuda a limitar os números possíveis','Serve apenas para decorar a fileira','Define a cor do tabuleiro'],a:0,why:'As peças ficam em ordem crescente; as peças reveladas criam limites para as ocultas.'},
      {q:'O que acontece depois de um palpite correto?',options:['A partida reinicia','A peça é revelada e você pode continuar ou encerrar o turno','A peça-pista é descartada sem efeito'],a:1,why:'Um acerto revela a peça e permite decidir se vale a pena tentar outro palpite ou encerrar.'},
      {q:'Uma peça oculta está entre uma peça 3 e uma peça 7 já reveladas. Qual intervalo respeita a ordem crescente?',options:['Entre 3 e 7','Entre 8 e 11','Entre 0 e 2'],a:0,why:'O valor deve ficar depois do 3 e antes do 7, respeitando a posição na fileira.'},
      {q:'A Grade Zebra deixou apenas um número possível. O que isso significa?',options:['É melhor escolher ao acaso','Há uma dedução sem chute','A peça não pode ser revelada'],a:1,why:'Quando só resta um candidato compatível com as pistas, o palpite é determinado pela lógica.'}
    ],
    scenes:[
      ['O mistério', 'Bem-vindo ao Decifrando Códigos! Cada participante tem quatro peças secretas em ordem crescente. Os números vão de zero a onze. Sua missão é descobrir as quatro peças do adversário antes que ele descubra as suas.', 'Exibir duas fileiras com quatro peças e interrogação na fileira investigada.'],
      ['Leia as pistas', 'Observe as peças reveladas e a posição da peça oculta. Uma peça precisa ser maior que a peça revelada à sua esquerda e menor que a peça revelada à sua direita. A cor também ajuda a eliminar valores repetidos.', 'Destacar limites vizinhos e desenhar uma faixa de números candidatos.'],
      ['Use a Grade Zebra', 'Na Grade Zebra, marque os números que podem servir e elimine os que entram em conflito com as pistas. Observe a paridade, os valores já conhecidos e a ordem da fileira. Não tenha pressa para chutar.', 'Mostrar marcações de possível e impossível na tabela de dedução.'],
      ['Faça seu palpite', 'Clique em uma peça oculta, escolha um número e confira. Se acertar, a peça será revelada. Você pode continuar tentando ou encerrar o turno. Se errar, a peça-pista do turno será revelada e a vez passará ao adversário.', 'Animar seleção da peça, escolha numérica e os dois resultados possíveis.'],
      ['Vença pela dedução', 'O primeiro participante que descobrir as quatro peças secretas da outra fileira vence. Quando só existir um número possível, você terá acertado por dedução, não por sorte. Use as pistas e boa investigação!', 'Revelar quatro peças e destacar mensagem de vencedor.']
    ]
  },
  'gamao': {
    name:'Gamão', icon:'🎲', objective:'Percorrer as 24 casas com todas as suas peças, levar as peças ao quadrante final e retirá-las antes do adversário.',
    board:'O tabuleiro tem 24 casas organizadas em quatro quadrantes de seis casas, uma barra central para peças capturadas e áreas de retirada. No modo curto, cada participante começa com 8 peças; no padrão, com 15.',
    pieces:'As peças brancas avançam das casas maiores para as menores (24 até 1). As roxas seguem no sentido oposto (1 até 24). Uma peça sozinha numa casa é um blot e pode ser capturada.',
    start:'Na sua vez, clique em “Rolar 2 Dados”. Os resultados indicam quantas casas você pode mover. Se sair um duplo, você recebe quatro movimentos daquele valor.',
    moves:'Selecione uma de suas peças e depois uma casa de destino permitida. Se houver peça sua na barra, ela precisa voltar ao tabuleiro antes de mover outras. Uma casa ocupada por duas ou mais peças adversárias fica bloqueada; uma peça adversária isolada pode ser capturada.',
    rules:['Use os valores dos dados; cada dado representa um movimento.', 'Duplos dão quatro movimentos, não dois.', 'Só retire peças quando todas as suas peças estiverem no seu quadrante final; peças na barra devem retornar primeiro.'],
    scoring:'A partida não usa pontos acumulados: vence quem retirar todas as suas peças primeiro. O painel de pips mostra a distância total que falta percorrer.',
    win:'Vence quem retirar todas as suas peças. Capturar uma peça adversária a envia para a barra central.',
    examples:['Com dados 3 e 5, você pode mover uma peça três casas e outra cinco casas, ou a mesma peça em dois movimentos legais.', 'Se tirar 4 e 4, terá quatro movimentos de quatro casas.'],
    strategies:['Evite deixar uma peça isolada exposta quando o adversário puder alcançá-la.', 'Forme casas protegidas com duas ou mais peças.', 'Construa um muro de três ou mais casas consecutivas para bloquear os movimentos correspondentes.'],
    practice:[
      {q:'Quantas casas existem no tabuleiro?',options:['12','24','36'],a:1,why:'O tabuleiro tem 24 casas em quatro quadrantes de seis.'},
      {q:'O que acontece quando os dois dados mostram o mesmo número?',options:['Você faz quatro movimentos daquele valor','Você perde a vez','O valor é contado só uma vez'],a:0,why:'Um duplo concede quatro movimentos.'},
      {q:'O que é um blot?',options:['Uma casa vazia','Uma peça sozinha numa casa','Um conjunto de quatro peças'],a:1,why:'Uma peça isolada pode ser capturada e enviada para a barra.'},
      {q:'Você tirou 4 e 4. Quantos movimentos de quatro casas recebeu?',options:['Dois','Três','Quatro'],a:2,why:'No Gamão, um duplo dá quatro movimentos daquele valor.'},
      {q:'Você tem uma peça na barra. O que precisa fazer antes de mover outras peças?',options:['Retirá-la do jogo','Reintroduzi-la no tabuleiro','Ignorar a peça'],a:1,why:'Peças capturadas na barra precisam voltar ao tabuleiro antes dos outros movimentos.'}
    ],
    scenes:[
      ['Conheça o tabuleiro', 'Este é o Gamão. O tabuleiro tem vinte e quatro casas, quatro quadrantes de seis casas, uma barra central e áreas para retirar as peças. Cada lado controla peças de uma cor e avança em um sentido.', 'Destacar os quatro quadrantes, a barra e as áreas de saída.'],
      ['Role os dados', 'Na sua vez, role dois dados. Cada número vale um movimento. Se os dados forem iguais, é um duplo: você poderá fazer quatro movimentos daquele número. Use os movimentos em peças diferentes ou na mesma peça, respeitando as casas livres.', 'Mostrar dois dados comuns e depois exemplo de duplo 4 com quatro setas.'],
      ['Mover, bloquear e capturar', 'Clique numa peça sua e escolha um destino permitido. Uma casa com duas ou mais peças do adversário está bloqueada. Se houver apenas uma peça adversária, ela pode ser capturada e vai para a barra central. Se tiver uma peça sua na barra, ela precisa voltar primeiro.', 'Animação de movimentação válida, casa bloqueada e captura de blot.'],
      ['O Muro Matemático', 'Ao reunir duas ou mais peças em três casas consecutivas, você forma um muro, também chamado de prime. Ele impede o adversário de atravessar essas casas. Observe as faces dos dados que podem ficar bloqueadas.', 'Iluminar três pontos consecutivos e a análise dos valores de dados bloqueados.'],
      ['Como vencer', 'Quando todas as suas peças estiverem no quadrante final, você poderá começar a retirá-las. O primeiro participante que retirar todas as suas peças vence. Planeje seus movimentos e proteja suas peças!', 'Mostrar peças chegando ao quadrante final e sendo retiradas.']
    ]
  },
  'equilibrio': {
    name:'Equilíbrio', icon:'⬡', objective:'Colocar as 19 peças numéricas no tabuleiro hexagonal e fazer linhas de valores iguais para conquistar pontos.',
    board:'O tabuleiro possui 19 casas em formato de hexágono. As casas formam linhas em três direções: vertical e duas diagonais. Cada peça tem três valores associados a esses eixos.',
    pieces:'Cada peça apresenta três números, um para cada direção do tabuleiro. Uma linha só pontua quando todas as casas daquela linha estão preenchidas com o mesmo valor no eixo correspondente.',
    start:'Receba a peça sorteada e escolha uma casa vazia do tabuleiro. O Raio-X permite conferir quanto uma posição pode render antes de confirmar.',
    moves:'Ao colocar uma peça, confira as linhas que passam pela casa. Uma linha completa do mesmo valor gera pontos; uma reação pode fechar duas ou três linhas ao mesmo tempo. Depois, a próxima peça é revelada.',
    rules:['Cada casa recebe apenas uma peça.', 'A pontuação depende de completar uma linha com valores iguais no eixo correspondente.', 'Uma reação em cadeia pode multiplicar o valor das linhas fechadas simultaneamente.'],
    scoring:'O jogo soma os pontos das linhas completadas. Reações de duas ou três linhas multiplicam a soma das linhas envolvidas por 2 ou 3, conforme a mecânica original.',
    win:'Quando as 19 peças forem colocadas ou não houver mais espaço, vence quem tiver a maior pontuação. Empates são informados.',
    examples:['Se uma linha vertical de cinco casas ficar completa com valor 4 no eixo vertical, ela vale 5 × 4 = 20 pontos.', 'Se uma peça fechar simultaneamente uma linha vertical e uma diagonal, a reação dupla multiplica a soma das linhas por 2.'],
    strategies:['Antes de colocar a peça, confira as três direções pelo Raio-X.', 'Procure posições que fechem duas linhas ao mesmo tempo.', 'Evite misturar valores diferentes numa linha que você deseja completar.'],
    practice:[
      {q:'Quantas casas tem o tabuleiro?',options:['19','24','36'],a:0,why:'O tabuleiro hexagonal do Equilíbrio possui 19 casas.'},
      {q:'Quando uma linha pontua?',options:['Quando tem pelo menos uma peça','Quando todas as casas da linha estão preenchidas com o mesmo valor do eixo','Quando as peças são de cores diferentes'],a:1,why:'A regra exige uma linha completa com valores iguais na direção analisada.'},
      {q:'O que é uma reação em cadeia dupla?',options:['Fechar duas linhas ao mesmo tempo','Fazer duas jogadas seguidas sem peça','Rolar dois dados'],a:0,why:'Uma única colocação pode completar duas linhas simultaneamente.'},
      {q:'Uma linha vertical com cinco casas foi completada com valor 4. Qual é o valor da linha antes de multiplicadores?',options:['9','20','25'],a:1,why:'São cinco casas com valor 4: 5 × 4 = 20 pontos.'},
      {q:'O Raio-X mostra que uma posição fecha uma linha e prepara outra, mas não a completa. Qual é a melhor leitura?',options:['A linha preparada ainda não pontua como linha completa','A linha preparada já pontua como completa','A peça não pode ser colocada'],a:0,why:'A pontuação de linha só é consolidada quando todas as casas daquela linha estão preenchidas corretamente.'}
    ],
    scenes:[
      ['O tabuleiro hexagonal', 'No Equilíbrio, você joga em um tabuleiro de dezenove casas. As peças têm três valores e cada direção do tabuleiro verifica um desses valores: vertical e duas diagonais.', 'Destacar o hexágono e as três direções com setas.'],
      ['Escolha uma posição', 'A cada vez, observe a peça atual e escolha uma casa vazia. Use o Raio-X para investigar as três linhas que cruzam essa posição. Ele mostra quais valores combinam e quais linhas podem ser fechadas.', 'Mostrar peça exemplo e destacar as três linhas que cruzam uma casa.'],
      ['Ganhe pontos', 'Uma linha pontua quando todas as suas casas estão completas e usam o mesmo valor do eixo. Uma linha de cinco casas com valor quatro vale vinte pontos. Valores diferentes na mesma linha não formam uma linha pontuável.', 'Animar uma linha correta e outra com valores misturados.'],
      ['Reações em cadeia', 'Uma boa colocação pode fechar duas ou até três linhas ao mesmo tempo. Essas reações multiplicam a soma dos pontos das linhas envolvidas por dois ou por três. Por isso, vale analisar todas as direções antes de jogar.', 'Mostrar uma peça fechando duas linhas e depois três, com expressões matemáticas.'],
      ['Fim e vencedor', 'O jogo termina quando as peças acabam ou o tabuleiro não permite novas colocações. Compare as pontuações dos dois participantes. Quem tiver mais pontos vence; se os totais forem iguais, há empate. Boa estratégia!', 'Exibir o placar final de dois participantes.']
    ]
  },
  'formas-e-cores': {
    name:'Formas e Cores', icon:'🧩', objective:'Encaixar os 21 poliominós de cada participante no tabuleiro, conquistando a maior área e completando missões de isoperimetria.',
    board:'O tabuleiro padrão tem 22 × 22 casas, totalizando 484 unidades de área. A opção de partida rápida utiliza 14 × 14 casas. Cada participante começa num canto oposto.',
    pieces:'As peças são poliominós formados por quadradinhos unidos por lados. Há peças de tamanhos e formatos diferentes. A área é o número de quadradinhos; o perímetro é a quantidade de lados externos.',
    start:'O Azul começa no canto superior esquerdo e o Vermelho no canto inferior direito. Escolha uma peça no inventário, gire ou espelhe e selecione uma posição no tabuleiro. Confirme a posição para encaixar.',
    moves:'Cada nova peça deve tocar pelo menos uma peça da própria cor por um vértice (quina diagonal), mas não pode encostar lado com lado em nenhuma peça da mesma cor. Também não pode ocupar casas já preenchidas.',
    rules:['A primeira peça de cada cor deve cobrir seu canto inicial marcado com estrela.', 'As peças da mesma cor podem se tocar pelas quinas, mas nunca pelos lados.', 'A posição só é ocupada depois da confirmação explícita. Se não houver jogada válida, o participante pode passar a vez.'],
    scoring:'O placar conta a área ocupada por cada cor em casas. O sistema também calcula o perímetro e acompanha missões que comparam área e perímetro de diferentes peças.',
    win:'Quando os dois participantes não conseguem mais colocar peças ou passam, vence quem cobriu a maior área. Empates são exibidos claramente.',
    examples:['Uma peça Tet-O tem área 4 u² e perímetro 8 u. Uma peça Tet-I também tem área 4 u², mas perímetro 10 u.', 'Duas peças da mesma cor podem encostar apenas na diagonal: se compartilharem um lado, a posição é inválida.'],
    strategies:['Planeje caminhos de expansão usando as quinas disponíveis.', 'Gire e espelhe a peça para encontrar encaixes legais.', 'Compare peças de mesma área com perímetros diferentes e preserve espaços para peças maiores.'],
    practice:[
      {q:'Qual é a área do tabuleiro padrão?',options:['196 casas','484 casas','512 casas'],a:1,why:'O tabuleiro padrão é 22 × 22, isto é, 484 casas.'},
      {q:'Como uma peça nova da mesma cor deve tocar as peças anteriores?',options:['Por um vértice, sem encostar pelos lados','Obrigatoriamente por um lado','Não pode tocar nenhuma peça da própria cor'],a:0,why:'A regra de conexão é diagonal: tocar ao menos uma quina e não tocar lado com lado.'},
      {q:'O que representa o perímetro de uma peça?',options:['O número de quadradinhos','A quantidade de lados externos livres','A quantidade de cores'],a:1,why:'O perímetro conta os lados externos que formam o contorno da peça.'},
      {q:'Uma peça tem quatro quadradinhos. Qual é sua área?',options:['4 u²','8 u²','10 u²'],a:0,why:'Cada quadradinho vale uma unidade de área; quatro quadradinhos formam 4 u².'},
      {q:'Você encontrou uma posição que encosta lado com lado na sua peça anterior. O que deve fazer?',options:['Confirmar mesmo assim','Escolher outra posição ou orientação','Remover a peça anterior'],a:1,why:'A regra proíbe que peças da mesma cor compartilhem lados; só o contato diagonal é permitido.'}
    ],
    scenes:[
      ['O desafio dos poliominós', 'Formas e Cores é um jogo de encaixe. Cada participante recebe vinte e uma peças feitas de quadradinhos. O tabuleiro padrão tem vinte e duas linhas e vinte e duas colunas, totalizando quatrocentas e oitenta e quatro casas.', 'Mostrar tabuleiro 22 por 22 e inventário de poliominós.'],
      ['Canto inicial e conexão', 'O Azul começa no canto superior esquerdo e o Vermelho no canto inferior direito. Depois da primeira peça, cada nova peça da sua cor precisa tocar outra pela quina diagonal, mas nunca pode encostar lado com lado.', 'Destacar os dois cantos e comparar conexão diagonal válida com contato lateral proibido.'],
      ['Gire, espelhe e confirme', 'Escolha uma peça do inventário. Você pode girar ou espelhar para testar outras orientações. Clique numa posição para visualizar a prévia e confira se ela é válida. Só depois clique em confirmar para ocupar as casas.', 'Demonstrar girar, espelhar, prévia azul/vermelha, confirmar e cancelar.'],
      ['Área e perímetro', 'A área conta os quadradinhos ocupados. O perímetro conta os lados externos. Duas peças podem ter a mesma área e perímetros diferentes. Por exemplo, Tet-O e Tet-I têm área quatro, mas perímetros oito e dez.', 'Destacar uma peça com a área e o contorno; exibir A=4, P=8 e A=4, P=10.'],
      ['Missões e vencedor', 'Observe as missões de isoperimetria e procure encaixes que aumentem sua área sem bloquear todas as possibilidades futuras. Quando os dois lados não conseguirem mais jogar, vence quem cobriu mais casas. Bom encaixe!', 'Exibir missões e comparar áreas ocupadas no placar final.']
    ]
  },
  'quatro-elementos': {
    name:'Quatro Elementos', icon:'🔥', objective:'Somar mais pontos ao longo de 13 rodadas, disputando os altares de Gelo, Fogo, Terra e Vento.',
    board:'Há quatro altares, um para cada elemento. Em cada rodada, um elemento fica ativo e é destacado. As cartas jogadas acumulam pontos no altar correspondente.',
    pieces:'O baralho tem 52 cartas: 13 de cada elemento. Cada elemento possui cartas numeradas de 1 a 12 e um Mago. As cartas numeradas de cada elemento somam 78 pontos; o baralho inteiro soma 312.',
    start:'Observe o elemento ativo e escolha uma carta da sua mão. Se tiver uma carta numerada do elemento ativo, deve jogar uma carta desse elemento. Caso não tenha, pode jogar outra carta ou um Mago.',
    moves:'A carta numerada soma seu valor ao altar da própria cor. O Mago assume o valor da maior carta numeral da rodada para disputar o altar ativo. Depois que todos os quatro participantes jogam, vence o altar quem contribuiu com o maior valor.',
    rules:['Se você tem carta do elemento ativo, deve jogar esse elemento ou um Mago.', 'Se não tem carta do elemento ativo, pode jogar qualquer carta.', 'Se houver empate na maior contribuição, os pontos do altar são divididos igualmente e o resto permanece no altar.'],
    scoring:'Ao final de cada rodada, os pontos acumulados no altar são entregues ao participante com a maior contribuição. Em empate, são divididos entre os empatados, com o resto mantido no altar.',
    win:'Depois das 13 rodadas, vence quem acumulou a maior pontuação total. No modo de dois alunos, cada estudante controla duas das quatro posições do jogo original; os pontos das duas posições são somados por estudante.',
    examples:['Se o altar ativo é Gelo e você tem cartas Gelo, precisa jogar uma delas ou um Mago.', 'Se o altar tem 17 pontos e dois participantes empatam na maior contribuição, cada um recebe 8 e o ponto restante fica no altar.'],
    strategies:['Observe quantas cartas de cada elemento já foram jogadas.', 'Use as somas invariantes de 78 e 312 para deduzir cartas que ainda estão nas mãos.', 'Guarde cartas altas para disputar um altar importante, mas respeite a regra do elemento ativo.'],
    practice:[
      {q:'Quantas rodadas tem a partida?',options:['7','12','13'],a:2,why:'A partida original tem 13 rodadas.'},
      {q:'Qual é a soma das cartas numeradas de 1 a 12 de um elemento?',options:['52','78','312'],a:1,why:'A soma 1+2+...+12 é 78 pontos para cada elemento.'},
      {q:'O que acontece quando há empate na maior contribuição?',options:['Um participante recebe tudo','Os pontos são divididos e o resto fica no altar','A rodada é apagada'],a:1,why:'A regra divide os pontos entre os empatados; o resto permanece no altar.'},
      {q:'O elemento ativo é Fogo. Você tem uma carta Fogo na mão. O que pode jogar?',options:['Uma carta Fogo ou um Mago','Qualquer carta, sem restrição','Somente uma carta Gelo'],a:0,why:'Quem possui carta do elemento ativo deve jogar esse elemento ou um Mago.'},
      {q:'Um altar tem 17 pontos e dois participantes empatam na maior contribuição. Quanto cada um recebe?',options:['17 pontos','8 pontos, e 1 fica no altar','9 pontos, e 1 é retirado'],a:1,why:'17 dividido por 2 dá 8 para cada participante e resto 1, que permanece no altar.'}
    ],
    scenes:[
      ['Quatro altares', 'No Quatro Elementos, existem quatro altares: Gelo, Fogo, Terra e Vento. A partida tem treze rodadas. Em cada rodada, um altar é destacado como elemento ativo e os participantes escolhem cartas para disputar seus pontos.', 'Mostrar os quatro altares e destacar o altar da rodada.'],
      ['Conheça as cartas', 'O baralho tem cinquenta e duas cartas: treze de cada elemento. Cada elemento possui números de um a doze e uma carta de Mago. Os números de um elemento somam setenta e oito; todo o baralho soma trezentos e doze.', 'Mostrar cartas numeradas, Mago e a fórmula das somas invariantes.'],
      ['Escolha conforme a regra', 'Se você tem uma carta do elemento ativo, precisa jogar esse elemento ou um Mago. Se não tem carta daquele elemento, pode jogar qualquer carta. A carta numerada soma no altar da própria cor. O Mago vale o valor da maior carta numeral do altar ativo.', 'Demonstrar exemplo com Gelo ativo e opções válidas/ inválidas.'],
      ['Dispute o altar', 'Depois que os quatro participantes jogam, vence o altar quem contribuiu com mais pontos para a disputa do elemento ativo. Se houver empate na maior contribuição, os pontos são divididos igualmente. O resto fica no altar para a próxima rodada daquele elemento.', 'Mostrar comparação de contribuições e exemplo 17 dividido por 2.'],
      ['Vencedor final', 'Ao terminar as treze rodadas, some os pontos acumulados. No modo entre dois alunos, cada pessoa controla duas posições do jogo original e soma os pontos dessas posições. Quem tiver o maior total vence. Use a lógica e divirta-se!', 'Exibir os dois estudantes e a soma dos resultados de suas duas posições.']
    ]
  },
  'mancala': {
    name:'Mancala', icon:'🌱', objective:'Terminar com mais sementes no próprio armazém, usando semeadura, captura e jogadas bônus.',
    board:'O tabuleiro Kalah tem duas fileiras de seis covas e dois armazéns nas extremidades. Cada participante controla a fileira do seu lado e o armazém correspondente.',
    pieces:'As sementes começam distribuídas igualmente nas doze covas. Os armazéns começam vazios. No padrão, cada cova começa com quatro sementes; a opção do jogo permite seis.',
    start:'Escolha uma cova do seu lado que tenha sementes. Todas as sementes dessa cova são retiradas e distribuídas uma a uma pelas covas seguintes, no sentido do percurso.',
    moves:'Ao semear, pule o armazém do adversário. Se a última semente cair no seu próprio armazém, você ganha outra jogada. Se cair numa cova vazia do seu lado e a cova oposta tiver sementes, capture as sementes opostas junto com a última semente.',
    rules:['Só escolha uma cova do seu próprio lado.', 'Não coloque sementes no armazém do adversário.', 'A captura acontece quando a última semente cai numa cova vazia do seu lado e a cova oposta contém sementes.'],
    scoring:'Cada semente no seu armazém vale uma unidade. Quando um dos lados fica sem sementes nas covas, as sementes restantes do outro lado são recolhidas para o respectivo armazém.',
    win:'A partida termina quando um dos lados fica vazio. Vence quem tiver mais sementes no armazém; se os totais forem iguais, há empate.',
    examples:['Se você retirar 8 sementes, distribui uma por vez nas casas seguintes, pulando o armazém do adversário.', 'Se a última semente cair numa cova vazia do seu lado e houver sementes na cova oposta, você captura as sementes da cova oposta e a última que acabou de colocar.'],
    strategies:['Conte quantas sementes estão na cova antes de jogar: a divisão por 13 ajuda a prever o destino final.', 'Tente terminar uma semeadura no seu armazém para ganhar uma jogada bônus.', 'Observe as covas opostas para preparar capturas, sem deixar oportunidades fáceis para o adversário.'],
    practice:[
      {q:'Quantas covas pequenas existem no tabuleiro?',options:['6','12','14'],a:1,why:'Há duas fileiras com seis covas: doze ao todo, além dos dois armazéns.'},
      {q:'Qual armazém deve ser pulado durante a semeadura?',options:['O seu','O do adversário','Os dois armazéns'],a:1,why:'A semeadura não deposita sementes no armazém do adversário.'},
      {q:'Quando acontece uma jogada bônus?',options:['Quando a última semente cai no seu armazém','Quando a primeira semente cai numa cova vazia','Quando você captura sementes'],a:0,why:'Terminar a distribuição no próprio armazém concede outra jogada.'},
      {q:'A última semente caiu numa cova vazia do seu lado e a cova oposta tem sementes. O que acontece?',options:['Você captura as sementes opostas e a última semente','Você perde todas as sementes','O turno é cancelado'],a:0,why:'Essa é a condição de captura do Kalah implementado no jogo.'},
      {q:'Seu lado ficou sem sementes nas covas. Como termina a partida?',options:['O jogo reinicia','As sementes restantes do outro lado vão para o armazém e comparam-se os totais','O adversário joga indefinidamente'],a:1,why:'Quando um lado fica vazio, recolhem-se as sementes restantes e vence quem tiver mais no armazém.'}
    ],
    scenes:[
      ['Conheça o Kalah', 'Mancala é uma família de jogos de semeadura. Nesta versão do laboratório, chamada Kalah, o tabuleiro tem duas fileiras de seis covas e dois armazéns. Cada participante controla as seis covas do seu lado e o armazém correspondente.', 'Destacar as duas fileiras, os dois armazéns e as sementes iniciais.'],
      ['Escolha uma cova', 'Na sua vez, escolha uma cova do seu lado que tenha sementes. Retire todas elas e distribua uma por uma pelas casas seguintes, seguindo o percurso do tabuleiro. Durante a distribuição, pule o armazém do adversário.', 'Animar a retirada de sementes e a distribuição uma a uma, destacando o armazém pulado.'],
      ['Bônus e captura', 'Se a última semente cair no seu próprio armazém, você ganha outra jogada. Se cair numa cova vazia do seu lado e a cova oposta tiver sementes, você captura as sementes opostas e a última semente colocada.', 'Mostrar a jogada bônus e um exemplo de captura com setas.'],
      ['Conte e planeje', 'A quantidade de sementes da cova ajuda a prever onde a distribuição vai terminar. Dividir por treze ajuda a estudar voltas completas e resto. Observe também as covas opostas para preparar capturas e proteger suas sementes.', 'Exibir S = 13 × q + r com uma situação de contagem.'],
      ['Como vencer', 'Quando um dos lados fica sem sementes nas covas, as sementes restantes do outro lado são recolhidas para o armazém. Conte os dois armazéns. Quem tiver mais sementes vence; se os totais forem iguais, a partida termina empatada.', 'Mostrar recolhimento final e comparação dos dois armazéns.']
    ]
  }
};

// Abertura e encerramento comuns, com objetivo específico de cada jogo.
Object.values(window.PIPA_LEARNING_CONTENT).forEach(game => {
  game.scenes.unshift([
    'Boas-vindas ao desafio',
    `Olá! Neste vídeo vamos aprender ${game.name}. ${game.objective} Observe o tabuleiro, acompanhe as jogadas e pense nas possibilidades.`,
    `Abrir com o logotipo do Laboratório Digital PIPA, o nome ${game.name} e uma visão geral do tabuleiro real da página do jogo.`
  ]);
  game.scenes.push([
    'Sua vez de praticar',
    `Agora você já conhece o objetivo e as regras principais de ${game.name}. Antes da partida oficial, experimente o modo Aprender Jogando, confira as perguntas de compreensão e depois escolha jogar contra o computador ou contra outro aluno. Boa partida!`,
    'Retomar o tabuleiro, destacar o botão Aprender Jogando, depois os dois modos de partida e finalizar com uma mensagem de incentivo.'
  ]);
});
