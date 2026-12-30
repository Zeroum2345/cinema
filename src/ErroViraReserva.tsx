import { Component, type ReactNode } from 'react'

/** Se o conteúdo falhar, mostra a reserva no lugar. */
export class ErroViraReserva extends Component<{ reserva: ReactNode; aoFalhar: () => void; children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }
  static getDerivedStateFromError = () => ({ falhou: true })
  componentDidCatch() {
    this.props.aoFalhar()
  }
  render() {
    return this.state.falhou ? this.props.reserva : this.props.children
  }
}
