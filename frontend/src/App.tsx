import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Obras from './pages/Obras'
import Indicadores from './pages/Indicadores'
import Denuncias from './pages/Denuncias'
import Transparencia from './pages/Transparencia'
import Noticias from './pages/Noticias'
import Login from './pages/Login'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/obras" element={<Obras />} />
            <Route path="/indicadores" element={<Indicadores />} />
            <Route path="/denuncias" element={<Denuncias />} />
            <Route path="/transparencia" element={<Transparencia />} />
            <Route path="/noticias" element={<Noticias />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
