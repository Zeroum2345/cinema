import { lazy, Suspense, useRef, useState } from 'react'
import { acharPoltrona, alternar, INTEIRA, poltronasOcupadas, preco, reais, validarSelecao } from '../domain/compra.ts'
import type { Poltrona } from '../domain/salas.ts'
import type { Sessao } from '../domain/sessoes.ts'
import { ErroViraReserva } from '../ErroViraReserva.tsx'
import { diaPorExtenso, hora } from '../formato.ts'
import { Icone } from '../Icone.tsx'
import { enderecoSessao } from '../rota.ts'
import { Mapa2D } from '../sala/Mapa2D.tsx'

const Sala3D = lazy(() => import('../sala/Sala3D.tsx'))

const TIPOS = {
  comum: 'comum',
  premium: 'premium',
  cadeirante: 'espaço para cadeira de rodas',
  acompanhante: 'acompanhante',
}
const descrever = (p: Poltrona) => `${p.id}, ${TIPOS[p.tipo]}, ${reais(preco(p))}`

const temWebGL = () => !!document.createElement('canvas').getContext('webgl2')

export function Poltronas({ sessao, daUrl }: { sessao: Sessao; daUrl: string[] }) {
  const { sala, filme } = sessao
  const [ocupadas] = useState(() => poltronasOcupadas(sessao))
  const [selecao, setSelecao] = useState(() => validarSelecao(daUrl, sala, ocupadas))
  const [temGL] = useState(temWebGL)
  const [falhou3D, setFalhou3D] = useState(false)
  const suporta3D = temGL && !falhou3D
  // Em tela estreita as poltronas 3D ficam pequenas para o dedo: começa no mapa, e o olho leva à visão em 3D.
  const [em3D, setEm3D] = useState(() => suporta3D && !matchMedia('(max-width: 760px)').matches)
  const [visao, setVisao] = useState<string | null>(null)
  const [aviso, setAviso] = useState('')
  const [apontada, setApontada] = useState<Poltrona | null>(null)

  function escolher(poltrona: Poltrona) {
    const r = alternar(selecao, poltrona, ocupadas)
    setAviso(r.aviso ?? '')
    if (r.selecao === selecao) return
    setSelecao(r.selecao)
    if (r.selecao.includes(poltrona.id)) setVisao(poltrona.id)
    else if (visao && !r.selecao.includes(visao)) setVisao(null)
    // Mantém a escolha ao voltar ou recarregar, sem criar uma entrada no histórico a cada clique.
    history.replaceState(null, '', enderecoSessao(sessao.id, 'poltronas', r.selecao))
  }

  function apontar(poltrona: Poltrona | null) {
    if (poltrona && poltrona.id !== apontada?.id) setAviso('')
    setApontada(poltrona)
  }

  const lista = useRef<HTMLUListElement>(null)
  function remover(poltrona: Poltrona, indice: number) {
    escolher(poltrona)
    // O botão clicado deixa de existir; o foco segue para o vizinho.
    requestAnimationFrame(() => {
      const botoes = lista.current!.querySelectorAll<HTMLElement>('[data-remover]')
      ;(botoes[Math.min(indice, botoes.length - 1)] ?? lista.current!).focus()
    })
  }

  const mapa = (
    <Mapa2D
      sala={sala}
      ocupadas={ocupadas}
      selecao={selecao}
      descrever={descrever}
      onEscolher={escolher}
      onApontar={apontar}
    />
  )
  const escolhidas = selecao.map((id) => acharPoltrona(sala, id)!)
  const dica = apontada
    ? `${descrever(apontada)}${ocupadas.has(apontada.id) ? ', ocupada' : ''}`
    : escolhidas.length
      ? ''
      : em3D
        ? 'Toque em uma poltrona para ver a tela a partir dela. Arraste para girar a sala.'
        : 'Escolha até 8 poltronas.'

  return (
    <main className="poltronas">
      <header>
        <a className="voltar" href={`#/filme/${filme.id}`} aria-label={`Voltar para ${filme.titulo}`}>
          <Icone nome="voltar" />
        </a>
        <div>
          <h1 tabIndex={-1}>
            <span className="so-leitor">Escolha as poltronas: </span>
            {filme.titulo}
          </h1>
          <p>
            {diaPorExtenso(sessao.inicio)}, {hora(sessao.inicio)}, {sala.nome}
          </p>
        </div>
        {suporta3D && (
          <div className="alternador" role="group" aria-label="Modo de visualização">
            <button aria-pressed={em3D} onClick={() => setEm3D(true)}>
              Sala 3D
            </button>
            <button aria-pressed={!em3D} onClick={() => setEm3D(false)}>
              Mapa
            </button>
          </div>
        )}
        {falhou3D && (
          <p className="falhou-3d" role="alert">
            A sala 3D não carregou. Recarregue a página para tentar de novo.
          </p>
        )}
      </header>

      <div className={em3D ? 'palco em-3d' : 'palco'}>
        {em3D ? (
          <ErroViraReserva
            reserva={mapa}
            aoFalhar={() => {
              setFalhou3D(true)
              setEm3D(false)
            }}
          >
            <Suspense fallback={<p className="carregando">Preparando a sala</p>}>
              <Sala3D
                sala={sala}
                filme={filme}
                ocupadas={ocupadas}
                selecao={selecao}
                visao={visao}
                apontada={apontada?.id}
                onEscolher={escolher}
                onApontar={apontar}
              />
            </Suspense>
            {visao && (
              <button className="botao secundario sair-da-visao" onClick={() => setVisao(null)}>
                Ver a sala inteira
              </button>
            )}
          </ErroViraReserva>
        ) : (
          mapa
        )}
      </div>

      <footer>
        <ul className="tipos" aria-label="Legenda">
          <li className="t-comum">Comum {reais(INTEIRA.comum)}</li>
          <li className="t-premium">Premium {reais(INTEIRA.premium)}</li>
          <li className="t-cadeirante">
            <Icone nome="cadeira" />
            Cadeira de rodas
          </li>
          <li className="t-acompanhante">Acompanhante</li>
          <li className="t-escolhida">Sua escolha</li>
          <li className="t-ocupada">
            <Icone nome="fechar" />
            Ocupada
          </li>
        </ul>
        {/* Só o aviso é anunciado: a dica repete o que o leitor de tela já lê na própria poltrona. */}
        <p className={`recado${aviso || dica ? '' : ' vazio'}${escolhidas.length ? ' sobre-o-palco' : ''}`}>
          <span role="status">{aviso}</span>
          {!aviso && <span aria-hidden="true">{dica}</span>}
        </p>
        <ul className="escolhidas" aria-label="Poltronas escolhidas" ref={lista} tabIndex={-1}>
          {escolhidas.map((p, i) => (
            <li key={p.id}>
              {suporta3D && (
                <button
                  aria-label={`Ver a tela da poltrona ${p.id}`}
                  aria-pressed={em3D && visao === p.id}
                  onClick={() => {
                    setVisao(p.id)
                    setEm3D(true)
                  }}
                >
                  <Icone nome="olho" />
                </button>
              )}
              <span>{p.id}</span>
              <button data-remover aria-label={`Remover poltrona ${p.id}`} onClick={() => remover(p, i)}>
                <Icone nome="fechar" />
              </button>
            </li>
          ))}
        </ul>
        <div className="seguir">
          <strong aria-live="polite">{reais(escolhidas.reduce((soma, p) => soma + preco(p), 0))}</strong>
          {escolhidas.length ? (
            <a className="botao" href={enderecoSessao(sessao.id, 'resumo', selecao)}>
              Continuar
            </a>
          ) : (
            <button className="botao" disabled>
              Continuar
            </button>
          )}
        </div>
      </footer>
    </main>
  )
}
