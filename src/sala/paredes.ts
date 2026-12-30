import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { DEGRAU, PASSO_FILEIRA, type Sala } from '../domain/salas.ts'

/** Limites internos da sala, em metros. */
export function medidas(sala: Sala) {
  return {
    largura: sala.largura + 2.6,
    altura: Math.max(sala.tela.posicao[1] + sala.tela.altura / 2 + 0.8, sala.fileiras * DEGRAU + 2.6),
    frente: sala.tela.posicao[2] - 0.3,
    fundo: (sala.fileiras - 1) * PASSO_FILEIRA + 1.6,
  }
}

/** Do centro da fileira até a quina do degrau dela, em metros. */
export const FRENTE_DO_DEGRAU = 0.525

/** Altura do piso, que sobe um degrau por fileira e segue plano atrás da última. */
const pisoEm = (sala: Sala, z: number) =>
  THREE.MathUtils.clamp(Math.floor((z + FRENTE_DO_DEGRAU) / PASSO_FILEIRA), 0, sala.fileiras - 1) * DEGRAU

// Metros de parede ou de pano por repetição da textura.
const LADO_DO_CANELADO = 0.45
const LADO_DO_VELUDO = 1.3

/** Tecido canelado dos painéis: uma ondulação larga por repetição, quase sem contraste, e um grão leve. Só cor: como relevo, criaria ondas falsas de longe. */
export function criarCanelado() {
  const lado = 128
  let semente = 11
  const dados = new Uint8Array(lado * lado * 4)
  for (let i = 0; i < lado * lado; i++) {
    semente = (semente * 16807) % 2147483647
    const canelura = 0.5 - 0.5 * Math.cos(((i % lado) / lado) * 2 * Math.PI)
    const tom = 255 * (0.79 + 0.06 * canelura + 0.04 * (semente / 2147483647))
    dados.set([tom, tom, tom, 255], i * 4)
  }
  const textura = new THREE.DataTexture(dados, lado, lado)
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping
  textura.magFilter = THREE.LinearFilter
  textura.minFilter = THREE.LinearMipmapLinearFilter
  textura.generateMipmaps = true
  textura.anisotropy = 8
  textura.needsUpdate = true
  return textura
}

/** Um lado da sala (-1 à esquerda, 1 à direita): painéis em ripas largas, com uma luminária em cada vão entre eles. */
export function criarParede(sala: Sala, lado: -1 | 1) {
  const { largura, altura, frente, fundo } = medidas(sala)
  const [inicio, fim] = [frente + 1, fundo - 0.3]
  const quantos = Math.round((fim - inicio) / (2 * PASSO_FILEIRA))
  const passo = (fim - inicio) / quantos
  const [vao, ripas] = [0.44, 3]
  const ripa = (passo - vao) / ripas
  const topo = altura - 0.35
  const encostada = (fundura: number, a: number, comprimento: number, y: number, z: number) =>
    new THREE.BoxGeometry(fundura, a, comprimento).translate(lado * (largura / 2 - fundura / 2), y, z)

  // A textura segue os metros da parede, e não o tamanho de cada ripa.
  const texturizar = (g: THREE.BufferGeometry) => {
    const [pos, uv] = [g.getAttribute('position'), g.getAttribute('uv')]
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getZ(i) / LADO_DO_CANELADO, pos.getY(i) / LADO_DO_CANELADO)
    return g
  }

  const paineis: THREE.BufferGeometry[] = []
  const lampadas: THREE.BufferGeometry[] = []
  const clarao: THREE.BufferGeometry[] = []
  for (let i = 0; i < quantos; i++) {
    const z = inicio + passo * (i + 0.5)
    const base = pisoEm(sala, z + passo / 2) + 0.45
    for (let r = 0; r < ripas; r++) {
      paineis.push(texturizar(encostada(0.06, topo - base, ripa - 0.035, (topo + base) / 2, z + (r - (ripas - 1) / 2) * ripa)))
    }
    if (i === quantos - 1) continue
    const zVao = z + passo / 2
    const y = pisoEm(sala, zVao) + 1.95
    lampadas.push(encostada(0.05, 0.42, 0.035, y, zVao))
    clarao.push(
      new THREE.PlaneGeometry(passo * 1.1, 2.6).rotateY((-lado * Math.PI) / 2).translate(lado * (largura / 2 - 0.08), y, zVao),
    )
  }
  return { paineis: mergeGeometries(paineis)!, lampadas: mergeGeometries(lampadas)!, clarao: mergeGeometries(clarao)! }
}

/** Cortinas franzidas dos dois lados da tela, do teto ao piso. */
export function criarCortinas(sala: Sala) {
  const { largura, altura, frente } = medidas(sala)
  const inicio = sala.tela.largura / 2 + 0.3
  const pano = largura / 2 - inicio
  const pregas = Math.round(pano / 0.24)
  return mergeGeometries(
    [-1, 1].map((lado) => {
      const g = new THREE.PlaneGeometry(pano, altura, pregas * 8, 1)
      const pos = g.getAttribute('position')
      const uv = g.getAttribute('uv')
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, pos.getX(i) / LADO_DO_VELUDO, pos.getY(i) / LADO_DO_VELUDO)
        pos.setZ(i, 0.09 * Math.sin((pos.getX(i) / pano) * pregas * 2 * Math.PI))
      }
      g.computeVertexNormals()
      return g.translate(lado * (inicio + pano / 2), altura / 2, frente + 0.16)
    }),
  )!
}
