export const hora = (data: Date) => data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export const diaPorExtenso = (data: Date) =>
  data.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
