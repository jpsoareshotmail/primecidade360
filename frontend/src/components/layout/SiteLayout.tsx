import { Outlet, useLocation } from 'react-router-dom'
import SiteCabecalho from './SiteCabecalho'
import SiteRodape from './SiteRodape'
import AvisoFalhaApi from '../ui/AvisoFalhaApi'
import { useCidade } from '../../context/CidadeContext'

const TITULOS: Record<string, string> = {
  '/atendimento': 'Atendimento ao cidadão',
  '/transparencia': 'Transparência',
  '/obras': 'Obras',
  '/indicadores': 'Indicadores da cidade',
  '/noticias': 'Notícias',
  '/busca': 'Busca',
  '/privacidade': 'Aviso de privacidade',
  '/esqueci-senha': 'Acesso à conta',
  '/administracao/esqueci-senha': 'Acesso à conta',
}

/** Páginas públicas do site, sem o menu da administração. */
export default function SiteLayout() {
  const location = useLocation()
  const { capaUrl } = useCidade()
  return (
    <div className="min-h-screen flex flex-col bg-bg-page">
      <SiteCabecalho />
      <div className="relative bg-primary-900 text-white overflow-hidden">
        {capaUrl && <img src={capaUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-bold">{TITULOS[location.pathname] ?? 'Área do cidadão'}</h1>
        </div>
      </div>
      {/* "somente-leitura": no site ninguém altera dados, nem um servidor que tenha entrado */}
      <main id="conteudo" className="somente-leitura flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AvisoFalhaApi key={location.key} />
        <Outlet key={location.key} />
      </main>
      <SiteRodape />
    </div>
  )
}
