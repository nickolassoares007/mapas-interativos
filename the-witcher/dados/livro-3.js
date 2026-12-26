(window.LIVROS = window.LIVROS || []).push({n:3, titulo:'O Sangue dos Elfos', tipo:'Romance',
 nota:'Aqui começa a saga. As linhas cheias são viagens de verdade.',
 eventos:[
  {id:'3a', lugar:'bleobheris', cap:'Capítulo 1', titulo:'A balada que chama atenção', quem:['jaskier','yennefer','rience'], conferir:true, texto:'Jaskier canta sobre o bruxo e a menina de Cintra diante de uma plateia de todas as raças. Rience ouve, captura o trovador em um bordel ali perto e o tortura para saber onde Ciri está. Yennefer chega a tempo e deixa o rosto dele queimado.'},
  {id:'3b', lugar:'kaermorhen', cap:'Capítulos 1 a 3', titulo:'O treino na fortaleza', quem:['geralt','ciri','vesemir','bruxos','triss'], texto:'Geralt leva Ciri para a fortaleza dos bruxos, onde ela aprende a lutar. Triss é chamada por causa dos transes da menina e descobre que ela é uma Fonte, com um poder que ninguém ali sabe controlar. O conselho é claro: procurar Yennefer.'},
  {id:'3c', lugar:'shaerrawedd', cap:'Capítulo 4', titulo:'A caravana e as rosas brancas', quem:['geralt','ciri','triss','yarpen'], texto:'Na viagem para o sul, Triss adoece e o grupo segue com a caravana de Yarpen Zigrin. Nas ruínas élficas, Geralt conta a Ciri a história de Aelirenn. Os Scoia’tael atacam, e a carga se revela uma armadilha: só pedras, para testar a lealdade dos anões.'},
  {id:'3d', lugar:'ellander', cap:'Capítulos 5 a 7', titulo:'As lições de Yennefer', quem:['geralt','ciri','yennefer','nenneke','jarre'], texto:'Geralt deixa Ciri no templo de Melitele para estudar e segue atrás de Rience. Yennefer chega para ensinar magia, e a antipatia entre as duas vira aos poucos um laço de mãe e filha. No fim do livro, elas partem juntas.'},
  {id:'3e', lugar:'oxenfurt', cap:'Capítulos 5 e 6', titulo:'A caça a Rience', quem:['geralt','jaskier','shani','dijkstra','filippa','rience'], texto:'Depois de trabalhar como guarda em uma barca no delta do Pontar, Geralt chega a Oxenfurt atrás de Rience. Ele vence os assassinos enviados para matá-lo, mas Rience foge por um portal, e Filippa impede Geralt de segui-lo.'},
  {id:'3f', lugar:'hagge', cap:'Capítulo 6', titulo:'O conselho secreto dos reis', quem:['reis'], texto:'Os soberanos do Norte se reúnem às escondidas e planejam provocar a guerra contra Nilfgaard. Concluem também que Ciri, herdeira de Cintra, é um risco e deve morrer.'},
  {id:'3g', lugar:'nilfgaard', cap:'Capítulo 6', titulo:'As ordens do imperador', quem:['emhyr'], texto:'Longe dali, Emhyr também procura Ciri e cobra resultados de seus homens.'}
 ],
 rotas:{
  geralt:[{e:'3b'},{e:'3c',via:[[1640,470]]},{e:'3d',via:[[1390,820],[1230,980],[1180,1090]]},{e:'3e',via:[[1010,1070],[970,1000],[890,1012]]}],
  ciri:[{e:'3b'},{e:'3c',via:[[1640,470]]},{e:'3d',via:[[1390,820],[1230,980],[1180,1090]]}],
  yennefer:[{e:'3a'},{e:'3d',via:[[1210,970]]}],
  jaskier:[{e:'3a'},{e:'3e',via:[[1130,900],[960,930]]}]
 }});
