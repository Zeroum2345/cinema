import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export type Rota = { partes: string[]; poltronas: string[] }

function lerRota(): Rota {
  const [caminho, busca = ''] = location.hash.replace(/^#\/?/, '').split('?')
  return {
    partes: caminho.split('/').filter(Boolean),
    poltronas: (new URLSearchParams(busca).get('p') ?? '').split(',').filter(Boolean),
  }
}

export const enderecoSessao = (id: string, etapa: 'poltronas' | 'resumo', selecao: string[]) =>
  `#/sessao/${id}/${etapa}${selecao.length ? `?p=${selecao.join(',')}` : ''}`

export const movimentoReduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const irParaOsFilmes = () =>
  document.getElementById('em-cartaz')?.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth' })

/** Filme de onde a pessoa acabou de sair: o catálogo volta com ele em destaque. */
export let filmeAnterior: string | undefined

const PERCURSO = { duration: 900, easing: 'cubic-bezier(0.7, 0, 0.15, 1)' }

/** Anima posição e tamanho reais, e não escala: o corte do pôster se abre sem deformar a imagem. */
function mover(poster: HTMLElement, de: DOMRect, para: DOMRect) {
  const quadro = ({ left, top, width, height }: DOMRect) => ({
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
  })
  return poster.animate([quadro(de), quadro(para)], PERCURSO)
}

function expandir(poster: HTMLElement, tira: DOMRect) {
  mover(poster, tira, poster.getBoundingClientRect())
  const cartaz = poster.parentElement!
  const surgir = { duration: 500, delay: 550, easing: 'ease-out', fill: 'backwards' } as const
  cartaz.animate({ opacity: [0, 1] }, { ...surgir, pseudoElement: '::before' })
  for (const item of cartaz.children)
    if (item !== poster) item.animate({ opacity: [0, 1], translate: ['0 1rem', '0 0'] }, surgir)
}

function recolher(tira: HTMLElement, tela: DOMRect) {
  // Uma cópia faz o percurso, porque o link da tira recorta tudo o que sai dele.
  const copia = tira.cloneNode() as HTMLElement
  copia.classList.add('em-percurso')
  document.body.append(copia)
  mover(copia, tela, tira.getBoundingClientRect()).onfinish = () => copia.remove()
}

export function useRota(): Rota {
  const [rota, setRota] = useState(lerRota)
  useEffect(() => {
    // Ao voltar, o navegador rolaria a página antes de medirmos de onde o pôster parte.
    history.scrollRestoration = 'manual'
    let anterior = lerRota()
    const trocar = () => {
      const nova = lerRota()
      const [area, id] = anterior.partes
      filmeAnterior = area === 'filme' ? id : undefined
      anterior = nova
      const tiraDe = (filme?: string) => document.querySelector<HTMLElement>(`.posteres a[href="#/filme/${CSS.escape(filme ?? '')}"] .poster`)
      const posterAberto = () => document.querySelector<HTMLElement>('.cartaz > .poster')
      const origem = (tiraDe(nova.partes[1]) ?? posterAberto())?.getBoundingClientRect()
      const aplicar = () => {
        document.querySelector('.em-percurso')?.remove()
        flushSync(() => setRota(nova))
        // Quem volta de outra página cai direto nos filmes; a abertura é só para quem chega ao site.
        const filmes = document.getElementById('em-cartaz')
        if (filmes) filmes.scrollIntoView()
        else window.scrollTo(0, 0)
        ;(filmes ?? document.querySelector('h1'))?.focus({ preventScroll: true })
        if (!origem || movimentoReduzido()) return
        const tira = tiraDe(filmeAnterior)
        const aberto = posterAberto()
        if (tira) recolher(tira, origem)
        else if (aberto && !filmeAnterior) expandir(aberto, origem)
      }
      // O resto da página só esmaece; sem suporte, a troca é imediata.
      if (!document.startViewTransition || movimentoReduzido()) return aplicar()
      document.startViewTransition(aplicar).ready.catch(() => {})
    }
    addEventListener('hashchange', trocar)
    return () => removeEventListener('hashchange', trocar)
  }, [])
  return rota
}
