import { FILMES, type Filme } from './filmes.ts'
import { SALAS, type Sala } from './salas.ts'

export type Sessao = { id: string; filme: Filme; sala: Sala; inicio: Date }

const DIAS_A_VENDA = 7
const LIMPEZA = 25
const ULTIMA_ENTRADA = 22 * 60 + 20

const doisDigitos = (n: number) => String(n).padStart(2, '0')

export function proximosDias(agora: Date): Date[] {
  return Array.from(
    { length: DIAS_A_VENDA },
    (_, i) => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i),
  )
}

/** Cada filme ocupa uma sala por dia, em rodízio: assim nunca há duas sessões na mesma sala ao mesmo tempo. */
export function sessoesDoDia(filme: Filme, dia: Date): Sessao[] {
  const [ano, mes, data] = [dia.getFullYear(), dia.getMonth(), dia.getDate()]
  const numeroDoDia = Date.UTC(ano, mes, data) / 86_400_000
  const indice = FILMES.indexOf(filme)
  const sala = SALAS[(indice + numeroDoDia) % SALAS.length]
  const intervalo = Math.ceil((filme.minutos + LIMPEZA) / 10) * 10

  const sessoes: Sessao[] = []
  let minuto = 13 * 60 + ((indice * 3 + numeroDoDia) % 4) * 10
  for (; minuto <= ULTIMA_ENTRADA && sessoes.length < 5; minuto += intervalo) {
    const hora = Math.floor(minuto / 60)
    const min = minuto % 60
    sessoes.push({
      id: `${filme.id}_${ano}-${doisDigitos(mes + 1)}-${doisDigitos(data)}_${doisDigitos(hora)}${doisDigitos(min)}`,
      filme,
      sala,
      inicio: new Date(ano, mes, data, hora, min),
    })
  }
  return sessoes
}

export function acharSessao(id: string): Sessao | undefined {
  const partes = /^([a-z0-9-]+)_(\d{4})-(\d\d)-(\d\d)_\d{4}$/.exec(id)
  const filme = partes && FILMES.find((f) => f.id === partes[1])
  if (!filme) return undefined
  const dia = new Date(Number(partes[2]), Number(partes[3]) - 1, Number(partes[4]))
  return sessoesDoDia(filme, dia).find((s) => s.id === id)
}

export function aVenda(sessao: Sessao, agora: Date): boolean {
  const fim = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + DIAS_A_VENDA)
  return sessao.inicio > agora && sessao.inicio < fim
}
