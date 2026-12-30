import { posterDoFilme, type Filme } from './domain/filmes.ts'

export function Poster({ filme }: { filme: Filme }) {
  return (
    <img
      className="poster"
      src={posterDoFilme(filme)}
      alt=""
      decoding="sync"
      style={{ objectPosition: filme.foco }}
    />
  )
}
