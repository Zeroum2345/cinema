import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { DEGRAU, PASSO_FILEIRA, type Sala } from '../domain/salas.ts'
import { FRENTE_DO_DEGRAU, medidas } from './paredes.ts'

// Metros de carpete por repetição da textura.
const LADO_DO_CARPETE = 1.7
const MEIO_DEGRAU = 0.45

/** Faixas livres entre os blocos de poltronas e junto às paredes, em x. */
export function corredores(sala: Sala) {
  const meia = medidas(sala).largura / 2 - 0.06
  const xs = sala.poltronas.filter((p) => p.fileira === 'A').map((p) => p.posicao[0])
  const folga = xs[1] - xs[0]
  const bordas = [-meia, ...xs.flatMap((x) => [x - folga / 2, x + folga / 2]), meia]
  const faixas: [de: number, ate: number][] = []
  for (let i = 0; i < bordas.length; i += 2) if (bordas[i + 1] - bordas[i] > 0.5) faixas.push([bordas[i], bordas[i + 1]])
  return faixas
}

/** Piso da sala: um degrau por fileira e, nos corredores, um meio degrau com luz na quina e o clarão dela no carpete. */
export function criarDegraus(sala: Sala) {
  const { largura, frente, fundo } = medidas(sala)
  const carpete: THREE.BufferGeometry[] = [
    new THREE.PlaneGeometry(largura, fundo - frente).rotateX(-Math.PI / 2).translate(0, 0, (frente + fundo) / 2),
  ]
  const luzes: THREE.BufferGeometry[] = []
  const clarao: THREE.BufferGeometry[] = []
  const bloco = (de: number, ate: number, base: number, topo: number, z: number, fim: number) =>
    new THREE.BoxGeometry(ate - de, topo - base, fim - z).translate((de + ate) / 2, (base + topo) / 2, (z + fim) / 2)

  const faixas = corredores(sala)
  for (let f = 1; f < sala.fileiras; f++) {
    const z = f * PASSO_FILEIRA - FRENTE_DO_DEGRAU
    const topo = f * DEGRAU
    carpete.push(bloco(-largura / 2, largura / 2, 0, topo, z, f === sala.fileiras - 1 ? fundo : z + PASSO_FILEIRA))
    for (const [de, ate] of faixas) {
      const meio = topo - DEGRAU / 2
      carpete.push(bloco(de, ate, topo - DEGRAU, meio, z - MEIO_DEGRAU, z))
      for (const [quina, frenteDaQuina] of [[topo, z], [meio, z - MEIO_DEGRAU]]) {
        // Dobra a quina, para aparecer tanto de frente quanto de trás.
        luzes.push(bloco(de + 0.08, ate - 0.08, quina - 0.025, quina + 0.006, frenteDaQuina - 0.008, frenteDaQuina + 0.03))
        // No degrau de cima, só metade da mancha: a outra metade ficaria no ar.
        const acima = new THREE.PlaneGeometry(ate - de, 0.4).rotateX(-Math.PI / 2).translate((de + ate) / 2, quina + 0.008, frenteDaQuina + 0.2)
        const uv = acima.getAttribute('uv')
        for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / 2)
        clarao.push(
          acima,
          new THREE.PlaneGeometry(ate - de, 0.8).rotateX(-Math.PI / 2).translate((de + ate) / 2, quina - DEGRAU / 2 + 0.006, frenteDaQuina),
        )
      }
    }
  }

  // A textura segue os metros do piso, e não o tamanho de cada degrau.
  const tapete = mergeGeometries(carpete)!
  const [pos, normal, uv] = [tapete.getAttribute('position'), tapete.getAttribute('normal'), tapete.getAttribute('uv')]
  for (let i = 0; i < pos.count; i++) {
    const deLado = Math.abs(normal.getX(i)) > 0.5
    const deitado = Math.abs(normal.getY(i)) > 0.5
    uv.setXY(i, (deLado ? pos.getZ(i) : pos.getX(i)) / LADO_DO_CARPETE, (deitado ? pos.getZ(i) : pos.getY(i)) / LADO_DO_CARPETE)
  }
  return { carpete: tapete, luzes: mergeGeometries(luzes)!, clarao: mergeGeometries(clarao)! }
}
