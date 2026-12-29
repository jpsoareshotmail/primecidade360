import { Clock, Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCidade } from '../../context/CidadeContext'

export default function SiteRodape() {
  const c = useCidade()
  const contatos = [
    { icone: MapPin, nome: 'Endereço', valor: c.endereco },
    { icone: Phone, nome: 'Telefone', valor: c.telefone, href: c.telefone && `tel:${c.telefone.replace(/[^\d+]/g, '')}` },
    { icone: Mail, nome: 'E-mail', valor: c.email, href: `mailto:${c.email}` },
    { icone: Clock, nome: 'Atendimento', valor: c.horario },
  ].filter(x => x.valor)

  return (
    <footer id="contato" className="bg-primary-900 text-primary-100 border-t-4 border-ouro scroll-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="font-bold text-white text-lg">Prefeitura de {c.nome}</h2>
        <p className="mt-1 text-sm">
          Fale com a prefeitura pela <Link to="/atendimento?tipo=OUVIDORIA" className="underline">ouvidoria</Link>.
        </p>
        {contatos.length > 0 && (
          <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            {contatos.map(x => (
              <div key={x.nome} className="flex gap-3 min-w-0">
                <x.icone size={18} className="flex-shrink-0 mt-0.5" />
                <div className="min-w-0"><dt className="text-white font-semibold">{x.nome}</dt>
                  <dd className="break-words">{x.href ? <a href={x.href} className="hover:underline">{x.valor}</a> : x.valor}</dd></div>
              </div>
            ))}
          </dl>
        )}
        {(c.instagram || c.facebook) && (
          <div className="mt-6 flex gap-5 text-sm">
            {c.instagram && <a href={c.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline"><Instagram size={18} /> Instagram</a>}
            {c.facebook && <a href={c.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline"><Facebook size={18} /> Facebook</a>}
          </div>
        )}
      </div>
      <p className="border-t border-primary-800 pt-4 pb-20 sm:pb-4 px-4 text-center text-xs text-primary-200">
        Sistema Cidade360 - ©{new Date().getFullYear()} <a href="https://www.primety.com.br" target="_blank" rel="noopener" className="underline hover:text-white">Primety Inovações Tecnológicas Ltda</a>. Todos os direitos reservados.
        <Link to="/privacidade" className="block mt-1 underline">Aviso de privacidade</Link>
      </p>
    </footer>
  )
}
