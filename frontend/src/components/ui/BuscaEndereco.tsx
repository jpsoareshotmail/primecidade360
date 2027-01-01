import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import CampoBusca from './CampoBusca'
import { buscarEnderecos, carregarEnderecos, type Local } from '../../services/enderecos'

/** Procura na lista de ruas do próprio site: o endereço digitado não sai do navegador. */
export default function BuscaEndereco({ ibge, cidade, onEscolher }: { ibge: string; cidade: string; onEscolher: (l: Local) => void }) {
  const [texto, setTexto] = useState('')
  const [usada, setUsada] = useState(false)
  const { data, isError } = useQuery({ queryKey: ['enderecos', ibge], queryFn: () => carregarEnderecos(ibge), enabled: usada, staleTime: Infinity, retry: 1 })
  const achados = useMemo(() => data && texto.trim().length >= 3 ? buscarEnderecos(data, texto, cidade) : [], [data, texto, cidade])
  const mensagem = isError ? 'A busca de endereços não está disponível para esta cidade.' : !data ? 'Carregando endereços…' : achados.length ? '' : 'Nenhum endereço encontrado. Tente só o nome da rua, o bairro ou o CEP.'
  return <CampoBusca rotulo="Buscar endereço" dica="Rua e número, bairro ou CEP" texto={texto} achados={achados} mensagem={mensagem} minimo={3}
    onAbrir={() => setUsada(true)} onTexto={setTexto} onEscolher={l => { setTexto(l.nome); onEscolher(l) }} />
}
