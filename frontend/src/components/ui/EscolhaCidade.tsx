import { useMemo, useState } from 'react'
import CampoBusca from './CampoBusca'
import { buscarCidades, type CidadeDoMapa } from '../../services/mapaBrasil'

/** Todas as cidades do Brasil. Ao abrir, mostra as completas. */
export default function EscolhaCidade({ cidades, cidade, onEscolher }: { cidades: CidadeDoMapa[]; cidade: CidadeDoMapa; onEscolher: (c: CidadeDoMapa) => void }) {
  const [digitado, setDigitado] = useState<string>()
  const achados = useMemo(() => buscarCidades(cidades, digitado ?? '').map(c => ({ nome: `${c.nome} - ${c.estado}`, detalhe: c.completa ? 'Mapa completo' : 'Contornos e endereços', cidade: c })), [cidades, digitado])
  return <CampoBusca rotulo="Cidade" dica="Digite o nome da cidade" texto={digitado ?? `${cidade.nome} - ${cidade.estado}`} achados={achados}
    mensagem={achados.length ? (digitado ? '' : 'Digite para achar qualquer cidade do Brasil.') : 'Nenhuma cidade com esse nome.'}
    onAbrir={() => setDigitado('')} onTexto={setDigitado} onSair={() => setDigitado(undefined)} onEscolher={a => { setDigitado(undefined); onEscolher(a.cidade) }} />
}
