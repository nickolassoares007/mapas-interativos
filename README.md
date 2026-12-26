# Mapas interativos

Mapas dos livros que estou lendo. A ideia é relembrar a história andando por ela: ver onde ficam as cidades, por onde cada personagem passou e o que aconteceu em cada parada.

**[Abrir a estante](https://nickolassoares007.github.io/mapas-interativos/)**

![Estante com as capas dos mapas](estante.jpg)

## Mapas disponíveis

| Livro | Autor | O que tem no mapa |
|---|---|---|
| [The Witcher](the-witcher/) | Andrzej Sapkowski | Os 9 livros da saga, sem nada dos jogos ou da série. Reinos, rios, cidades e o caminho de Geralt, Ciri, Yennefer e Jaskier |
| [Nas Montanhas da Loucura](nas-montanhas-da-loucura/) | H. P. Lovecraft | A expedição à Antártida, parada por parada |

## Como usar

- **No site:** abra [a estante](https://nickolassoares007.github.io/mapas-interativos/) e escolha um livro.
- **No computador:** baixe o projeto em **Code → Download ZIP**, descompacte e abra o `index.html`. Funciona sem internet; só as fontes mudam.

## Cuidado com spoilers

- No mapa de The Witcher, os livros 5 a 9 começam bloqueados. Marque **Já li** para abrir cada um, ou desmarque os que ainda não leu.
- No mapa de Nas Montanhas da Loucura, a história aparece inteira. Use o filtro no topo para ver só até onde você leu.
- Os arquivos da pasta `the-witcher/dados` têm o texto de todos os livros, sem bloqueio.

## Como o projeto está organizado

```
index.html                    a estante
livros.js                     a lista de livros da estante
the-witcher/                  mapa de The Witcher
  dados/                      cidades, personagens e um arquivo por livro
  ferramentas/                programa em Python que desenha o terreno
nas-montanhas-da-loucura/     mapa de Nas Montanhas da Loucura
```

Feito com HTML, CSS e JavaScript, sem nada para instalar.

## Como acrescentar um livro

1. Crie uma pasta com o mapa. O arquivo principal precisa se chamar `index.html`.
2. Coloque nela uma imagem `capa.jpg`.
3. Copie um bloco em `livros.js` e troque título, autor, pasta e cor.

## Sobre os mapas

Projeto de fã, sem fins comerciais e sem ligação com autores ou editoras. As obras pertencem a seus autores.

Não existe mapa oficial da saga The Witcher. O desenho é original, com posições aproximadas, montado a partir de referências sobre os livros. Se encontrar um erro, abra uma *issue*.

Mapas e código feitos com a ajuda do Claude, da Anthropic.
