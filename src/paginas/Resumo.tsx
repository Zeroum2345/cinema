import { useState, type FormEvent } from 'react'
import { acharPoltrona, comprar, poltronasOcupadas, preco, reais, validarSelecao, type Pagamento } from '../domain/compra.ts'
import type { Sessao } from '../domain/sessoes.ts'
import { Aviso } from '../App.tsx'
import { diaPorExtenso, hora } from '../formato.ts'
import { Icone } from '../Icone.tsx'
import { enderecoSessao } from '../rota.ts'

export function Resumo({ sessao, daUrl }: { sessao: Sessao; daUrl: string[] }) {
  const { filme, sala } = sessao
  const [selecao] = useState(() => validarSelecao(daUrl, sala, poltronasOcupadas(sessao)))
  const [meias, setMeias] = useState<string[]>([])
  const [pagamento, setPagamento] = useState<Pagamento>('pix')
  const [erro, setErro] = useState('')

  if (!selecao.length)
    return (
      <Aviso titulo="Nenhuma poltrona escolhida" destino={enderecoSessao(sessao.id, 'poltronas', [])} acao="Escolher poltronas">
        As poltronas deste endereço não estão disponíveis nesta sessão.
      </Aviso>
    )

  const itens = selecao.map((id) => ({ poltrona: id, meia: meias.includes(id) }))
  const total = itens.reduce((soma, i) => soma + preco(acharPoltrona(sala, i.poltrona)!, i.meia), 0)
  const perdidas = [...new Set(daUrl)].filter((id) => acharPoltrona(sala, id) && !selecao.includes(id))

  function confirmar(e: FormEvent) {
    e.preventDefault()
    const r = comprar(sessao, itens, pagamento, new Date())
    if ('erro' in r) setErro(r.erro)
    else location.replace(`#/ingresso/${r.pedido.codigo}`)
  }

  return (
    <main className="resumo">
      <header>
        <a className="voltar" href={enderecoSessao(sessao.id, 'poltronas', selecao)} aria-label="Voltar para as poltronas">
          <Icone nome="voltar" />
        </a>
        <div>
          <h1 tabIndex={-1}>
            <span className="so-leitor">Resumo da compra: </span>
            {filme.titulo}
          </h1>
          <p>
            {diaPorExtenso(sessao.inicio)}, {hora(sessao.inicio)}, {sala.nome}
          </p>
        </div>
      </header>
      <form onSubmit={confirmar}>
        <section>
          <h2>Ingressos</h2>
          {perdidas.length > 0 && (
            <p className="perdidas" role="status">
              {perdidas.length > 1
                ? `As poltronas ${perdidas.join(', ')} não estão mais disponíveis e saíram da compra.`
                : `A poltrona ${perdidas[0]} não está mais disponível e saiu da compra.`}
            </p>
          )}
          {itens.map(({ poltrona: id, meia }) => {
            const p = acharPoltrona(sala, id)!
            return (
              <fieldset key={id} className="item">
                <legend>{id}</legend>
                {[false, true].map((ehMeia) => (
                  <label key={String(ehMeia)}>
                    <input
                      type="radio"
                      name={`tipo-${id}`}
                      checked={meia === ehMeia}
                      onChange={() => setMeias(ehMeia ? [...meias, id] : meias.filter((m) => m !== id))}
                    />
                    <span>
                      {ehMeia ? 'Meia' : 'Inteira'} <strong>{reais(preco(p, ehMeia))}</strong>
                    </span>
                  </label>
                ))}
              </fieldset>
            )
          })}
          <p className="nota">A meia-entrada pede comprovante na entrada da sala.</p>
        </section>
        <section>
          <h2 id="pagamento">Pagamento</h2>
          <div className="item" role="radiogroup" aria-labelledby="pagamento">
            {(['pix', 'cartao'] as const).map((opcao) => (
              <label key={opcao}>
                <input type="radio" name="pagamento" checked={pagamento === opcao} onChange={() => setPagamento(opcao)} />
                <span>{opcao === 'pix' ? 'Pix' : 'Cartão'}</span>
              </label>
            ))}
          </div>
          <p className="total">
            <span>Total</span> <strong aria-live="polite">{reais(total)}</strong>
          </p>
          <p className="nota">Este site é uma demonstração. Nada será cobrado e nenhum dado de pagamento é pedido.</p>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao">Confirmar compra simulada</button>
        </section>
      </form>
    </main>
  )
}
