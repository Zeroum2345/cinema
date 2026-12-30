import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SALAS } from '../domain/salas.ts'
import { corredores, criarDegraus } from './degraus.ts'

test('os corredores iluminados ficam livres de poltronas, dentro da sala', () => {
  for (const sala of SALAS) {
    const faixas = corredores(sala)
    assert.equal(faixas.length, sala.fileiras === 6 ? 3 : 4, sala.nome)
    for (const [de, ate] of faixas) {
      assert.ok(ate - de > 0.85, sala.nome)
      for (const { posicao: [x] } of sala.poltronas) assert.ok(x + 0.3 < de || x - 0.3 > ate, sala.nome)
    }
    const luz = criarDegraus(sala).luzes.getAttribute('position')
    for (let i = 0; i < luz.count; i++) {
      assert.ok(faixas.some(([de, ate]) => luz.getX(i) > de && luz.getX(i) < ate), sala.nome)
    }
  }
})
