export type Filme = {
  id: string
  /**
   * Define a sala e os horários. Nunca muda nem é reaproveitado, senão ingressos já comprados deixam de valer.
   * O resto da divisão por 8 (número de salas) não pode se repetir entre filmes em cartaz.
   */
  numero: number
  titulo: string
  /** A palavra gigante do catálogo. */
  curto: string
  ano: number
  direcao: string
  minutos: number
  generos: string[]
  sinopse: string
  /** Ponto do pôster que continua visível quando ele é cortado, na tira e na tela cheia. */
  foco: string
  /** Vídeo do YouTube. */
  trailer: string
  /** Quadro do filme exibido na tela da sala 3D, na forma "<vídeo do YouTube>/<arquivo>". */
  capa: string
  /** Ampliação que esconde as tarjas pretas do quadro. */
  zoom: number
  cor: string
}

export const FILMES: Filme[] = [
  {
    id: 'duna-parte-2',
    numero: 0,
    titulo: 'Duna: Parte 2',
    curto: 'Duna',
    ano: 2024,
    direcao: 'Denis Villeneuve',
    minutos: 166,
    generos: ['Ficção científica', 'Aventura'],
    sinopse:
      'Paul Atreides se une a Chani e aos Fremen em busca de vingança contra quem destruiu sua família, enquanto tenta evitar um futuro que só ele consegue prever.',
    foco: '50% 12%',
    trailer: '2JSy9OgwP7I',
    capa: '2JSy9OgwP7I/maxres2',
    zoom: 1.08,
    cor: '#ffb169',
  },
  {
    id: 'blade-runner-2049',
    numero: 1,
    titulo: 'Blade Runner 2049',
    curto: 'Blade Runner',
    ano: 2017,
    direcao: 'Denis Villeneuve',
    minutos: 164,
    generos: ['Ficção científica', 'Suspense'],
    sinopse:
      'Um caçador de replicantes descobre um segredo enterrado há décadas e parte em busca de Rick Deckard, desaparecido há trinta anos.',
    foco: '46% 2%',
    trailer: 'g-LzzkTi6hk',
    capa: 'g-LzzkTi6hk/maxres2',
    zoom: 1.38,
    cor: '#63d3d0',
  },
  {
    id: 'mad-max-estrada-da-furia',
    numero: 2,
    titulo: 'Mad Max: Estrada da Fúria',
    curto: 'Mad Max',
    ano: 2015,
    direcao: 'George Miller',
    minutos: 120,
    generos: ['Ação', 'Ficção científica'],
    sinopse:
      'Em um deserto pós-apocalíptico, Max se junta à Imperatriz Furiosa em uma fuga a toda velocidade do tirano Immortan Joe.',
    foco: '50% 26%',
    trailer: 'NH5TpcVaqCQ',
    capa: 'cNQGfWtaKLI/maxres1',
    zoom: 1.38,
    cor: '#ffc83d',
  },
  {
    id: 'la-la-land',
    numero: 3,
    titulo: 'La La Land: Cantando Estações',
    curto: 'La La Land',
    ano: 2016,
    direcao: 'Damien Chazelle',
    minutos: 128,
    generos: ['Musical', 'Romance'],
    sinopse:
      'Mia sonha em ser atriz e Sebastian, em abrir um clube de jazz. Em Los Angeles, os dois se apaixonam enquanto perseguem carreiras que podem separá-los.',
    foco: '24% 92%',
    trailer: 'n6Etrby2jwU',
    capa: 'UD-Cb2yeAPA/maxres1',
    zoom: 1.38,
    cor: '#b7a2ff',
  },
  {
    id: 'homem-aranha-atraves-do-aranhaverso',
    numero: 4,
    titulo: 'Homem-Aranha: Através do Aranhaverso',
    curto: 'Aranhaverso',
    ano: 2023,
    direcao: 'Joaquim Dos Santos, Kemp Powers e Justin K. Thompson',
    minutos: 140,
    generos: ['Animação', 'Ação'],
    sinopse:
      'Miles Morales reencontra Gwen Stacy, atravessa o multiverso e entra em conflito com a sociedade de Pessoas-Aranha que deveria protegê-lo.',
    foco: '38% 24%',
    trailer: 'O8UGVY-wZsg',
    capa: 'O8UGVY-wZsg/maxres3',
    zoom: 1.38,
    cor: '#ff8f85',
  },
  {
    id: 'ainda-estou-aqui',
    numero: 5,
    titulo: 'Ainda Estou Aqui',
    curto: 'Ainda Estou Aqui',
    ano: 2024,
    direcao: 'Walter Salles',
    minutos: 137,
    generos: ['Drama'],
    sinopse:
      'No Rio de Janeiro dos anos 1970, Eunice Paiva precisa reinventar a própria vida e a dos cinco filhos depois que o marido é levado pela ditadura militar.',
    foco: '86% 50%',
    trailer: '_NzqP0jmk3o',
    capa: '4SP2X7KCulU/maxres1',
    zoom: 1.08,
    cor: '#86c9e0',
  },
]

export const posterDoFilme = (filme: Filme) => `posteres/${filme.id}.webp`

export const imagemDoFilme = (filme: Filme) => `https://i.ytimg.com/vi/${filme.capa}.jpg`

export const duracao = (minutos: number) => `${Math.floor(minutos / 60)}h ${String(minutos % 60).padStart(2, '0')}min`
