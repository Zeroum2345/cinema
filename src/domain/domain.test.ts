import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { alternar, acharPoltrona, comprar, lerPedidos, poltronasOcupadas, preco, validarSelecao } from './compra.ts'
import { existsSync } from 'node:fs'
import { FILMES, posterDoFilme } from './filmes.ts'
import { SALAS } from './salas.ts'
import { acharSessao, aVenda, proximosDias, sessoesDoDia } from './sessoes.ts'

const AGORA = new Date(2026, 11, 30, 9, 0)
const dados = new Map<string, string>()
const armazenamento = {
  getItem: (k: string) => dados.get(k) ?? null,
  setItem: (k: string, v: string) => void dados.set(k, v),
}

beforeEach(() => {
  dados.clear()
  Object.defineProperty(globalThis, 'localStorage', { value: armazenamento, configurable: true })
})

const sessao = sessoesDoDia(FILMES[0], AGORA)[0]
const livres = () => {
  const ocupadas = poltronasOcupadas(sessao)
  return sessao.sala.poltronas.filter((p) => !ocupadas.has(p.id) && (p.tipo === 'comum' || p.tipo === 'premium'))
}
const [media, grande, pequena] = SALAS

test('salas têm 48, 96 e 160 poltronas sem repetição', () => {
  assert.deepEqual([pequena, media, grande].map((s) => s.poltronas.length), [48, 96, 160])
  for (const s of SALAS) assert.equal(new Set(s.poltronas.map((p) => p.id)).size, s.poltronas.length)
})

test('cada acompanhante é vizinho do seu espaço', () => {
  for (const s of SALAS)
    for (const p of s.poltronas.filter((p) => p.tipo === 'acompanhante')) {
      const par = acharPoltrona(s, p.par!)!
      assert.equal(par.tipo, 'cadeirante')
      assert.equal(Math.abs(par.numero - p.numero), 1)
    }
})

test('3 a 5 sessões por filme ao dia, sem sobreposição na mesma sala', () => {
  const porSala = new Map<number, { inicio: number; fim: number }[]>()
  for (const dia of proximosDias(AGORA))
    for (const filme of FILMES) {
      const sessoes = sessoesDoDia(filme, dia)
      assert.ok(sessoes.length >= 3 && sessoes.length <= 5, `${filme.id}: ${sessoes.length}`)
      for (const s of sessoes) {
        const inicio = s.inicio.getTime()
        const lista = porSala.get(s.sala.id) ?? []
        lista.push({ inicio, fim: inicio + filme.minutos * 60_000 })
        porSala.set(s.sala.id, lista)
      }
    }
  for (const lista of porSala.values()) {
    lista.sort((a, b) => a.inicio - b.inicio)
    lista.forEach((s, i) => i && assert.ok(lista[i - 1].fim < s.inicio))
  }
})

test('sessão é encontrada pelo id, e ids inválidos não', () => {
  assert.deepEqual(acharSessao(sessao.id), sessao)
  for (const id of ['', 'x', 'nada_2026-12-30_1300', 'duna-parte-2_2026-99-99_1300', 'duna-parte-2_2026-12-30_0301'])
    assert.equal(acharSessao(id), undefined, id)
})

test('só vende sessões futuras dentro dos 7 dias', () => {
  assert.ok(aVenda(sessao, AGORA))
  assert.ok(!aVenda(sessao, sessao.inicio))
  assert.ok(!aVenda(sessoesDoDia(FILMES[0], new Date(2027, 0, 6))[0], AGORA))
  assert.equal(proximosDias(AGORA)[6].getDate(), 5)
})

test('ocupação é fixa, e o acompanhante acompanha o seu espaço', () => {
  assert.deepEqual(poltronasOcupadas(sessao), poltronasOcupadas(sessao))
  for (const filme of FILMES)
    for (const dia of proximosDias(AGORA))
      for (const s of sessoesDoDia(filme, dia)) {
        const ocupadas = poltronasOcupadas(s)
        assert.ok(ocupadas.size > 0 && ocupadas.size < s.sala.poltronas.length * 0.8)
        for (const p of s.sala.poltronas) if (p.par) assert.equal(ocupadas.has(p.id), ocupadas.has(p.par))
      }
})

test('seleção respeita o limite de 8 e as ocupadas', () => {
  const nenhuma = new Set<string>()
  const oito = grande.poltronas.filter((p) => p.fileira === 'C').slice(0, 8)
  let selecao: string[] = []
  for (const p of oito) selecao = alternar(selecao, p, nenhuma).selecao
  assert.equal(selecao.length, 8)
  const nona = alternar(selecao, acharPoltrona(grande, 'D1')!, nenhuma)
  assert.equal(nona.selecao.length, 8)
  assert.ok(nona.aviso)
  assert.ok(alternar([], acharPoltrona(grande, 'D1')!, new Set(['D1'])).aviso)
})

test('acompanhante depende do espaço, nos dois lados da sala', () => {
  const nenhuma = new Set<string>()
  for (const [espaco, acompanhante] of [['A1', 'A2'], ['A16', 'A15']]) {
    const e = acharPoltrona(grande, espaco)!
    const a = acharPoltrona(grande, acompanhante)!
    assert.ok(alternar([], a, nenhuma).aviso)
    const sozinho = alternar([], e, nenhuma).selecao
    assert.deepEqual(sozinho, [espaco])
    const juntos = alternar(sozinho, a, nenhuma).selecao
    assert.deepEqual(juntos, [espaco, acompanhante])
    assert.deepEqual(alternar(juntos, e, nenhuma).selecao, [])
  }
})

test('seleção vinda da URL descarta o que é inválido', () => {
  assert.deepEqual(
    validarSelecao(['C1', 'C1', 'Z9', '', 'A2', 'D4', 'A15', 'A16'], grande, new Set(['D4'])),
    ['C1', 'A16', 'A15'],
  )
})

test('preços de inteira, meia e premium', () => {
  const comum = acharPoltrona(grande, 'C1')!
  const premium = acharPoltrona(grande, 'J1')!
  assert.deepEqual([preco(comum), preco(comum, true), preco(premium), preco(premium, true)], [4000, 2000, 5500, 2750])
})

test('compra salva o pedido e ocupa as poltronas', () => {
  const [a, b] = livres()
  const itens = [{ poltrona: a.id, meia: false }, { poltrona: b.id, meia: true }]
  const r = comprar(sessao, itens, 'pix', AGORA)
  assert.ok('pedido' in r)
  assert.equal(r.pedido.total, preco(a) + preco(b, true))
  assert.deepEqual(lerPedidos(), [r.pedido])
  assert.ok(poltronasOcupadas(sessao).has(a.id))
  assert.ok('erro' in comprar(sessao, itens, 'pix', AGORA))
})

test('compra nova preserva pedidos de filmes que saíram de cartaz', () => {
  const antigo = { codigo: 'ANTIGO', sessaoId: 'parasita_2026-12-30_1300', itens: [{ poltrona: 'C1', meia: false }], pagamento: 'pix', total: 4000 }
  dados.set('lume.pedidos', JSON.stringify([antigo]))
  const r = comprar(sessao, [{ poltrona: livres()[0].id, meia: false }], 'pix', AGORA)
  assert.ok('pedido' in r)
  assert.deepEqual(lerPedidos(), [r.pedido])
  assert.deepEqual(JSON.parse(dados.get('lume.pedidos')!), [antigo, r.pedido])
})

test('sala e horário não dependem da ordem dos filmes em cartaz', () => {
  const ultimo = FILMES.at(-1)!
  const antes = sessoesDoDia(ultimo, AGORA)
  const removido = FILMES.shift()!
  try {
    assert.deepEqual(sessoesDoDia(ultimo, AGORA), antes)
  } finally {
    FILMES.unshift(removido)
  }
  assert.equal(new Set(FILMES.map((f) => f.numero % SALAS.length)).size, FILMES.length)
})

test('compra vazia, repetida ou de sessão iniciada falha', () => {
  const [a] = livres()
  const item = { poltrona: a.id, meia: false }
  assert.ok('erro' in comprar(sessao, [], 'pix', AGORA))
  assert.ok('erro' in comprar(sessao, [item, item], 'pix', AGORA))
  assert.ok('erro' in comprar(sessao, [item], 'pix', sessao.inicio))
})

test('armazenamento corrompido ou bloqueado não derruba o site', () => {
  for (const lixo of ['{', '{}', '[null, 1, {"codigo":"X"}]', '[{"codigo":"X","sessaoId":"y","itens":[],"total":1}]']) {
    dados.set('lume.pedidos', lixo)
    assert.deepEqual(lerPedidos(), [])
  }
  const valido = { codigo: 'X', sessaoId: sessao.id, itens: [{ poltrona: 'C1', meia: false }], pagamento: 'pix', total: 1 }
  for (const defeito of [{ itens: [] }, { pagamento: undefined }, { sessaoId: 'duna-parte-2_1960-01-01_1300' }]) {
    dados.set('lume.pedidos', JSON.stringify([{ ...valido, ...defeito }]))
    assert.deepEqual(lerPedidos(), [])
  }
  Object.defineProperty(globalThis, 'localStorage', {
    get() {
      throw new Error('bloqueado')
    },
    configurable: true,
  })
  assert.deepEqual(lerPedidos(), [])
  assert.ok('erro' in comprar(sessao, [{ poltrona: livres()[0].id, meia: false }], 'pix', AGORA))
})

test('todo filme em cartaz tem pôster', () => {
  for (const filme of FILMES) assert.ok(existsSync(`public/${posterDoFilme(filme)}`), filme.id)
})
