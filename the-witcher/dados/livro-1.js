// quem: quem está na cena · conferir:true = vale checar no seu exemplar
// rotas: ordem das paradas. via:[[x,y]] = por onde a linha passa. salto:true = os contos não ligam os dois pontos por viagem
(window.LIVROS = window.LIVROS || []).push({n:1, titulo:'O Último Desejo', tipo:'Contos',
 nota:'Os contos são lembranças soltas, contadas na ordem do livro. Por isso as linhas são tracejadas: ligam histórias, não mostram uma viagem contínua.',
 eventos:[
  {id:'1a', lugar:'wyzim', cap:'O bruxo', titulo:'A noite com a estrige', quem:['geralt','foltest','velerad','ostrit'], texto:'Geralt aceita o contrato de Foltest: a filha do rei, amaldiçoada, virou uma estrige. Em vez de matá-la, ele passa a noite no palácio velho, usa Ostrit como isca e se tranca no sarcófago dela até o amanhecer. A maldição cai, mas a garota ainda rasga o pescoço dele.'},
  {id:'1b', lugar:'mansao', cap:'Um grão de verdade', titulo:'O homem com cara de fera', quem:['geralt','nivellen','vereena'], conferir:true, texto:'Seguindo a pista de dois corpos, Geralt encontra Nivellen, amaldiçoado e solitário. O perigo real é Vereena, uma bruxa (monstro parente dos vampiros) que o ama. Quando ela morre declarando esse amor, a maldição se desfaz.'},
  {id:'1c', lugar:'blaviken', cap:'O mal menor', titulo:'O Carniceiro de Blaviken', quem:['geralt','renfri','stregobor','caldemeyn'], texto:'Stregobor e Renfri pedem a mesma coisa a Geralt: que mate o outro. Ele recusa os dois. Ao entender que o bando dela vai massacrar a feira para arrancar o feiticeiro da torre, luta e mata todos, inclusive Renfri. A cidade o apedreja, e o apelido fica.'},
  {id:'1d', lugar:'cintra', cap:'Uma questão de preço', titulo:'O banquete e a Lei da Surpresa', quem:['geralt','calanthe','pavetta','duny','eist','druida'], texto:'Calanthe contrata Geralt para impedir um noivado incômodo. Duny aparece e cobra Pavetta pela Lei da Surpresa. No tumulto, o poder dela explode pelo salão. Tudo termina em dois casamentos, e Geralt, ao pedir sua recompensa pela mesma lei, amarra o próprio destino a uma criança que ainda não nasceu.'},
  {id:'1e', lugar:'posada', cap:'Os confins do mundo', titulo:'O diabo que dá boa-noite', quem:['geralt','jaskier','torque','filavandrel'], texto:'Contratados para expulsar um "diabo", Geralt e Jaskier descobrem Torque roubando sementes para os elfos famintos das montanhas. Os dois são capturados por Filavandrel e só escapam da execução porque a Rainha dos Campos intervém.'},
  {id:'1f', lugar:'rinde', cap:'O último desejo', titulo:'O gênio e a feiticeira', quem:['geralt','jaskier','yennefer','chireadan'], texto:'Jaskier abre um lacre que não devia e o gênio quase o mata. Em Rinde, Geralt encontra Yennefer, que cura o trovador e tenta prender a criatura para si. Com a casa vindo abaixo, ele usa o último desejo para salvá-la, unindo o destino dos dois.'},
  {id:'1g', lugar:'ellander', cap:'A voz da razão', titulo:'O descanso no templo', quem:['geralt','nenneke','jaskier'], texto:'É a história que costura o livro: Geralt se recupera do ferimento da estrige enquanto relembra os outros contos. Nenneke insiste em um transe para ver o futuro dele. No fim, ele é forçado a um duelo, vence com um truque dentro das regras e parte com Jaskier.'}
 ],
 rotas:{
  geralt:[{e:'1a'},{e:'1b',salto:true},{e:'1c',salto:true},{e:'1d',salto:true,via:[[880,900],[720,1240],[700,1500]]},{e:'1e',salto:true,via:[[900,1420],[1300,1220]]},{e:'1f',salto:true},{e:'1g',salto:true}],
  jaskier:[{e:'1e'},{e:'1f',salto:true},{e:'1g',salto:true}],
  yennefer:[{e:'1f'}]
 }});
