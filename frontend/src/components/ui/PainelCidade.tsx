import type { ReactNode } from 'react'
import type { EnderecoAchado } from './MapaImoveis'
import { CONFIAVEL, COR_NOVA, areaTotal, metros, type Construcao, type ConstrucoesNaVista, type ResumoCidade } from '../../services/medicoes'

export function Dados({ itens }: { itens: [string, ReactNode][] }) {
  return <dl className="grid grid-cols-2 gap-3 text-sm">{itens.map(([nome, valor]) => <div key={nome} className="min-w-0"><dt className="text-slate-600">{nome}</dt><dd className="font-semibold break-words">{valor}</dd></div>)}</dl>
}

/** O que o satélite vê na cidade toda, sem comparar com o cadastro. */
export default function PainelCidade({ cidade, vista, construcao, endereco, filtrado }: { endereco?: EnderecoAchado; filtrado?: boolean; /** Sem ele, a cidade é lida na hora e não tem totais. */ cidade?: ResumoCidade; vista?: ConstrucoesNaVista; construcao?: Construcao }) {
  return (
    <div className="space-y-4">
      {construcao && <div className="card space-y-2">
        <h2 className="text-lg font-bold text-slate-900">{endereco ? endereco.nome : 'Construção escolhida'}</h2>
        {endereco && <p className="text-sm text-slate-700">{endereco.duvida ? 'Construção mais próxima do ponto do IBGE, mas há outra bem perto: pode ser a vizinha. Confira no mapa.' : 'Construção mais próxima do ponto que o IBGE registrou para este endereço.'}</p>}
        <Dados itens={[['Telhado na imagem', metros(construcao.area)], ['Certeza do contorno', `${Math.round(construcao.confianca * 100)}%`], ...(construcao.apareceuEm ? [['Apareceu por volta de', construcao.apareceuEm]] as [string, ReactNode][] : [])]} />
        {construcao.apareceuEm && <p className="text-sm text-slate-700">As imagens de 2016 e 2017 não mostram construção neste lugar.</p>}
        <p className="text-sm text-slate-600">{construcao.confianca < CONFIAVEL ? 'O contorno é incerto: pode ser uma árvore ou sombra. ' : ''}Ainda não foi comparada com o cadastro.</p>
      </div>}
      <div className="card space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Construções vistas por satélite</h2>
        <Dados itens={[
          ...(cidade ? [['Na cidade', cidade.total.toLocaleString('pt-BR')], ['Área de telhado', areaTotal(cidade.area)]] as [string, ReactNode][] : []),
          ...(vista ? [[filtrado ? 'Nesta parte, com o filtro' : 'Nesta parte do mapa', vista.total.toLocaleString('pt-BR')], ['Área nesta parte', areaTotal(vista.area)]] as [string, ReactNode][] : []),
        ]} />
        <p className="text-sm text-slate-700">{vista?.celulas.length ? 'Quanto mais escuro o quadrado, mais construções. Toque nele ou aproxime para ver cada uma.' : 'Toque em uma construção para ver a área. O contorno tracejado é incerto.'}</p>
        {!!cidade?.novas && <p className="text-sm text-slate-700"><span className="inline-block w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: COR_NOVA }} />{cidade.novas.toLocaleString('pt-BR')} construções novas: não apareciam em 2016 e 2017 e aparecem em 2022 e 2023. É um indício, que a vistoria confirma. Telhados menores que 50 m² não entram.</p>}
        <p className="text-sm text-slate-600">{cidade ? `${cidade.confiaveis.toLocaleString('pt-BR')} contornos têm boa certeza. ` : 'Esta cidade é lida na hora, de um arquivo público. Os totais e as construções novas dependem de preparar o mapa completo dela. '}Para achar diferenças de IPTU, falta cruzar com os lotes e o cadastro da prefeitura.</p>
      </div>
    </div>
  )
}
