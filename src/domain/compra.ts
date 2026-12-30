import type { Poltrona, Sala } from './salas.ts'
import { acharSessao, aVenda, type Sessao } from './sessoes.ts'

export type Item = { poltrona: string; meia: boolean }
export type Pagamento = 'pix' | 'cartao'
export type Pedido = { codigo: string; sessaoId: string; itens: Item[]; pagamento: Pagamento; total: number }

export const LIMITE = 8
const CHAVE = 'lume.pedidos'

// ---------- Preço, sempre em centavos ----------

export const INTEIRA = { comum: 4000, premium: 5500 }

export function preco(poltrona: Poltrona, meia = false): number {
  const inteira = poltrona.tipo === 'premium' ? INTEIRA.premium : INTEIRA.comum
  return meia ? inteira / 2 : inteira
}

export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const acharPoltrona = (sala: Sala, id: string) => sala.poltronas.find((p) => p.id === id)

// ---------- Pedidos salvos no navegador ----------

function ehPedido(x: unknown): x is Pedido {
  const p = x as Pedido | null
  const sessao = typeof p?.sessaoId === 'string' ? acharSessao(p.sessaoId) : undefined
  return (
    !!sessao &&
    typeof p!.codigo === 'string' &&
    typeof p!.total === 'number' &&
    (p!.pagamento === 'pix' || p!.pagamento === 'cartao') &&
    Array.isArray(p!.itens) &&
    p!.itens.length > 0 &&
    p!.itens.every((i) => typeof i?.poltrona === 'string' && !!acharPoltrona(sessao.sala, i.poltrona))
  )
}

/** Tudo o que está salvo, inclusive pedidos de filmes que saíram de cartaz. Lança erro se o navegador bloquear. */
function lerSalvos(): unknown[] {
  const texto = localStorage.getItem(CHAVE) ?? '[]'
  try {
    const dados: unknown = JSON.parse(texto)
    return Array.isArray(dados) ? dados : []
  } catch {
    return []
  }
}

export function lerPedidos(): Pedido[] {
  try {
    return lerSalvos().filter(ehPedido)
  } catch {
    return []
  }
}

// ---------- Ocupação ----------

/** Número fixo entre 0 e 1 para cada texto (FNV-1a com mistura final). */
function sorteioFixo(texto: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39)
  return ((h ^ (h >>> 15)) >>> 0) / 2 ** 32
}

/** Ocupação fictícia, igual em toda visita, somada às compras feitas neste navegador. */
export function poltronasOcupadas(sessao: Sessao): Set<string> {
  const lotacao = 0.15 + sorteioFixo(sessao.id) * 0.45
  const ocupadas = new Set<string>()
  for (const p of sessao.sala.poltronas) {
    const chance = p.tipo === 'cadeirante' ? 0.2 : lotacao
    if (!p.par && sorteioFixo(`${sessao.id}/${p.id}`) < chance) ocupadas.add(p.id)
  }
  for (const pedido of lerPedidos())
    if (pedido.sessaoId === sessao.id) for (const item of pedido.itens) ocupadas.add(item.poltrona)
  // O acompanhante só é vendido junto com o espaço: se um está ocupado, o outro não pode mais ser comprado.
  for (const p of sessao.sala.poltronas) if (p.par && ocupadas.has(p.par)) ocupadas.add(p.id)
  return ocupadas
}

// ---------- Seleção ----------

export function alternar(
  selecao: string[],
  poltrona: Poltrona,
  ocupadas: Set<string>,
): { selecao: string[]; aviso?: string } {
  if (selecao.includes(poltrona.id)) {
    const acompanhante = poltrona.tipo === 'cadeirante' ? vizinhaDe(poltrona) : undefined
    return { selecao: selecao.filter((id) => id !== poltrona.id && id !== acompanhante) }
  }
  if (ocupadas.has(poltrona.id)) return { selecao, aviso: `A poltrona ${poltrona.id} já está ocupada.` }
  if (poltrona.par && !selecao.includes(poltrona.par))
    return {
      selecao,
      aviso: `A ${poltrona.id} é do acompanhante. Escolha antes o espaço para cadeira de rodas ${poltrona.par}.`,
    }
  if (selecao.length >= LIMITE) return { selecao, aviso: `Cada compra tem no máximo ${LIMITE} poltronas.` }
  return { selecao: [...selecao, poltrona.id] }
}

const vizinhaDe = (cadeirante: Poltrona) =>
  `${cadeirante.fileira}${cadeirante.numero === 1 ? 2 : cadeirante.numero - 1}`

/** A seleção chega pela URL, que qualquer um pode editar: só passa o que as regras permitem. */
export function validarSelecao(ids: string[], sala: Sala, ocupadas: Set<string>): string[] {
  const poltronas = [...new Set(ids)].map((id) => acharPoltrona(sala, id)).filter((p) => p !== undefined)
  // Acompanhantes por último, para o espaço ao qual pertencem já estar na seleção.
  poltronas.sort((a, b) => Number(!!a.par) - Number(!!b.par))
  let aceitas: string[] = []
  for (const p of poltronas) aceitas = alternar(aceitas, p, ocupadas).selecao
  return aceitas
}

// ---------- Compra simulada ----------

export function comprar(
  sessao: Sessao,
  itens: Item[],
  pagamento: Pagamento,
  agora: Date,
): { pedido: Pedido } | { erro: string } {
  if (!aVenda(sessao, agora)) return { erro: 'Esta sessão já começou. Escolha outro horário.' }

  const ids = itens.map((i) => i.poltrona)
  if (!ids.length || validarSelecao(ids, sessao.sala, poltronasOcupadas(sessao)).length !== ids.length)
    return { erro: 'Uma das poltronas não está mais disponível. Volte e escolha outra.' }

  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const codigo = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => letras[n % letras.length]).join('')
  const total = itens.reduce((soma, i) => soma + preco(acharPoltrona(sessao.sala, i.poltrona)!, i.meia), 0)
  const pedido: Pedido = { codigo, sessaoId: sessao.id, itens, pagamento, total }

  try {
    localStorage.setItem(CHAVE, JSON.stringify([...lerSalvos(), pedido]))
  } catch {
    return { erro: 'O navegador não permitiu salvar o ingresso. Libere o armazenamento deste site e tente de novo.' }
  }
  return { pedido }
}
