import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Box3 } from 'three'
import { criarPoltrona } from './poltrona.ts'

for (const premium of [false, true]) for (const leve of [false, true]) test(`a poltrona ${premium ? 'premium' : 'comum'}${leve ? ' leve' : ''} cabe no lugar, não tapa a fileira de trás e continua leve`, () => {
  const partes = Object.values(criarPoltrona({ premium, leve }))
  const { min, max } = partes.reduce(
    (caixa, g) => (g.computeBoundingBox(), caixa.union(g.boundingBox!)),
    new Box3(),
  )
  assert.ok(max.x - min.x <= 0.62, `largura ${max.x - min.x}`)
  assert.ok(max.y <= 1.2, `altura ${max.y}`)
  assert.ok(min.y >= -1e-6, `abaixo do piso: ${min.y}`)

  const triangulos = partes.reduce((soma, g) => soma + g.getAttribute('position').count / 3, 0)
  assert.ok(triangulos <= (leve ? 1200 : 2500), `${triangulos} triângulos`)
  for (const g of partes) {
    for (const nome of ['position', 'normal']) assert.ok([...g.getAttribute(nome).array].every(Number.isFinite))
  }
})
