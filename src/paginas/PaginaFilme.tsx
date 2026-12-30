import { useRef, useState } from 'react'
import { poltronasOcupadas } from '../domain/compra.ts'
import { duracao, type Filme } from '../domain/filmes.ts'
import { aVenda, proximosDias, sessoesDoDia } from '../domain/sessoes.ts'
import { hora } from '../formato.ts'
import { Icone } from '../Icone.tsx'
import { Poster } from '../Poster.tsx'
import { enderecoSessao, movimentoReduzido } from '../rota.ts'

export function PaginaFilme({ filme }: { filme: Filme }) {
  const trailer = useRef<HTMLDialogElement>(null)
  const sessoes = useRef<HTMLElement>(null)
  const [tocando, setTocando] = useState(false)

  return (
    <main>
      <section className="cartaz">
        <Poster filme={filme} />
        {/* A palavra com hífen (Homem-Aranha) vira um bloco: só se divide quando não cabe inteira na linha. */}
        <h1 tabIndex={-1}>{filme.titulo.split(/(\S*-\S*)/).map((parte, i) => (i % 2 ? <span key={i}>{parte}</span> : parte))}</h1>
        <p className="sinopse">{filme.sinopse}</p>
        <button
          className="play"
          aria-label={`Assistir ao trailer de ${filme.titulo}`}
          onClick={() => {
            setTocando(true)
            trailer.current!.showModal()
          }}
        >
          <Icone nome="play" />
        </button>
        <dl className="ficha">
          <div>
            <dt>Direção</dt>
            <dd>{filme.direcao}</dd>
          </div>
          <div>
            <dt>Ano</dt>
            <dd>{filme.ano}</dd>
          </div>
          <div>
            <dt>Duração</dt>
            <dd>{duracao(filme.minutos)}</dd>
          </div>
          <div>
            <dt>Gênero</dt>
            <dd>{filme.generos.join(', ')}</dd>
          </div>
        </dl>
        <button
          className="botao"
          onClick={() => sessoes.current!.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth' })}
        >
          Escolher sessão
        </button>
      </section>

      <Sessoes filme={filme} ref={sessoes} />

      <dialog ref={trailer} className="trailer" aria-label={`Trailer de ${filme.titulo}`} onClose={() => setTocando(false)}>
        <button className="fechar" aria-label="Fechar trailer" onClick={() => trailer.current!.close()}>
          <Icone nome="fechar" />
        </button>
        {tocando && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${filme.trailer}?autoplay=1&rel=0&playsinline=1`}
            title={`Trailer de ${filme.titulo}`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}
      </dialog>
    </main>
  )
}

function Sessoes({ filme, ref }: { filme: Filme; ref: React.Ref<HTMLElement> }) {
  const agora = new Date()
  const dias = proximosDias(agora)
  const [escolhido, setEscolhido] = useState(() =>
    Math.max(0, dias.findIndex((dia) => sessoesDoDia(filme, dia).some((s) => aVenda(s, agora)))),
  )

  return (
    <section className="sessoes" ref={ref}>
      {/* Em tela estreita a sinopse não cabe sobre o pôster e aparece aqui; só uma das duas é exibida. */}
      <p className="sinopse">{filme.sinopse}</p>
      <h2>Sessões</h2>
      <div>
        <div className="dias" role="group" aria-label="Data">
          {dias.map((dia, i) => (
            <button key={i} aria-pressed={i === escolhido} onClick={() => setEscolhido(i)}>
              <span>{i === 0 ? 'Hoje' : dia.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span>
              <strong>{dia.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</strong>
            </button>
          ))}
        </div>
        <ul className="horarios">
          {sessoesDoDia(filme, dias[escolhido]).map((s) => {
            const total = s.sala.poltronas.length
            return (
              <li key={s.id}>
                {aVenda(s, agora) ? (
                  <a href={enderecoSessao(s.id, 'poltronas', [])}>
                    <strong>{hora(s.inicio)}</strong>
                    <span>{s.sala.nome}</span>
                    <span>{total - poltronasOcupadas(s).size} poltronas livres</span>
                  </a>
                ) : (
                  <div className="encerrada">
                    <strong>{hora(s.inicio)}</strong>
                    <span>{s.sala.nome}</span>
                    <span>Já começou</span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
