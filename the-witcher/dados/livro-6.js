(window.LIVROS = window.LIVROS || []).push({n:6, titulo:'A Torre da Andorinha', tipo:'Romance',
 nota:'O livro conta a história de Ciri fora de ordem, a partir da cabana no pântano. A rota dela aqui segue a ordem em que as coisas aconteceram.',
 eventos:[
  {id:'6a', lugar:'pereplut', cap:'Capítulo 1 e outros', titulo:'O eremita e a garota ferida', quem:['ciri','vysogota'], texto:'Vysogota encontra Ciri desacordada no pântano, com o rosto cortado, e cuida dela durante semanas. É para ele que ela conta tudo o que viveu. No fim, ela vai embora sozinha, e ele morre pouco depois.'},
  {id:'6b', lugar:'jealousy', cap:'Capítulo 2', titulo:'O fim dos Ratos', quem:['ciri','ratos','bonhart'], texto:'Ao ouvir falar da falsa princesa, Ciri se afasta do bando, mas volta ao saber que há um caçador atrás deles. Chega tarde: Bonhart já matou todos os Ratos. Ele a derrota e a obriga a assistir ao que faz com os corpos.'},
  {id:'6c', lugar:'riedbrune', cap:'Capítulos 3 e 5', titulo:'O preço de passar', quem:['geralt','jaskier','milva','regis','cahir','fulko','angouleme'], texto:'A companhia deserta do exército de Meve e atravessa Trásrios. Em Riedbrune, Fulko propõe uma troca: liberdade para todos se Geralt caçar a quadrilha paga para matá-lo. Como guia, entrega Angoulême.'},
  {id:'6d', lugar:'fano', cap:'Capítulo 4', titulo:'A espada para Ciri', quem:['ciri','bonhart'], texto:'Bonhart leva a prisioneira a um armeiro e compra para ela uma espada gnômica magnífica, a futura Zireael. Ele quer vê-la lutar.'},
  {id:'6e', lugar:'claremont', cap:'Capítulo 4', titulo:'A arena', quem:['ciri','bonhart'], texto:'Na arena de um parente de Bonhart, Ciri é forçada a lutar pela vida diante de uma plateia. O estilo de bruxa não deixa dúvida de quem ela é.'},
  {id:'6f', lugar:'belhaven', cap:'Capítulo 6', titulo:'A mina', quem:['geralt','cahir','angouleme','schirru'], texto:'O grupo se divide. Perto de Belhaven, Geralt, Cahir e Angoulême seguem Schirrú até uma mina e descobrem que o mandante é Vilgefortz. A emboscada dá errado e o meio-elfo escapa.'},
  {id:'6g', lugar:'gorgon', cap:'Capítulo 7', titulo:'A caverna de Avallac’h', quem:['geralt','avallach','jaskier','milva','regis','cahir','angouleme'], texto:'Os druidas capturam o grupo e queimam os bandidos antes que Geralt consiga interrogá-los. Em ruínas élficas sob a montanha, Avallac’h explica quem é Ciri: descendente de Lara Dorren, herdeira do Sangue Antigo. Aconselha Geralt a não procurá-la. Ele não aceita.'},
  {id:'6h', lugar:'lanexeter', cap:'Capítulo 8', titulo:'O dinheiro de Kovir', quem:['dijkstra','esterad','triss'], texto:'Dijkstra viaja para pedir a Esterad o dinheiro que pode salvar o Norte. O rei encontra um jeito discreto de emprestar uma fortuna sem romper a neutralidade.'},
  {id:'6i', lugar:'skellige', cap:'Capítulo 9', titulo:'Yennefer em Skellige', quem:['yennefer','crach','vilgefortz'], texto:'Dada como morta, Yennefer reaparece no mar de Skellige e pede ajuda a Crach an Craite para encontrar Vilgefortz. Vai até o abismo de Sedna, sabendo que é uma armadilha, e é capturada e torturada.'},
  {id:'6j', lugar:'unicornio', cap:'Capítulo 10', titulo:'A fuga na égua negra', quem:['ciri','bonhart','skellen','rience'], texto:'Skellen, Bonhart e Rience negociam o destino de Ciri. Um dos homens tenta soltá-la, e no caos o poder dela volta. Ela foge montada em Kelpie, mas a estrela de aço de Skellen abre seu rosto. É assim que chega ao pântano.'},
  {id:'6k', lugar:'tarnmira', cap:'Capítulo 11', titulo:'Patins no gelo', quem:['ciri','bonhart','skellen','rience'], texto:'Perseguida até um lago congelado, Ciri calça patins e caça os perseguidores no meio da neblina. Rience morre na água gelada. Bonhart só observa da margem quando a Torre da Andorinha surge do nada e ela entra a cavalo.'}
 ],
 rotas:{
  geralt:[{e:'6c',de:'pontejaruga',via:[[1210,1680],[1110,1720]]},{e:'6f'},{e:'6g'}],
  ciri:[{e:'6b',de:'terrasratos'},{e:'6d'},{e:'6e',via:[[820,2370]]},{e:'6j'},{e:'6a',via:[[880,2370]]},{e:'6k',via:[[780,2290],[850,2230]]}],
  yennefer:[{e:'6i',de:'montecalvo',salto:true}],
  jaskier:[{e:'6c',de:'pontejaruga',via:[[1210,1680],[1110,1720]]},{e:'6g'}]
 }});
