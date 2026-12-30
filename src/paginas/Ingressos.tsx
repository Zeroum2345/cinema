import { QRCodeSVG } from 'qrcode.react'
import { Aviso } from '../App.tsx'
import { lerPedidos, reais, type Pedido } from '../domain/compra.ts'
import { acharSessao, type Sessao } from '../domain/sessoes.ts'
import { diaPorExtenso, hora } from '../formato.ts'
import { Poster } from '../Poster.tsx'

export function Ingresso({ pedido, sessao }: { pedido: Pedido; sessao: Sessao }) {
  const { filme, sala, inicio } = sessao
  return (
    <main className="pagina-ingresso">
      <article className="ingresso">
        <Poster filme={filme} />
        <div className="ingresso-dados">
          <h1 tabIndex={-1}>{filme.titulo}</h1>
          <dl>
            <div>
              <dt>Data</dt>
              <dd>{diaPorExtenso(inicio)}</dd>
            </div>
            <div>
              <dt>Horário</dt>
              <dd>{hora(inicio)}</dd>
            </div>
            <div>
              <dt>Sala</dt>
              <dd>{sala.id}</dd>
            </div>
            <div>
              <dt>{pedido.itens.length > 1 ? 'Poltronas' : 'Poltrona'}</dt>
              <dd>{pedido.itens.map((i) => (i.meia ? `${i.poltrona} (meia)` : i.poltrona)).join(', ')}</dd>
            </div>
            <div>
              <dt>{pedido.pagamento === 'pix' ? 'Pix simulado' : 'Cartão simulado'}</dt>
              <dd>{reais(pedido.total)}</dd>
            </div>
          </dl>
        </div>
        <div className="ingresso-codigo">
          <QRCodeSVG value={`LUME-${pedido.codigo}`} size={148} bgColor="transparent" title={`Código ${pedido.codigo}`} />
          <strong>{pedido.codigo}</strong>
          <p>Ingresso de demonstração, sem valor de entrada.</p>
        </div>
      </article>
    </main>
  )
}

export function ListaDeIngressos() {
  // Um filme pode sair de cartaz: o pedido continua salvo, mas não há mais sessão para mostrar.
  const pedidos = lerPedidos()
    .reverse()
    .flatMap((pedido) => {
      const sessao = acharSessao(pedido.sessaoId)
      return sessao ? [{ pedido, sessao }] : []
    })
  if (!pedidos.length)
    return (
      <Aviso titulo="Nenhum ingresso ainda" destino="#/" acao="Ver filmes em cartaz">
        Os ingressos que você comprar neste navegador aparecem aqui.
      </Aviso>
    )
  return (
    <main className="lista-ingressos">
      <h1 tabIndex={-1}>Ingressos</h1>
      <ul>
        {pedidos.map(({ pedido, sessao: { filme, inicio, sala } }) => {
          return (
            <li key={pedido.codigo}>
              <a href={`#/ingresso/${pedido.codigo}`}>
                <Poster filme={filme} />
                <strong>{filme.titulo}</strong>
                <span>
                  {diaPorExtenso(inicio)}, {hora(inicio)}
                </span>
                <span>
                  {sala.nome}, {pedido.itens.map((i) => i.poltrona).join(', ')}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
