# Mapas interativos

Uma estante de mapas para explorar livros: veja onde ficam os lugares, por onde os personagens passaram e o que aconteceu em cada parada.

**[Abrir a estante](https://nickolassoares007.github.io/mapas-interativos/)**

![Estante com as capas dos mapas](estante.jpg)

## Mapas disponíveis

| Livro | Autor | O que tem no mapa |
|---|---|---|
| [The Witcher](https://nickolassoares007.github.io/mapas-interativos/the-witcher/) | Andrzej Sapkowski | Os 9 livros da saga, sem nada dos jogos ou da série. Reinos, rios, cidades e o caminho de Geralt, Ciri, Yennefer e Jaskier |
| [Nas Montanhas da Loucura](https://nickolassoares007.github.io/mapas-interativos/nas-montanhas-da-loucura/) | H. P. Lovecraft | A expedição à Antártida, parada por parada |

## Como acrescentar um livro

Cada livro é uma pasta com o mapa dentro. A estante lê a lista do arquivo `livros.js` e monta as capas sozinha.

### 1. Crie a pasta do livro

Use um nome curto, em letras minúsculas, sem acentos e com hífen no lugar dos espaços. Esse nome vira parte do endereço do site.

- Certo: `o-senhor-dos-aneis`
- Errado: `O Senhor dos Anéis`

### 2. Coloque o mapa na pasta

O arquivo principal precisa se chamar `index.html`, porque é ele que abre quando alguém clica na capa. Se o mapa usar outros arquivos, eles ficam na mesma pasta.

Para ter o botão de voltar, inclua esta linha no começo do `<body>`:

```html
<a href="../index.html">← Estante</a>
```

### 3. Coloque a imagem da capa

Salve uma imagem com o nome `capa.jpg` na mesma pasta. Um recorte do próprio mapa funciona bem. O tamanho sugerido é 900 × 780 pixels, porque a estante corta o que passar dessa proporção.

A pasta fica assim:

```
o-senhor-dos-aneis/
  index.html
  capa.jpg
```

### 4. Inclua o livro na estante

Abra o `livros.js` e acrescente um bloco no fim da lista, antes do `];`:

```js
  {titulo: 'O Senhor dos Anéis', autor: 'J. R. R. Tolkien', pasta: 'o-senhor-dos-aneis', cor: '#3f5b3a',
   texto: 'A viagem da Sociedade do Anel pela Terra-média.', extra: '3 livros'}
```

| Campo | O que é |
|---|---|
| `titulo` | Nome que aparece na capa |
| `autor` | Aparece logo abaixo do título |
| `pasta` | Nome da pasta, escrito exatamente igual |
| `cor` | Cor da capa, em código hexadecimal |
| `texto` | Descrição que aparece embaixo da estante |
| `extra` | Detalhe no pé da capa, como o número de livros. Pode ficar vazio: `''` |

O bloco anterior precisa terminar com vírgula. Sem ela, a estante aparece vazia.

### 5. Teste antes de enviar

Abra o `index.html` da estante no navegador, clique na capa nova e veja se o mapa abre e se o botão de voltar funciona.

### 6. Envie para o GitHub

1. No repositório, clique em **Add file → Upload files**.
2. Arraste a pasta do livro e o `livros.js` atualizado.
3. Clique em **Commit changes**.

O site se atualiza em alguns minutos. Para fechar, acrescente o livro à tabela **Mapas disponíveis** deste arquivo.

### Se algo não aparecer

| Problema | O que verificar |
|---|---|
| A estante ficou vazia | Falta uma vírgula ou uma aspa no `livros.js` |
| A capa aparece sem imagem | O arquivo não se chama `capa.jpg` ou está em outra pasta |
| Clicar na capa dá erro 404 | O nome em `pasta` está diferente do nome da pasta |
| Nada mudou no site | Espere alguns minutos e atualize com Ctrl + F5 |

## Sobre os mapas

Projeto de fã, sem fins comerciais e sem ligação com autores ou editoras. As obras pertencem a seus autores.

Não existe mapa oficial da saga The Witcher. O desenho é original, com posições aproximadas, montado a partir de referências sobre os livros. Se encontrar um erro, abra uma *issue*.

Mapas e código feitos com a ajuda do Claude, da Anthropic.
