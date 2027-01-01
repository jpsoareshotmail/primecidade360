import { useDeferredValue, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import CampoBusca from './CampoBusca'
import { buscarEnderecos, enderecosDoIbge, enderecosDoSite, type Local } from '../../services/enderecos'
import { carregarMunicipios } from '../../services/mapaBrasil'

/** Acima disso, só baixa se a pessoa quiser. São seis capitais. */
const GRANDE_KB = 20000

/** Procura na lista de ruas da cidade, guardada no navegador: o endereço digitado não é enviado a ninguém. */
export default function BuscaEndereco({ ibge, cidade, onEscolher }: { ibge: string; cidade: string; onEscolher: (l: Local) => void }) {
  const [texto, setTexto] = useState('')
  const [usada, setUsada] = useState(false)
  const [aceita, setAceita] = useState(false)
  const [parte, setParte] = useState(0)
  const doSite = useQuery({ queryKey: ['enderecos', ibge], queryFn: () => enderecosDoSite(ibge), enabled: usada, staleTime: Infinity, retry: 1 })
  const municipios = useQuery({ queryKey: ['municipios'], queryFn: carregarMunicipios, enabled: usada && doSite.data === null, staleTime: Infinity })
  const noIbge = municipios.data?.find(m => m.ibge === ibge)
  const kb = noIbge?.kb ?? 0
  const doIbge = useQuery({
    queryKey: ['enderecos-ibge', ibge], queryFn: () => enderecosDoIbge(noIbge!, setParte),
    enabled: usada && doSite.data === null && kb > 0 && (kb <= GRANDE_KB || aceita), staleTime: Infinity, retry: 1,
  })
  const data = doSite.data ?? doIbge.data
  const procurado = useDeferredValue(texto)
  const achados = useMemo(() => data && procurado.trim().length >= 3 ? buscarEnderecos(data, procurado, cidade) : [], [data, procurado, cidade])

  const mensagem = data
    ? (achados.length || procurado !== texto ? '' : 'Nenhum endereço encontrado. Tente só o nome da rua, o bairro ou o CEP.')
    : doSite.isError || municipios.isError || (municipios.data && !kb) ? 'A busca de endereços não está disponível para esta cidade.'
    : doIbge.isError ? <>O IBGE não entregou a lista de endereços. <button type="button" className="font-semibold text-primary-800 underline" onClick={() => doIbge.refetch()}>Tentar de novo</button></>
    : kb > GRANDE_KB && !aceita ? <>A lista de endereços desta cidade tem {Math.round(kb / 1000)} MB. <button type="button" className="font-semibold text-primary-800 underline" onClick={() => setAceita(true)}>Baixar a lista</button></>
    : doIbge.isFetching && parte ? `Baixando os endereços da cidade: ${parte}%` : 'Carregando endereços…'
  return <CampoBusca rotulo="Buscar endereço" dica="Rua e número, bairro ou CEP" texto={texto} achados={achados} mensagem={mensagem} minimo={3}
    onAbrir={() => setUsada(true)} onTexto={setTexto} onEscolher={l => { setTexto(l.nome); onEscolher(l) }} />
}
