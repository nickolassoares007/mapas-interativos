(window.LIVROS = window.LIVROS || []).push({n:4, titulo:'Tempo do Desprezo', tipo:'Romance',
 nota:'Todos os caminhos se cruzam em Thanedd. Depois do golpe, cada um vai parar em um canto do mapa.',
 eventos:[
  {id:'4a', lugar:'carreras', cap:'Capítulo 1', titulo:'De volta aos contratos', quem:['geralt'], conferir:true, texto:'De volta a Temeria, Geralt caça monstros na região para juntar dinheiro. Ele vai precisar pagar por informações.'},
  {id:'4b', lugar:'dorian', cap:'Capítulo 1', titulo:'A consulta com Codringher', quem:['geralt','codringher'], texto:'Geralt contrata Codringher e Fenn para descobrir quem está por trás de Rience. Sai dali sabendo que muita gente poderosa quer Ciri. Mais tarde, o escritório é incendiado, e os dois são mortos.'},
  {id:'4c', lugar:'anchor', cap:'Capítulo 1', titulo:'Os assassinos na estrada', quem:['geralt'], conferir:true, texto:'Matadores de aluguel esperam Geralt no caminho. A luta é curta.'},
  {id:'4d', lugar:'gorsvelen', cap:'Capítulo 2', titulo:'Um passeio que dá errado', quem:['ciri','yennefer','tissaia','margarita'], texto:'Yennefer leva Ciri à cidade para matriculá-la em Aretusa. No passeio, a menina provoca uma confusão em uma feira de animais exóticos e foge. Ao ouvir que Geralt está por perto, pega um cavalo e parte à noite.'},
  {id:'4e', lugar:'hirundum', cap:'Capítulo 2', titulo:'A Perseguição Selvagem', quem:['geralt','ciri','yennefer','jaskier','hofmeier'], texto:'Cavalgando na tempestade, Ciri é seguida pela Perseguição Selvagem até a fazenda onde Geralt trabalha. Yennefer vem atrás dela, e os dois finalmente se reencontram.'},
  {id:'4f', lugar:'thanedd', cap:'Capítulo 3', titulo:'O banquete dos feiticeiros', quem:['geralt','yennefer','tissaia','margarita','filippa','dijkstra','vilgefortz','triss'], texto:'Na véspera do congresso, Geralt é cercado de convites e ameaças. Dijkstra quer comprá-lo, e Vilgefortz pede que ele escolha um lado. Geralt responde que não tem lado.'},
  {id:'4g', lugar:'thanedd', cap:'Capítulo 4', titulo:'A madrugada do golpe', quem:['geralt','ciri','yennefer','tissaia','filippa','dijkstra','vilgefortz','triss'], texto:'Filippa e Dijkstra prendem os magos ligados a Nilfgaard. Em transe, Ciri anuncia que a guerra já começou. Tissaia solta os presos, os Scoia’tael invadem e tudo desmorona. Vilgefortz derrota Geralt com facilidade e o deixa quebrado; Ciri entra no portal instável de Tor Lara.'},
  {id:'4h', lugar:'vengerberg', cap:'Capítulo 5', titulo:'A guerra chega ao Norte', quem:['reis'], texto:'Nilfgaard avança por Lyria, Rívia e Aedirn. As notícias chegam aos pedaços, enquanto Temeria faz um acordo com Emhyr para ficar de fora.'},
  {id:'4i', lugar:'posada', cap:'Capítulo 5', titulo:'O Vale das Flores volta aos elfos', quem:['francesca'], texto:'Emhyr entrega Dol Blathanna aos elfos, com Francesca Findabair como rainha, mas sob a proteção de Nilfgaard.'},
  {id:'4j', lugar:'duencanell', cap:'Capítulo 5', titulo:'A cura entre as dríades', quem:['geralt','jaskier'], texto:'Triss mandou Geralt para Brokilon, onde as dríades tratam os ferimentos dele. Jaskier entra na floresta e conta o que aconteceu no mundo. Ninguém sabe onde Ciri está.'},
  {id:'4k', lugar:'nilfgaard', cap:'Capítulo 5', titulo:'A falsa princesa', quem:['emhyr'], texto:'Uma garota é apresentada à corte como Cirilla de Cintra. Emhyr sabe que não é ela e manda continuar a busca em segredo.'},
  {id:'4l', lugar:'frigideira', cap:'Capítulo 6', titulo:'Sozinha no deserto', quem:['ciri','unicornio'], texto:'O portal joga Ciri no meio de Korath. Ela só sobrevive com a ajuda de um unicórnio. Para curá-lo, usa a força do fogo, vê até onde esse poder pode levá-la e renuncia à magia.'},
  {id:'4m', lugar:'estalagemgeso', cap:'Capítulo 7', titulo:'O nome Falka', quem:['ciri','ratos'], texto:'Capturada por caçadores de recompensas, Ciri escapa no meio de uma briga ao lado dos Ratos. Pela primeira vez, mata uma pessoa. Quando perguntam seu nome, ela responde: Falka.'}
 ],
 rotas:{
  geralt:[{e:'4a'},{e:'4b',via:[[940,1196]]},{e:'4c'},{e:'4e',via:[[720,1226],[600,1224]]},{e:'4f',via:[[600,1206]]},{e:'4g'},{e:'4j',salto:true,via:[[640,1300]]}],
  ciri:[{e:'4d',de:'ellander',via:[[1010,1210],[820,1236]]},{e:'4e'},{e:'4g',via:[[590,1196]]},{e:'4l',salto:true,via:[[1000,1480],[1520,1660]]},{e:'4m',via:[[1730,2140],[1570,2290]]}],
  yennefer:[{e:'4d',de:'ellander',via:[[1010,1210],[820,1236]]},{e:'4e'},{e:'4f',via:[[590,1196]]},{e:'4g'}],
  jaskier:[{e:'4e'},{e:'4j',via:[[640,1240],[650,1330]]}]
 }});
