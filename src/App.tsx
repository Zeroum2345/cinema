import { useEffect, type CSSProperties } from 'react'
import { lerPedidos } from './domain/compra.ts'
import { FILMES } from './domain/filmes.ts'
import { acharSessao, aVenda } from './domain/sessoes.ts'
import { Catalogo } from './paginas/Catalogo.tsx'
import { Ingresso, ListaDeIngressos } from './paginas/Ingressos.tsx'
import { PaginaFilme } from './paginas/PaginaFilme.tsx'
import { Poltronas } from './paginas/Poltronas.tsx'
import { Resumo } from './paginas/Resumo.tsx'
import { Icone } from './Icone.tsx'
import { useTema } from './tema.ts'
import { irParaOsFilmes, useRota, type Rota } from './rota.ts'

function escolherPagina({ partes: [area, id, etapa], poltronas }: Rota) {
  if (!area) return { titulo: 'Filmes em cartaz', pagina: <Catalogo />, menu: true }

  if (area === 'ingressos') return { titulo: 'Ingressos', pagina: <ListaDeIngressos />, menu: true }

  if (area === 'filme') {
    const filme = FILMES.find((f) => f.id === id)
    if (filme) return { titulo: filme.titulo, cor: filme.cor, pagina: <PaginaFilme key={id} filme={filme} />, menu: true }
  }

  if (area === 'ingresso') {
    const pedido = lerPedidos().find((p) => p.codigo === id)
    const sessao = pedido && acharSessao(pedido.sessaoId)
    if (sessao)
      return { titulo: 'Ingresso', cor: sessao.filme.cor, pagina: <Ingresso pedido={pedido} sessao={sessao} />, menu: true }
  }

  if (area === 'sessao') {
    const sessao = acharSessao(id ?? '')
    if (sessao && !aVenda(sessao, new Date()))
      return {
        titulo: 'Sessão encerrada',
        pagina: (
          <Aviso titulo="Esta sessão não está mais à venda" destino={`#/filme/${sessao.filme.id}`} acao="Ver outros horários">
            Ela já começou ou saiu da programação.
          </Aviso>
        ),
      }
    if (sessao && etapa === 'poltronas')
      return { titulo: 'Escolha as poltronas', cor: sessao.filme.cor, pagina: <Poltronas key={`${id}?${poltronas}`} sessao={sessao} daUrl={poltronas} /> }
    if (sessao && etapa === 'resumo')
      return { titulo: 'Resumo', cor: sessao.filme.cor, pagina: <Resumo key={`${id}?${poltronas}`} sessao={sessao} daUrl={poltronas} /> }
  }

  return {
    titulo: 'Página não encontrada',
    menu: true,
    pagina: (
      <Aviso titulo="Não encontramos esta página" destino="#/" acao="Ver filmes em cartaz">
        O endereço pode estar incompleto, ou o ingresso foi salvo em outro navegador.
      </Aviso>
    ),
  }
}

export function Aviso(props: { titulo: string; children: string; destino: string; acao: string }) {
  return (
    <main className="aviso">
      <h1 tabIndex={-1}>{props.titulo}</h1>
      <p>{props.children}</p>
      <a className="botao" href={props.destino}>
        {props.acao}
      </a>
    </main>
  )
}

export function App() {
  const rota = useRota()
  const [tema, trocarTema] = useTema()
  const { titulo, pagina, cor, menu } = escolherPagina(rota) as {
    titulo: string
    pagina: React.ReactNode
    cor?: string
    menu?: boolean
  }

  useEffect(() => {
    document.title = `${titulo} | Lume`
  }, [titulo])

  const area = rota.partes[0]
  return (
    <div className="app" style={cor ? ({ '--cor': cor, '--sobre-cor': '#000' } as CSSProperties) : undefined}>
      {pagina}
      {menu && (
        <nav className="menu" aria-label="Principal">
          <a href="#/" aria-current={!area ? 'page' : undefined} onClick={irParaOsFilmes}>
            Filmes
          </a>
          <a href="#/ingressos" aria-current={area === 'ingressos' ? 'page' : undefined}>
            Ingressos
          </a>
          <button aria-label={tema === 'claro' ? 'Usar tema escuro' : 'Usar tema claro'} onClick={trocarTema}>
            <Icone nome={tema === 'claro' ? 'lua' : 'sol'} />
          </button>
        </nav>
      )}
    </div>
  )
}
