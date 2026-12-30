const TRACOS = {
  play: 'M8 5.5v13l10.5-6.5z',
  fechar: 'M6 6l12 12M18 6L6 18',
  voltar: 'M14.5 5.5L8 12l6.5 6.5',
  olho: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6z',
  cadeira: 'M10 7.5v6h5.5l2.5 5M10 10h4.5M8 11.3a4.6 4.6 0 106 6M10 4.2a.9.9 0 100 1.8.9.9 0 000-1.8z',
}

export function Icone({ nome }: { nome: keyof typeof TRACOS }) {
  return (
    <svg className="icone" viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRACOS[nome]} />
    </svg>
  )
}
