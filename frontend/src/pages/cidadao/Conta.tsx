import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Check, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Aviso } from '../../components/ui/AtendimentoPartes'
import { isCidadao } from '../../services/perfil'
import { contaApi, mascaraCpf } from '../../services/cidadao'
import { mensagemDeErro } from '../../services/atendimento'

const LINK = 'text-primary-700 font-semibold underline'

function Quadro({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="card max-w-lg mx-auto space-y-4"><h2 className="text-xl font-bold text-primary-900">{titulo}</h2>{children}</div>
}

function CampoSenha({ id, nome, valor, onMudar, nova }: { id: string; nome: string; valor: string; onMudar: (v: string) => void; nova?: boolean }) {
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

export function EntrarCidadao() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [pendente, setPendente] = useState(false)
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/cidadao/inicio'
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState<ReactNode>(params.get('sessao') === 'expirada' ? 'Sua sessão terminou. Entre novamente.' : '')
  const [enviando, setEnviando] = useState(false)

  if (isCidadao(user?.perfil) && !enviando) return <Navigate to={destino} replace />
  // Parou no meio do cadastro: o servidor já mandou outro código
  if (pendente) return <CodigoESenha email={email.trim()} aviso="Falta concluir o seu cadastro. Enviamos um código para" />

  const entrar = async (e: FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await login({ email: email.trim(), senha }, 'cidadao')
      navigate(destino, { replace: true })
    } catch (err) {
      const { status, data } = (err as { response?: { status?: number; data?: { codigo?: string } } })?.response ?? {}
      const codigo = data?.codigo
      if (status === 401) setErro(
        <>
          <p>E-mail ou senha incorretos.</p>
          <p className="mt-2">Ainda não se cadastrou como cidadão? A conta de servidor não vale aqui.</p>
          <Link to="/cidadao/cadastro" state={{ email: email.trim() }} className="btn-primary inline-block mt-3">Criar meu cadastro</Link>
        </>
      )
      else if (codigo === 'CADASTRO_PENDENTE') setPendente(true)
      else if (status === 403) setErro('Esta conta está bloqueada. Fale com a prefeitura.')
      else setErro('Não foi possível entrar agora. Tente novamente em instantes.')
      setEnviando(false)
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto items-start">
      <form onSubmit={entrar} className="card space-y-4">
        <h2 className="text-xl font-bold text-primary-900">Entrar</h2>
        {erro && <Aviso>{erro}</Aviso>}
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input id="email" type="email" required autoComplete="username" className="input !py-2.5" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <CampoSenha id="senha" nome="Senha" valor={senha} onMudar={setSenha} />
        <button className="btn-primary w-full !py-2.5 disabled:opacity-50" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
        <p className="text-sm"><Link className={LINK} to="/esqueci-senha">Esqueci a senha</Link></p>
      </form>
      <div className="card space-y-4">
        <h2 className="text-xl font-bold text-primary-900">Primeiro acesso</h2>
        <p className="text-slate-700">Com o cadastro você acompanha todos os seus pedidos em um só lugar e consulta o IPTU e os seus imóveis.</p>
        <Link to="/cidadao/cadastro" className="btn-secondary block text-center !py-2.5 !border-primary-700 !text-primary-800">Criar meu cadastro</Link>
        <p className="text-sm text-slate-600">Não quer se cadastrar? <Link className={LINK} to="/atendimento">Faça um pedido sem cadastro</Link>.</p>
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

/** Digitar o código que chegou por e-mail e escolher a senha, na mesma tela. */
function CodigoESenha({ email, aviso, servidor = false }: { email: string; aviso: string; servidor?: boolean }) {
  const [codigo, setCodigo] = useState('')
  const [senha, setSenha] = useState('')
  const [repetida, setRepetida] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [pronta, setPronta] = useState(false)
  const [espera, setEspera] = useState(60) // o servidor envia no máximo um código por minuto
  const [reenviado, setReenviado] = useState(false)

  useEffect(() => {
    if (!espera) return
    const t = setTimeout(() => setEspera(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [espera])

  const salvar = async (e: FormEvent) => {
    e.preventDefault()
    setErro('')
    if (senha !== repetida) return setErro('As duas senhas estão diferentes. Digite de novo.')
    setEnviando(true)
    try {
      await contaApi.definirSenha(email, codigo, senha, !servidor)
      setPronta(true)
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível salvar agora. Tente novamente em instantes.'))
    } finally {
      setEnviando(false)
    }
  }
  const reenviar = async () => {
    setErro('')
    try {
      await contaApi.pedirCodigo(email, !servidor)
      setCodigo('')
      setReenviado(true)
      setEspera(60)
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível enviar agora. Tente novamente em instantes.'))
    }
  }

  if (pronta) return (
    <Quadro titulo="Senha criada">
      <p className="text-slate-700">Agora é só entrar com o seu e-mail e a nova senha.</p>
      <Link to={servidor ? '/administracao' : '/cidadao'} className="btn-primary inline-block">Entrar</Link>
    </Quadro>
  )
  return (
    <Quadro titulo="Digite o código">
      <p className="text-slate-700 break-words">{aviso} <strong>{email}</strong>. O código vale por 15 minutos.</p>
      <form onSubmit={salvar} className="space-y-4">
        <div>
          <label className="label" htmlFor="codigo">Código de 6 números</label>
          <input id="codigo" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" title="6 números"
            className="input !py-2.5 !text-2xl font-bold tracking-[0.4em]" value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        </div>
        <CampoSenha id="senha" nome="Nova senha" valor={senha} onMudar={setSenha} nova />
        <ul className="text-sm grid sm:grid-cols-2 gap-1">
          {REGRAS.map(([nome, ok]) => (
            <li key={nome} className={`flex items-center gap-2 ${ok(senha) ? 'text-green-800' : 'text-slate-600'}`}>
              <Check size={16} className={ok(senha) ? '' : 'invisible'} /> {nome}
            </li>
          ))}
        </ul>
        <CampoSenha id="repetida" nome="Repetir a senha" valor={repetida} onMudar={setRepetida} nova />
        {repetida && !senha.startsWith(repetida) && <p className="text-sm text-red-700">As senhas estão diferentes.</p>}
        {erro && <Aviso>{erro}</Aviso>}
        <button className="btn-primary w-full !py-2.5 disabled:opacity-50" disabled={enviando || codigo.length < 6 || !repetida || !REGRAS.every(([, ok]) => ok(senha))}>{enviando ? 'Salvando...' : 'Criar senha'}</button>
      </form>
      <p className="text-sm text-slate-600">
        {reenviado && 'Pedimos outro código. Use sempre o mais recente. '}Não chegou? Veja a caixa de spam ou{' '}
        {espera ? `peça outro em ${espera} segundos.` : <button type="button" className={LINK} onClick={reenviar}>peça outro código</button>}
      </p>
    </Quadro>
  )
}

export function CadastroCidadao() {
  const emailDigitado = (useLocation().state as { email?: string } | null)?.email ?? ''
  const [form, setForm] = useState({ nome: '', cpf: '', dataNascimento: '', email: emailDigitado, telefone: '', aceite: false })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const campo = (nome: 'nome' | 'dataNascimento' | 'email' | 'telefone') => ({
    id: nome, className: 'input !py-2.5', value: form[nome],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [nome]: e.target.value })),
  })

  const cadastrar = async (e: FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await contaApi.cadastrar(form)
      setEnviado(true)
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível fazer o cadastro agora. Tente novamente em instantes.'))
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) return <CodigoESenha email={form.email.trim()} aviso="Enviamos um código para" />
  return (
    <Quadro titulo="Criar meu cadastro">
      <form onSubmit={cadastrar} className="space-y-4">
        <div><label className="label" htmlFor="nome">Nome completo *</label><input required maxLength={150} autoComplete="name" {...campo('nome')} /></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="cpf">CPF *</label>
            <input id="cpf" required inputMode="numeric" minLength={14} placeholder="000.000.000-00" className="input !py-2.5" value={form.cpf}
              onChange={e => setForm(f => ({ ...f, cpf: mascaraCpf(e.target.value) }))} />
          </div>
          <div><label className="label" htmlFor="dataNascimento">Data de nascimento *</label>
            <input required type="date" max={new Date().toLocaleDateString('sv-SE')} autoComplete="bday" {...campo('dataNascimento')} /></div>
          <div><label className="label" htmlFor="email">E-mail *</label><input required type="email" maxLength={200} autoComplete="email" {...campo('email')} /></div>
          <div><label className="label" htmlFor="telefone">Telefone</label><input type="tel" maxLength={30} autoComplete="tel" {...campo('telefone')} /></div>
        </div>
        <label className="flex items-start gap-2 text-sm text-slate-700">
          <input type="checkbox" required className="mt-1" checked={form.aceite} onChange={e => setForm(f => ({ ...f, aceite: e.target.checked }))} />
          <span>Li o <Link className={LINK} to="/privacidade" target="_blank">aviso de privacidade</Link> e quero criar a minha conta.</span>
        </label>
        {erro && <Aviso>{erro}</Aviso>}
        <button className="btn-primary w-full !py-2.5 disabled:opacity-50" disabled={enviando}>{enviando ? 'Enviando...' : 'Cadastrar'}</button>
        <p className="text-sm text-slate-600">Já tem conta? <Link className={LINK} to="/cidadao">Entrar</Link></p>
      </form>
    </Quadro>
  )
}

export function PedirCodigo({ servidor = false }: { servidor?: boolean }) {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const pedir = async (e: FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      await contaApi.pedirCodigo(email.trim(), !servidor)
      setEnviado(true)
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível enviar agora. Tente novamente em instantes.'))
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) return <CodigoESenha servidor={servidor} email={email.trim()} aviso="Se houver uma conta com este e-mail, o código chega em" />
  return (
    <Quadro titulo="Criar uma nova senha">
      <form onSubmit={pedir} className="space-y-4">
        <p className="text-slate-700">Informe o e-mail da sua conta de {servidor ? 'servidor' : 'cidadão'}. Vamos enviar um código para criar a senha.</p>
        <div>
          <label className="label" htmlFor="email">E-mail</label>
          <input id="email" type="email" required autoComplete="username" className="input !py-2.5" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        {erro && <Aviso>{erro}</Aviso>}
        <button className="btn-primary w-full !py-2.5 disabled:opacity-50" disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar código'}</button>
      </form>
    </Quadro>
  )
}
