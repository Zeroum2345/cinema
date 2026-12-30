import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

/**
 * Poltrona em metros; a premium tem a mesma largura, com encosto mais alto e apoio de cabeça. A origem fica no piso, ao centro; quem senta olha para -z.
 * O estofado recebe a cor do estado; a estrutura fica sempre escura.
 * A versão `leve`, para celulares e tablets, tem as mesmas medidas com menos da metade dos triângulos.
 */
export function criarPoltrona({ premium = false, leve = false } = {}) {
  const gomos = premium ? 4 : 5
  const altura = premium ? 0.72 : 0.68
  const encosto = almofada({ largura: 0.5, comprimento: altura, espessura: premium ? 0.15 : 0.13, abraco: 0.014, arco: 0.02, encontro: 0, gomos, leve })
    .rotateX(INCLINACAO - Math.PI / 2)
    .translate(0, 0.43 + altura / 2, 0.24)
  const assento = almofada({ largura: 0.47, comprimento: 0.5, espessura: premium ? 0.19 : 0.16, abraco: 0.006, arco: -0.01, encontro: 1, gomos, leve })
    .rotateX(0.07)
    .translate(0, premium ? 0.435 : 0.42, -0.04)
  // Mais grosso que o encosto, o apoio aparece também por trás, que é como a sala é vista.
  const apoio = almofada({ largura: 0.42, comprimento: 0.2, espessura: 0.21, abraco: 0.01, arco: 0, gomos: 0, leve })
    .rotateX(INCLINACAO - Math.PI / 2)
    .translate(0, 1.08, 0.285)
  const bloco = (l: number, a: number, p: number, raio: number) =>
    leve ? new THREE.BoxGeometry(l, a, p) : caixa(l, a, p, 1, raio)
  const lado = (s: number) => [
    caixa(0.06, 0.045, 0.42, 1, 0.01).translate(s * 0.277, 0.63, -0.02),
    bloco(0.054, 0.61, 0.38, 0.01).translate(s * 0.277, 0.305, 0),
  ]
  const portaCopos = new THREE.LatheGeometry(
    [[0, 0], [0.03, 0], [0.034, 0.075], [0.027, 0.075], [0.024, 0.012], [0, 0.012]].map(([x, y]) => new THREE.Vector2(x, y)),
    leve ? 6 : 12,
  ).translate(0.275, 0.58, -0.255)
  // O corpo fecha o vão sob o assento; o rodapé recuado faz sombra e evita que pareça um bloco no chão.
  const corpo = bloco(0.51, 0.29, 0.28, 0.012).translate(0, 0.205, 0.02)
  const rodape = new THREE.BoxGeometry(0.51, 0.07, 0.21).translate(0, 0.035, 0.02)

  const juntar = (partes: THREE.BufferGeometry[]) => mergeGeometries(partes.map((g) => (g.index ? g.toNonIndexed() : g)))!
  return {
    estofado: juntar(premium ? [encosto, assento, apoio] : [encosto, assento]),
    estrutura: juntar([...lado(-1), ...lado(1), portaCopos, corpo, rodape]),
  }
}

const caixa = (l: number, a: number, p: number, segmentos: number, raio: number) =>
  new RoundedBoxGeometry(l, a, p, segmentos, raio)

/** Quanto da espessura resta a uma distância da borda: 0 na beirada, 1 depois do raio. */
const arredondar = (distancia: number, raio: number) =>
  distancia >= raio ? 1 : Math.sqrt(Math.max(0, 1 - (1 - distancia / raio) ** 2))

const RAIO = 0.028
const RAIO_DO_CANTO = 0.04
const INCLINACAO = 0.16
const LADO_DO_TECIDO = 0.25

/**
 * Estofado deitado: a face de cima (+y) tem gomos ao longo do comprimento (z).
 * `abraco` avança as laterais e `arco` avança as duas pontas.
 * `encontro` é a ponta (0 ou 1) que toca a outra almofada, onde a luz quase não chega.
 * Sem `gomos`, a face é lisa.
 */
function almofada({ largura, comprimento, espessura, abraco, arco, encontro, gomos, leve }: {
  largura: number
  comprimento: number
  espessura: number
  abraco: number
  arco: number
  encontro?: 0 | 1
  gomos: number
  leve: boolean
}) {
  const beira = (leve ? [0, 1] : [0, 0.3, 1]).map((parte) => (parte * RAIO) / largura)
  // No mínimo duas por gomo: uma no alto e outra na costura.
  const divisoes = gomos * (leve ? 2 : 4)
  const colunas = Array.from({ length: Math.max(0, divisoes - 1) }, (_, i) => (i + 1) / divisoes)
  const frente = [...beira, ...colunas, ...beira.map((d) => 1 - d)].sort((a, b) => a - b)
  const costas = [...beira.map((d) => 1 - d), 0.5, ...[...beira].reverse()]
  // A volta termina onde começou: a coluna repetida deixa o tecido fechar sem esticar.
  const volta = [...frente.map((u) => [u, 1]), ...costas.map((u) => [u, -1]), [0, 1]]

  const ponta = (leve ? [0, 0.4, 2.2] : [0, 0.1, 0.4, 1, 2.2]).map((parte) => (parte * RAIO_DO_CANTO) / comprimento)
  // A primeira e a última linha se repetem sem espessura, para fechar as pontas.
  const linhas = [0, ...ponta, 0.35, 0.65, ...ponta.map((d) => 1 - d).reverse(), 1]

  const ponto = (u: number, lado: number, l: number, fechada: boolean) => {
    const ateAPonta = Math.min(l, 1 - l) * comprimento
    const meia = largura / 2 - RAIO_DO_CANTO * (1 - arredondar(ateAPonta, RAIO_DO_CANTO))
    const quina = RAIO * (1 - arredondar(ateAPonta, RAIO) * arredondar(Math.min(u, 1 - u) * largura, RAIO))
    // Só há costura entre gomos, nunca nas laterais, e ela some perto das pontas para o contorno ficar reto.
    const entreGomos = gomos > 0 && lado === 1 && Math.min(u, 1 - u) > 0.5 / gomos
    const costura = entreGomos
      ? THREE.MathUtils.smoothstep(ateAPonta, 0.02, 0.085) * (1 - Math.abs(Math.sin(u * gomos * Math.PI)) ** 0.6)
      : 0
    const centro = abraco * (2 * u - 1) ** 2 + arco * (2 * l - 1) ** 2
    const x = (2 * u - 1) * meia
    const y = centro + (fechada ? 0 : lado * (espessura / 2 - quina) - 0.022 * costura)
    return { x, y, costura }
  }

  const caminho = [0]
  volta.slice(1).forEach(([u, lado], i) => {
    const [a, b] = [ponto(volta[i][0], volta[i][1], 0.5, false), ponto(u, lado, 0.5, false)]
    caminho.push(caminho[i] + Math.hypot(b.x - a.x, b.y - a.y))
  })
  const repeticoes = Math.round(caminho.at(-1)! / LADO_DO_TECIDO)

  const pontos: number[] = []
  const cores: number[] = []
  const uvs: number[] = []
  linhas.forEach((l, i) => {
    const fechada = i === 0 || i === linhas.length - 1
    const dobra = fechada ? (l - 0.5) * espessura : 0
    const fresta =
      encontro === undefined ? 1 : 0.35 + 0.65 * THREE.MathUtils.smoothstep(Math.abs(l - encontro) * comprimento, 0.05, 0.22)
    volta.forEach(([u, lado], j) => {
      const { x, y, costura } = ponto(u, lado, l, fechada)
      const sombra = fresta * (1 - 0.6 * costura)
      pontos.push(x, y, (l - 0.5) * comprimento)
      cores.push(sombra, sombra, sombra)
      uvs.push((caminho[j] / caminho.at(-1)!) * repeticoes, (l * comprimento + dobra) / LADO_DO_TECIDO)
    })
  })

  const indices: number[] = []
  for (let i = 0; i < linhas.length - 1; i++) {
    for (let j = 0; j < volta.length - 1; j++) {
      const a = i * volta.length + j
      const c = a + volta.length
      indices.push(a, c, a + 1, a + 1, c, c + 1)
    }
  }
  const bruta = new THREE.BufferGeometry()
  bruta.setAttribute('position', new THREE.Float32BufferAttribute(pontos, 3))
  bruta.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3))
  bruta.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  bruta.setIndex(indices)
  const forma = mergeVertices(bruta, 1e-5)
  forma.computeVertexNormals()
  return forma
}

/** Veludo que se repete sem emenda: manchas suaves do pelo penteado e grão fino. Serve de cor e de relevo. */
export function criarVeludo() {
  const lado = 256
  // Ruído com semente fixa, para o tecido ser sempre o mesmo.
  let semente = 7
  const sorteio = Float32Array.from({ length: lado * lado }, () => (semente = (semente * 16807) % 2147483647) / 2147483647)
  const ruido = (x: number, y: number, celulas: number) => {
    const [gx, gy] = [(x / lado) * celulas, (y / lado) * celulas]
    const [ix, iy] = [Math.floor(gx), Math.floor(gy)]
    const em = (i: number, j: number) => sorteio[(j % celulas) * lado + (i % celulas)]
    const [fx, fy] = [THREE.MathUtils.smoothstep(gx - ix, 0, 1), THREE.MathUtils.smoothstep(gy - iy, 0, 1)]
    const { lerp } = THREE.MathUtils
    return lerp(lerp(em(ix, iy), em(ix + 1, iy), fx), lerp(em(ix, iy + 1), em(ix + 1, iy + 1), fx), fy)
  }
  const dados = new Uint8Array(lado * lado * 4)
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const tom = 0.74 + 0.07 * ruido(x, y, 5) + 0.05 * ruido(x, y, 32) + 0.14 * sorteio[y * lado + x]
      dados.set([tom * 255, tom * 255, tom * 255, 255], (y * lado + x) * 4)
    }
  }
  const textura = new THREE.DataTexture(dados, lado, lado)
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping
  textura.magFilter = THREE.LinearFilter
  textura.minFilter = THREE.LinearMipmapLinearFilter
  textura.generateMipmaps = true
  textura.anisotropy = 4
  textura.needsUpdate = true
  return textura
}

/** Marcação deitada no piso, do tamanho de um lugar. */
export const criarPiso = () => new THREE.PlaneGeometry(0.6, 0.96).rotateX(-Math.PI / 2).translate(0, 0.012, 0)

/** Espaço para cadeira de rodas. Da vista geral, a fileira de trás esconde o piso; a placa aparece por cima dela. */
export function criarEspaco() {
  const placa = () => new THREE.PlaneGeometry(0.32, 0.512)
  return {
    marcas: mergeGeometries([
      criarPiso(),
      placa().translate(0, 1.08, 0.515),
      placa().rotateY(Math.PI).translate(0, 1.08, 0.485),
    ])!,
    suporte: mergeGeometries([
      new THREE.BoxGeometry(0.03, 0.9, 0.02).translate(0, 0.45, 0.5),
      new THREE.BoxGeometry(0.33, 0.522, 0.026).translate(0, 1.08, 0.5),
    ])!,
  }
}

/**
 * Marcação no piso, com moldura e, se houver, um traço de ícone (24 × 24) no centro.
 * É em tons de cinza: a cor vem do estado do lugar, como no estofado.
 */
export function criarMarcacao(traco?: string) {
  const tela = document.createElement('canvas')
  ;[tela.width, tela.height] = [320, 512]
  const c = tela.getContext('2d')!
  c.fillStyle = '#5a5a5a'
  c.fillRect(0, 0, 320, 512)
  c.strokeStyle = '#ffffff'
  c.lineWidth = 16
  c.strokeRect(14, 14, 292, 484)
  if (traco) {
    c.translate(160, 256)
    c.scale(15, 15)
    c.translate(-12, -12)
    c.lineWidth = 1.7
    c.lineCap = c.lineJoin = 'round'
    c.stroke(new Path2D(traco))
  }
  const textura = new THREE.CanvasTexture(tela)
  textura.colorSpace = THREE.SRGBColorSpace
  textura.anisotropy = 8
  return textura
}
