import { useEffect, useState } from 'react'

type Tema = 'claro' | 'escuro'
const CHAVE = 'lume.tema'
const aparelhoClaro = matchMedia('(prefers-color-scheme: light)')
const doAparelho = (): Tema => (aparelhoClaro.matches ? 'claro' : 'escuro')

function escolhaSalva() {
  try {
    return localStorage.getItem(CHAVE)
  } catch {
    return null
  }
}

/** O tema inicial é definido no index.html, antes da primeira pintura. */
export function useTema(): [Tema, () => void] {
  const [tema, setTema] = useState(() => (document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro') as Tema)

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.tema = tema
    const fundo = getComputedStyle(raiz).getPropertyValue('--fundo')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo)
  }, [tema])

  useEffect(() => {
    const acompanhar = () => escolhaSalva() ?? setTema(doAparelho())
    aparelhoClaro.addEventListener('change', acompanhar)
    return () => aparelhoClaro.removeEventListener('change', acompanhar)
  }, [])

  function trocar() {
    const novo = tema === 'claro' ? 'escuro' : 'claro'
    setTema(novo)
    try {
      // Voltar ao tema do aparelho desfaz a escolha, e o site torna a acompanhá-lo.
      if (novo === doAparelho()) localStorage.removeItem(CHAVE)
      else localStorage.setItem(CHAVE, novo)
    } catch {
      // Sem armazenamento, a escolha vale só até recarregar.
    }
  }
  return [tema, trocar]
}
