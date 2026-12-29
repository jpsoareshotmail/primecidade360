import { Link } from 'react-router-dom'
import { useCidade } from '../context/CidadeContext'

export default function Privacidade() {
  const c = useCidade()
  const partes: [string, string][] = [
    ['Que dados usamos', 'No cadastro: nome, CPF, data de nascimento, e-mail e telefone. Nos pedidos: o que você escreve e os arquivos que envia. No chat: as mensagens trocadas com a prefeitura. Também registramos data, endereço de rede e navegador no aceite deste aviso.'],
    ['Para que usamos', 'Para identificar você, responder aos seus pedidos, avisar por e-mail e mostrar os seus impostos e imóveis. Os dados não são vendidos nem usados em propaganda.'],
    ['Quem vê', `Os servidores da Prefeitura de ${c.nome} que cuidam do atendimento e a empresa que mantém o sistema, Primety Tecnologia, em nome da prefeitura.`],
    ['Denúncia anônima', 'Quando você marca a opção de anonimato na ouvidoria, o pedido não guarda o seu nome, contato nem conta.'],
    ...(c.assistente ? [['Assistente do site', 'As perguntas feitas ao assistente são respondidas por inteligência artificial, pelo IA Cidadão. Enviamos a conversa, sem os dados da sua conta. CPF e CNPJ digitados são retirados antes do envio. Não escreva senhas nem dados de saúde.'] as [string, string]] : []),
    ['Seus direitos', 'Você pode pedir acesso, correção ou exclusão dos seus dados, como prevê a Lei Geral de Proteção de Dados (Lei 13.709/2018). Alguns registros precisam ser mantidos por obrigação legal.'],
  ]
  return (
    <div className="card max-w-3xl mx-auto space-y-6">
      {partes.map(([titulo, texto]) => <section key={titulo}><h2 className="text-lg font-bold text-primary-900">{titulo}</h2><p className="text-slate-700 mt-1">{texto}</p></section>)}
      <p className="text-slate-700">Para fazer um pedido sobre os seus dados, use a <Link className="underline text-primary-700" to="/atendimento?tipo=OUVIDORIA">ouvidoria</Link>.</p>
    </div>
  )
}
