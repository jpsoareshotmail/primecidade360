import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ScrollToTop from './components/ScrollToTop'
import Layout from './components/layout/Layout'
import RequerLogin from './components/RequerLogin'
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Dashboard from './pages/Dashboard'
import Obras from './pages/Obras'
import Indicadores from './pages/Indicadores'
import Atendimento from './pages/Atendimento'
import Atendimentos from './pages/Atendimentos'
import Transparencia from './pages/Transparencia'
import Noticias from './pages/Noticias'
import Saude from './pages/Saude'
import Educacao from './pages/Educacao'
import Seguranca from './pages/Seguranca'
import Financas from './pages/Financas'
import Infraestrutura from './pages/Infraestrutura'
import MeioAmbiente from './pages/MeioAmbiente'
import Cemiterio from './pages/Cemiterio'
import CemiterioApp from './pages/CemiterioApp'
import SaudeApp from './pages/SaudeApp'
import EducacaoApp from './pages/EducacaoApp'
import SegurancaApp from './pages/SegurancaApp'
import FinancasApp from './pages/FinancasApp'
import InfraestruturaApp from './pages/InfraestruturaApp'
import MeioAmbienteApp from './pages/MeioAmbienteApp'
import Contato from './pages/Contato'
import Ativar from './pages/Ativar'
import AtivarMembro from './pages/AtivarMembro'
import ReenviarAtivacao from './pages/ReenviarAtivacao'
import Perfil from './pages/Perfil'
import Usuarios from './pages/Usuarios'
import Municipes from './pages/Municipes'
import Empresas from './pages/Empresas'
import Imoveis from './pages/Imoveis'
import Notificacoes from './pages/Notificacoes'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Área institucional / pública */}
          <Route path="/"               element={<LandingPage />} />
          <Route path="/login"          element={<Login />} />
          <Route path="/cadastro"       element={<Cadastro />} />

          {/* Páginas de módulos (institucional) */}
          <Route path="/saude"          element={<Saude />} />
          <Route path="/educacao"       element={<Educacao />} />
          <Route path="/seguranca"      element={<Seguranca />} />
          <Route path="/financas"       element={<Financas />} />
          <Route path="/infraestrutura" element={<Infraestrutura />} />
          <Route path="/meio-ambiente"  element={<MeioAmbiente />} />
          <Route path="/cemiterio"      element={<Cemiterio />} />
          <Route path="/contato"        element={<Contato />} />
          <Route path="/ativar"           element={<Ativar />} />
          <Route path="/ativar/membro"   element={<AtivarMembro />} />
          <Route path="/ativar/reenviar" element={<ReenviarAtivacao />} />

          {/* Área da aplicação (prefixo /app) */}
          <Route path="/app" element={<Layout />}>
            {/* Abertas ao público */}
            <Route path="obras"         element={<Obras />} />
            <Route path="indicadores"   element={<Indicadores />} />
            <Route path="atendimento"   element={<Atendimento />} />
            <Route path="denuncias"     element={<Navigate to="/app/atendimento?tipo=OUVIDORIA" replace />} />
            <Route path="transparencia" element={<Transparencia />} />
            <Route path="noticias"      element={<Noticias />} />

            {/* Qualquer usuário logado */}
            <Route element={<RequerLogin />}>
              <Route path="perfil"        element={<Perfil />} />
            </Route>

            {/* Equipe da prefeitura */}
            <Route element={<RequerLogin interno />}>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard"     element={<Dashboard />} />
              <Route path="cemiterio"     element={<CemiterioApp />} />
              <Route path="saude"         element={<SaudeApp />} />
              <Route path="educacao"      element={<EducacaoApp />} />
              <Route path="seguranca"     element={<SegurancaApp />} />
              <Route path="financas"      element={<FinancasApp />} />
              <Route path="infraestrutura" element={<InfraestruturaApp />} />
              <Route path="meio-ambiente" element={<MeioAmbienteApp />} />
              <Route path="atendimentos"  element={<Atendimentos />} />
              <Route path="usuarios"      element={<Usuarios />} />
              <Route path="municipes"     element={<Municipes />} />
              <Route path="empresas"      element={<Empresas />} />
              <Route path="imoveis"       element={<Imoveis />} />
              <Route path="notificacoes"  element={<Notificacoes />} />
            </Route>
          </Route>

          {/* Redireciona rotas antigas */}
          <Route path="/dashboard"     element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/obras"         element={<Navigate to="/app/obras" replace />} />
          <Route path="/indicadores"   element={<Navigate to="/app/indicadores" replace />} />
          <Route path="/transparencia" element={<Navigate to="/app/transparencia" replace />} />
          <Route path="/noticias"      element={<Navigate to="/app/noticias" replace />} />
          <Route path="/denuncias"     element={<Navigate to="/app/atendimento?tipo=OUVIDORIA" replace />} />
          <Route path="/atendimento"   element={<Navigate to="/app/atendimento" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
