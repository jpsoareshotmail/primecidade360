/** Mesmas regras do backend (Usuario.Perfil), usadas só para ajustar a tela. */
const SOMENTE_LEITURA = ['VEREADOR', 'PROCURADOR', 'CONTROLADOR', 'CIDADAO']

export const somenteLeitura = (perfil?: string) => !!perfil && SOMENTE_LEITURA.includes(perfil)
export const administrador = (perfil?: string) => ['PREFEITO', 'VICE_PREFEITO', 'SECRETARIO', 'ADMIN'].includes(perfil ?? '')
export const isCidadao = (perfil?: string) => perfil === 'CIDADAO'
