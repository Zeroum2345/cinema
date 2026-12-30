import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { duracao, FILMES } from '../domain/filmes.ts'
import { Logo } from '../Logo.tsx'
import { Poster } from '../Poster.tsx'
import { filmeAnterior, irParaOsFilmes } from '../rota.ts'

export function Catalogo() {
  const [ativo, setAtivo] = useState(() => FILMES.find((filme) => filme.id === filmeAnterior))
  const lista = useRef<HTMLUListElement>(null)

  /** No carrossel (toque ou tela estreita), o filme ativo é o que está no centro. */
  function ativarCentral() {
    const ul = lista.current!
    if (ul.scrollWidth <= ul.clientWidth + 1) return
    const centro = ul.scrollLeft + ul.clientWidth / 2
    const distancia = (el: Element) => Math.abs((el as HTMLElement).offsetLeft + el.clientWidth / 2 - centro)
    const itens = [...ul.children]
    const indice = itens.reduce((melhor, el, i) => (distancia(el) < distancia(itens[melhor]) ? i : melhor), 0)
    setAtivo(FILMES[indice])
  }
  useEffect(() => {
    const ul = lista.current!
    const li = ativo && (ul.children[FILMES.indexOf(ativo)] as HTMLElement)
    if (li) ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2, behavior: 'instant' })
    ativarCentral()
  }, [])

  const palavra = ativo?.curto ?? 'Em cartaz'
  return (
    <main>
      <section className="abertura">
        <Logo />
        <h1 tabIndex={-1}>
          <span>ABSOLUTE</span> <strong>CINEMA</strong>
        </h1>
        <img
          src="abertura.png"
          width={864}
          height={664}
          alt="Homem de paletó sentado em uma poltrona vermelha, com as duas mãos erguidas"
        />
        <button className="botao" onClick={irParaOsFilmes}>
          Ver filmes em cartaz
        </button>
      </section>
      <section
        id="em-cartaz"
        className="catalogo"
        tabIndex={-1}
        aria-label="Filmes em cartaz"
        style={ativo && ({ '--cor': ativo.cor } as CSSProperties)}
      >
      <p className="palavra" aria-hidden="true" style={{ '--letras': palavra.length } as CSSProperties}>
        {palavra}
      </p>
      <ul className="posteres" ref={lista} onScroll={ativarCentral}>
        {FILMES.map((filme, i) => (
          <li key={filme.id} className={filme === ativo ? 'ativo' : undefined} style={{ '--i': i } as CSSProperties}>
            <a
              href={`#/filme/${filme.id}`}
              aria-label={filme.titulo}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setAtivo(filme)}
              onFocus={() => setAtivo(filme)}
            >
              <Poster filme={filme} />
            </a>
          </li>
        ))}
      </ul>
      <p className="legenda">
        {ativo ? (
          <>
            <strong>{ativo.titulo}</strong>
            <span>
              {ativo.generos.join(', ')}, {duracao(ativo.minutos)}
            </span>
          </>
        ) : (
          <>
            <strong>{FILMES.length} filmes em cartaz</strong>
            <span>Abra um deles para ver o trailer e as sessões.</span>
          </>
        )}
      </p>
      </section>
    </main>
  )
}
