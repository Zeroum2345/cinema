export type Poltrona = {
  id: string
  fileira: string
  numero: number
  tipo: 'comum' | 'premium' | 'cadeirante' | 'acompanhante'
  /** Só no acompanhante: o espaço para cadeira de rodas ao qual está ligado. */
  par?: string
  /** Metros: x para os lados, y para cima, z afastando-se da tela. */
  posicao: [x: number, y: number, z: number]
}

export type Sala = {
  id: number
  nome: string
  fileiras: number
  largura: number
  poltronas: Poltrona[]
  tela: { largura: number; altura: number; posicao: [x: number, y: number, z: number] }
}

export const PASSO_FILEIRA = 1.15
export const DEGRAU = 0.36
const PASSO_POLTRONA = 0.62
const CORREDOR = 0.9

type Formato = { fileiras: number; blocos: number[]; premium: number; espacos: number }

const PEQUENA: Formato = { fileiras: 6, blocos: [4, 4], premium: 1, espacos: 1 }
const MEDIA: Formato = { fileiras: 8, blocos: [3, 6, 3], premium: 2, espacos: 2 }
const GRANDE: Formato = { fileiras: 10, blocos: [4, 8, 4], premium: 2, espacos: 2 }

function criarSala(id: number, { fileiras, blocos, premium, espacos }: Formato): Sala {
  const porFileira = blocos.reduce((a, b) => a + b)
  const largura = porFileira * PASSO_POLTRONA + (blocos.length - 1) * CORREDOR

  const xs: number[] = []
  let x = -largura / 2 + PASSO_POLTRONA / 2
  for (const bloco of blocos) {
    for (let i = 0; i < bloco; i++, x += PASSO_POLTRONA) xs.push(x)
    x += CORREDOR
  }

  const especial = new Map<number, Pick<Poltrona, 'tipo' | 'par'>>([
    [1, { tipo: 'cadeirante' }],
    [2, { tipo: 'acompanhante', par: 'A1' }],
  ])
  if (espacos === 2) {
    especial.set(porFileira, { tipo: 'cadeirante' })
    especial.set(porFileira - 1, { tipo: 'acompanhante', par: `A${porFileira}` })
  }

  const poltronas: Poltrona[] = []
  for (let f = 0; f < fileiras; f++) {
    const fileira = String.fromCharCode(65 + f)
    xs.forEach((px, i) => {
      const numero = i + 1
      poltronas.push({
        id: `${fileira}${numero}`,
        fileira,
        numero,
        tipo: f >= fileiras - premium ? 'premium' : 'comum',
        ...(f === 0 && especial.get(numero)),
        posicao: [px, f * DEGRAU, f * PASSO_FILEIRA],
      })
    })
  }

  const larguraTela = largura * 0.95
  const alturaTela = larguraTela / 1.85
  return {
    id,
    nome: `Sala\u00a0${id}`,
    fileiras,
    largura,
    poltronas,
    tela: { largura: larguraTela, altura: alturaTela, posicao: [0, 1 + alturaTela / 2, -(2.6 + larguraTela * 0.35)] },
  }
}

export const SALAS = [MEDIA, GRANDE, PEQUENA, GRANDE, MEDIA, PEQUENA, MEDIA, GRANDE].map((f, i) => criarSala(i + 1, f))
