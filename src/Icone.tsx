export const TRACOS = {
  play: 'M8 5.5v13l10.5-6.5z',
  fechar: 'M6 6l12 12M18 6L6 18',
  sol: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M5.6 18.4l1.3-1.3M17.1 6.9l1.3-1.3',
  lua: 'M19.5 14.2A8 8 0 019.8 4.5a8 8 0 109.7 9.7z',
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
