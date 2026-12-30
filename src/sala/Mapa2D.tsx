import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Poltrona, Sala } from '../domain/salas.ts'
import { Icone } from '../Icone.tsx'

type Props = {
  sala: Sala
  ocupadas: Set<string>
  selecao: string[]
  descrever: (p: Poltrona) => string
  onEscolher: (p: Poltrona) => void
  onApontar: (p: Poltrona | null) => void
}

export function Mapa2D({ sala, ocupadas, selecao, descrever, onEscolher, onApontar }: Props) {
  // Uma parada de Tab para a sala inteira; as setas andam entre as poltronas.
  const [foco, setFoco] = useState(() => selecao[0] ?? (sala.poltronas.find((p) => !ocupadas.has(p.id)) ?? sala.poltronas[0]).id)
  // Em tela estreita o mapa rola para os lados; começa pelo centro da sala.
  const mapa = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const m = mapa.current!
    m.scrollLeft = (m.scrollWidth - m.clientWidth) / 2
  }, [])

  const fileiras = [...new Set(sala.poltronas.map((p) => p.fileira))]

  function andar(e: KeyboardEvent, p: Poltrona) {
    const passo = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]
    if (!passo) return
    e.preventDefault()
    const id = `${String.fromCharCode(p.fileira.charCodeAt(0) + passo[0])}${p.numero + passo[1]}`
    const alvo = e.currentTarget.closest('.mapa')!.querySelector<HTMLElement>(`[data-id="${id}"]`)
    if (!alvo) return
    setFoco(id)
    alvo.focus()
  }

  return (
    <div ref={mapa} className="mapa" role="group" aria-label="Mapa da sala. Escolha até 8 poltronas. Use as setas para andar entre elas.">
      <div className="mapa-conteudo">
        <p className="mapa-tela">Tela</p>
        {fileiras.map((letra) => (
          <div className="fileira" key={letra}>
            <span aria-hidden="true">{letra}</span>
            {sala.poltronas.filter((p) => p.fileira === letra).map((p, i, poltronas) => {
              const ocupada = ocupadas.has(p.id)
              const escolhida = selecao.includes(p.id)
              const depoisDoCorredor = i > 0 && p.posicao[0] - poltronas[i - 1].posicao[0] > 1
              return (
                <button
                  key={p.id}
                  data-id={p.id}
                  className={`t-${ocupada ? 'ocupada' : escolhida ? 'escolhida' : p.tipo}${depoisDoCorredor ? ' corredor' : ''}`}
                  aria-label={`${descrever(p)}${ocupada ? ', ocupada' : ''}`}
                  aria-pressed={escolhida}
                  aria-disabled={ocupada}
                  tabIndex={p.id === foco ? 0 : -1}
                  onFocus={() => {
                    setFoco(p.id)
                    onApontar(p)
                  }}
                  onBlur={() => onApontar(null)}
                  onPointerEnter={() => onApontar(p)}
                  onPointerLeave={() => onApontar(null)}
                  onKeyDown={(e) => andar(e, p)}
                  onClick={() => onEscolher(p)}
                >
                  {ocupada ? <Icone nome="fechar" /> : p.tipo === 'cadeirante' ? <Icone nome="cadeira" /> : p.numero}
                </button>
              )
            })}
            <span aria-hidden="true">{letra}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
