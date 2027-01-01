import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CidadeProvider } from './context/CidadeContext'
import ScrollToTop from './components/ScrollToTop'
import Layout from './components/layout/Layout'
import SiteLayout from './components/layout/SiteLayout'
import RequerLogin from './components/RequerLogin'
import Inicio from './pages/Inicio'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Obras from './pages/Obras'
import Indicadores from './pages/Indicadores'
import Atendimento from './pages/Atendimento'
import Atendimentos from './pages/Atendimentos'
import Transparencia from './pages/Transparencia'
import Noticias from './pages/Noticias'
import CemiterioApp from './pages/CemiterioApp'
import SaudeApp from './pages/SaudeApp'
import EducacaoApp from './pages/EducacaoApp'
import SegurancaApp from './pages/SegurancaApp'
import FinancasApp from './pages/FinancasApp'
import InfraestruturaApp from './pages/InfraestruturaApp'
import MeioAmbienteApp from './pages/MeioAmbienteApp'
import SiteCidade from './pages/SiteCidade'
import AtivarMembro from './pages/AtivarMembro'
import ReenviarAtivacao from './pages/ReenviarAtivacao'
import Perfil from './pages/Perfil'
import Usuarios from './pages/Usuarios'
import Municipes from './pages/Municipes'
import Conversas from './pages/Conversas'
import ContasCidadao from './pages/ContasCidadao'
import Empresas from './pages/Empresas'
import Imoveis from './pages/Imoveis'
import MapaIptu from './pages/MapaIptu'
import MapaPublico from './pages/MapaPublico'
import Privacidade from './pages/Privacidade'
import { CadastroCidadao, EntrarCidadao, PedirCodigo } from './pages/cidadao/Conta'
import { AreaCidadao, ChatCidadao, DadosCidadao, ImoveisCidadao, ImpostosCidadao, InicioCidadao, NovoPedidoCidadao, PedidosCidadao } from './pages/cidadao/Area'
import Busca from './pages/Busca'
import Libras from './components/ui/Libras'
import Assistente from './components/ui/Assistente'
import Notificacoes from './pages/Notificacoes'

/** Links salvos ou enviados por e-mail antes da separação entre site e administração. */
function EnderecoAntigo() {
  const { pathname, search } = useLocation()
  const pagina = pathname.replace(/^\/app\/?/, '')
  if (['obras', 'indicadores', 'atendimento', 'transparencia', 'noticias', 'denuncias'].includes(pagina)) {
    return <Navigate to={`/${pagina}${search}`} replace />
  }
  return <Navigate to={`/administracao/${pagina === 'dashboard' ? 'painel' : pagina}`} replace />
}

export default function App() {
  return (
    <CidadeProvider>
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Site da prefeitura: aberto a todos; só a área do cidadão pede login */}
          <Route path="/" element={<Inicio />} />
          <Route path="/mapadoiptu" element={<MapaPublico />} />
          <Route element={<SiteLayout />}>
            <Route path="/atendimento"   element={<Atendimento />} />
            <Route path="/transparencia" element={<Transparencia />} />
            <Route path="/obras"         element={<Obras />} />
            <Route path="/indicadores"   element={<Indicadores />} />
            <Route path="/noticias"      element={<Noticias />} />
            <Route path="/busca"         element={<Busca />} />
            <Route path="/privacidade"   element={<Privacidade />} />
            <Route path="/esqueci-senha" element={<PedirCodigo />} />
            <Route path="/administracao/esqueci-senha" element={<PedirCodigo servidor />} />
            <Route path="/cidadao"          element={<EntrarCidadao />} />
            <Route path="/cidadao/cadastro" element={<CadastroCidadao />} />
            <Route element={<AreaCidadao />}>
              <Route path="/cidadao/inicio"       element={<InicioCidadao />} />
              <Route path="/cidadao/pedidos"      element={<PedidosCidadao />} />
              <Route path="/cidadao/pedidos/novo" element={<NovoPedidoCidadao />} />
              <Route path="/cidadao/chat"         element={<ChatCidadao />} />
              <Route path="/cidadao/impostos"     element={<ImpostosCidadao />} />
              <Route path="/cidadao/imoveis"      element={<ImoveisCidadao />} />
              <Route path="/cidadao/dados"        element={<DadosCidadao />} />
            </Route>
          </Route>

          {/* Administração: só servidores da prefeitura */}
          <Route path="/ativar/membro"   element={<AtivarMembro />} />
          <Route path="/ativar/reenviar" element={<ReenviarAtivacao />} />
          <Route path="/administracao">
            <Route index element={<Login />} />
            <Route element={<RequerLogin />}>
              <Route element={<Layout />}>
                <Route path="painel"         element={<Dashboard />} />
                <Route path="atendimentos"   element={<Atendimentos />} />
                <Route path="obras"          element={<Obras />} />
                <Route path="indicadores"    element={<Indicadores />} />
                <Route path="atendimento"    element={<Atendimento />} />
                <Route path="transparencia"  element={<Transparencia />} />
                <Route path="noticias"       element={<Noticias />} />
                <Route path="cemiterio"      element={<CemiterioApp />} />
                <Route path="saude"          element={<SaudeApp />} />
                <Route path="educacao"       element={<EducacaoApp />} />
                <Route path="seguranca"      element={<SegurancaApp />} />
                <Route path="financas"       element={<FinancasApp />} />
                <Route path="infraestrutura" element={<InfraestruturaApp />} />
                <Route path="meio-ambiente"  element={<MeioAmbienteApp />} />
                <Route path="site"           element={<SiteCidade />} />
                <Route path="usuarios"       element={<Usuarios />} />
                <Route path="municipes"      element={<Municipes />} />
                <Route path="conversas"      element={<Conversas />} />
                <Route path="cidadaos"       element={<ContasCidadao />} />
                <Route path="empresas"       element={<Empresas />} />
                <Route path="imoveis"        element={<Imoveis />} />
                <Route path="mapa-iptu"      element={<MapaIptu />} />
                <Route path="notificacoes"   element={<Notificacoes />} />
                <Route path="perfil"         element={<Perfil />} />
                <Route path="*"              element={<Navigate to="/administracao/painel" replace />} />
              </Route>
            </Route>
          </Route>

          {/* Endereços antigos */}
          <Route path="/login"     element={<Navigate to="/administracao" replace />} />
          <Route path="/dashboard" element={<Navigate to="/administracao/painel" replace />} />
          <Route path="/denuncias" element={<Navigate to="/atendimento?tipo=OUVIDORIA" replace />} />
          <Route path="/app/*"     element={<EnderecoAntigo />} />
          <Route path="*"          element={<Navigate to="/" replace />} />
        </Routes>
        <Assistente />
        <Libras />
      </BrowserRouter>
    </AuthProvider>
    </CidadeProvider>
  )
}
