import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as THREE from 'three'
import { SALAS } from '../domain/salas.ts'
import { criarDegraus } from './degraus.ts'
import { criarCortinas, criarParede, medidas } from './paredes.ts'

test('painéis e cortinas cabem na sala, sem invadir as poltronas nem cobrir a tela', () => {
  for (const sala of SALAS) {
    const { largura, altura, frente, fundo } = medidas(sala)
    for (const g of [-1, 1].flatMap((lado) => Object.values(criarParede(sala, lado as -1 | 1)))) {
      g.computeBoundingBox()
      const { min, max } = g.boundingBox!
      assert.ok(min.z > frente && max.z < fundo + 1, sala.nome)
      assert.ok(max.x <= largura / 2 + 1e-6 && max.y < altura, sala.nome)
      const x = g.getAttribute('position')
      for (let i = 0; i < x.count; i++) assert.ok(Math.abs(x.getX(i)) > sala.largura / 2 + 0.9, sala.nome)
    }
    const pano = criarCortinas(sala).getAttribute('position')
    for (let i = 0; i < pano.count; i++) {
      assert.ok(Math.abs(pano.getX(i)) > sala.tela.largura / 2 + 0.12, sala.nome)
      assert.ok(pano.getZ(i) < sala.tela.posicao[2] + 0.1, sala.nome)
    }
  }
})

test('painéis e luminárias ficam na mesma altura em relação ao piso desenhado', () => {
  for (const sala of SALAS) {
    const carpete = new THREE.Mesh(criarDegraus(sala).carpete)
    const { paineis, lampadas } = criarParede(sala, 1)
    // Rente à parede, onde não há meio degrau.
    const x = medidas(sala).largura / 2 - 0.03
    const piso = (z: number) =>
      new THREE.Raycaster(new THREE.Vector3(x, 50, z), new THREE.Vector3(0, -1, 0)).intersectObject(carpete)[0].point.y

    const l = lampadas.getAttribute('position')
    // Cada luminária é uma caixa de 24 vértices.
    for (let i = 0; i < l.count; i += 24) {
      const ys = Array.from({ length: 24 }, (_, j) => l.getY(i + j))
      const zs = Array.from({ length: 24 }, (_, j) => l.getZ(i + j))
      const [centro, z] = [ys, zs].map((v) => (Math.min(...v) + Math.max(...v)) / 2)
      assert.ok(Math.abs(centro - piso(z) - 1.95) < 1e-4, `${sala.nome}, luminária em z=${z}`)
    }

    const p = paineis.getAttribute('position')
    let fim = -Infinity
    for (let i = 0; i < p.count; i++) fim = Math.max(fim, p.getZ(i))
    let base = Infinity
    for (let i = 0; i < p.count; i++) if (p.getZ(i) > fim - 1e-4) base = Math.min(base, p.getY(i))
    assert.ok(Math.abs(base - piso(fim) - 0.45) < 1e-4, `${sala.nome}, último painel a ${(base - piso(fim)).toFixed(2)} m do piso`)
  }
})
