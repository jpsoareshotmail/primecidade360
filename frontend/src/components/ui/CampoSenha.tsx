import { useState } from 'react'
import { Check, Eye, EyeOff } from 'lucide-react'

export function CampoSenha({ id, nome, valor, onMudar, nova }: { id: string; nome: string; valor: string; onMudar: (v: string) => void; nova?: boolean }) {
  const [ver, setVer] = useState(false)
  return (
    <div>
      <label className="label" htmlFor={id}>{nome}</label>
      <div className="relative">
        <input id={id} required type={ver ? 'text' : 'password'} className="input !py-2.5 !pr-11" value={valor}
          autoComplete={nova ? 'new-password' : 'current-password'} onChange={e => onMudar(e.target.value)} />
        <button type="button" aria-label={ver ? 'Esconder a senha' : 'Mostrar a senha'} onClick={() => setVer(v => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">{ver ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  )
}

const REGRAS: [string, (s: string) => boolean][] = [
  ['De 8 a 72 caracteres', s => s.length >= 8 && s.length <= 72],
  ['Letra maiúscula', s => /[A-Z]/.test(s)],
  ['Letra minúscula', s => /[a-z]/.test(s)],
  ['Número', s => /\d/.test(s)],
  ['Símbolo, como ! ou @', s => /[^A-Za-z0-9]/.test(s)],
]

export const senhaForte = (senha: string) => REGRAS.every(([, ok]) => ok(senha))

export function RegrasSenha({ senha }: { senha: string }) {
  return (
    <ul className="text-sm grid sm:grid-cols-2 gap-1">
      {REGRAS.map(([nome, ok]) => (
        <li key={nome} className={`flex items-center gap-2 ${ok(senha) ? 'text-green-800' : 'text-slate-600'}`}>
          <Check size={16} className={ok(senha) ? '' : 'invisible'} /> {nome}
        </li>
      ))}
    </ul>
  )
}
