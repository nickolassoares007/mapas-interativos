(window.LIVROS = window.LIVROS || []).push({n:2, titulo:'A Espada do Destino', tipo:'Contos',
 nota:'Também são contos, mas os dois últimos já formam uma viagem: a de Geralt até Ciri.',
 eventos:[
  {id:'2a', lugar:'holopole', cap:'O limite do possível', titulo:'A caçada ao dragão', quem:['geralt','borch','jaskier','yennefer','yarpen','eyck','niedamir'], texto:'Geralt conhece Borch Três Gralhas e acaba na expedição de Niedamir contra um dragão ferido, onde reencontra Yennefer. Nas montanhas surge um dragão dourado, que as lendas diziam impossível: é o próprio Borch, protegendo a fêmea e o filhote.'},
  {id:'2b', lugar:'aeddgynvael', cap:'Um fragmento de gelo', titulo:'Dois homens e uma resposta', quem:['geralt','yennefer','istredd'], texto:'Geralt mata um monstro no lixão da cidade enquanto Yennefer se divide entre ele e Istredd. Os dois rivais marcam um duelo, mas ela vai embora sem escolher nenhum.'},
  {id:'2c', lugar:'novigrad', cap:'O fogo eterno', titulo:'O sósia do mercador', quem:['geralt','jaskier','dainty','dudu'], texto:'Um doppler copia Dainty Biberveldt e faz negócios que parecem absurdos, mas dão um lucro enorme. Depois da perseguição, Geralt se recusa a matá-lo, e Dudu ganha um lugar na cidade como primo de Dainty.'},
  {id:'2d', lugar:'bremervoord', cap:'Um pequeno sacrifício', titulo:'O duque, a sereia e a trovadora', quem:['geralt','jaskier','essi','agloval','sheenaz'], texto:'Geralt serve de intérprete entre Agloval e Sh’eenaz e investiga mortes no mar, que levam a uma escadaria submersa. Enquanto isso, Essi Daven se apaixona por ele, e ele não consegue corresponder.'},
  {id:'2e', lugar:'nastrog', cap:'A espada do destino', titulo:'A noiva em fuga', quem:['ciri'], conferir:true, texto:'Prometida ao príncipe Kistrin, de Verden, Ciri foge e acaba entrando sozinha em Brokilon.'},
  {id:'2f', lugar:'duencanell', cap:'A espada do destino', titulo:'A água de Brokilon', quem:['geralt','ciri','braenn','eithne','druida'], texto:'Levando uma mensagem do rei Venzlav, Geralt encontra na floresta uma menina perdida e teimosa. As dríades querem ficar com ela, mas a água de Brokilon não apaga quem ela é. Geralt percebe que Ciri é a criança prometida a ele e, mesmo assim, a entrega ao druida e vai embora.'},
  {id:'2g', lugar:'ponte', cap:'Algo mais', titulo:'Aquilo que você não espera', quem:['geralt','yurga'], conferir:true, texto:'Geralt salva o mercador Yurga, preso com a carroça em uma ponte ao anoitecer, e sai gravemente ferido. Como pagamento, pede aquilo que Yurga encontrar em casa sem esperar.'},
  {id:'2h', lugar:'cintra', cap:'Algo mais', titulo:'A criança recusada e a queda', quem:['geralt','calanthe','ciri'], texto:'Na febre, Geralt relembra a visita em que Calanthe o desafiou a reconhecer a criança, e ele preferiu partir sem ela. Depois, por Jaskier, vem a notícia: Nilfgaard tomou Cintra e a rainha morreu. Ninguém sabe de Ciri.'},
  {id:'2i', lugar:'monte', cap:'Algo mais', titulo:'Os nomes no obelisco', quem:['geralt','yurga'], texto:'No monumento aos feiticeiros mortos na batalha, Geralt procura, apavorado, o nome de Yennefer. A Morte lhe fala ali, mas não o leva.'},
  {id:'2j', lugar:'casayurga', cap:'Algo mais', titulo:'O reencontro', quem:['geralt','ciri','yurga'], texto:'O inesperado na casa de Yurga é uma menina órfã que a esposa dele acolheu: Ciri. Ela corre para Geralt, e desta vez ele não vai embora.'}
 ],
 rotas:{
  geralt:[{e:'2a'},{e:'2b',salto:true},{e:'2c',salto:true,via:[[1010,330],[860,640]]},{e:'2d',salto:true,via:[[720,1140],[600,1226],[470,1290],[430,1400]]},{e:'2f',salto:true,via:[[470,1420]]},{e:'2g',salto:true,via:[[760,1440]]},{e:'2i'},{e:'2j'}],
  ciri:[{e:'2e'},{e:'2f',via:[[520,1560]]},{e:'2h',via:[[560,1560],[500,1680]]},{e:'2j',via:[[580,1720],[700,1780]]}],
  yennefer:[{e:'2a'},{e:'2b',salto:true}],
  jaskier:[{e:'2a'},{e:'2c',salto:true,via:[[860,640]]},{e:'2d',salto:true,via:[[720,1140],[600,1226],[470,1290],[430,1400]]}]
 }});
