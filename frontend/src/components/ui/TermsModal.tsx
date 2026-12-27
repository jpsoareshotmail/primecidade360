import { useEffect, useState } from 'react'
import { X, Shield, FileText } from 'lucide-react'

type Tab = 'termos' | 'privacidade'

interface TermsModalProps {
  open: boolean
  initialTab?: Tab
  onClose: () => void
}

export default function TermsModal({ open, initialTab = 'termos', onClose }: TermsModalProps) {
  const [currentTab, setCurrentTab] = useState<Tab>(initialTab)

  useEffect(() => { if (open) setCurrentTab(initialTab) }, [open, initialTab])

  // Fecha com Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  // Bloqueia scroll do body
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col animate-fadeIn">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Shield size={16} className="text-blue-700" />
            </div>
            <h2 className="font-bold text-slate-900 text-base">Documentos Legais</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1.5 transition-colors"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-6 flex-shrink-0">
          <button
            onClick={() => setCurrentTab('termos')}
            className={`flex items-center gap-1.5 px-1 py-3 text-sm font-semibold border-b-2 transition-colors mr-6 ${
              currentTab === 'termos'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText size={14} />
            Termos de Uso
          </button>
          <button
            onClick={() => setCurrentTab('privacidade')}
            className={`flex items-center gap-1.5 px-1 py-3 text-sm font-semibold border-b-2 transition-colors ${
              currentTab === 'privacidade'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Shield size={14} />
            Privacidade & LGPD
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 px-6 py-5 text-sm text-slate-600 leading-relaxed space-y-4">
          {currentTab === 'termos' ? <TermosDeUso /> : <PoliticaPrivacidade />}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold bg-blue-700 text-white rounded-xl hover:bg-blue-800 transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 200ms ease-out forwards; }
      `}</style>
    </div>
  )
}

// ── TERMOS DE USO ──────────────────────────────────────────────
function TermosDeUso() {
  return (
    <>
      <p className="text-xs text-slate-400">Última atualização: 01 de maio de 2026 · Versão 1.0</p>

      <Section title="1. Aceitação dos Termos">
        Ao criar uma conta e utilizar a plataforma Cidade360, o usuário declara ter lido, compreendido
        e aceito integralmente os presentes Termos de Uso. Caso não concorde com qualquer disposição,
        não deverá utilizar os serviços.
      </Section>

      <Section title="2. Descrição do Serviço">
        O Cidade360 é uma plataforma de gestão municipal inteligente desenvolvida pela
        <strong> Primety Inovações Tecnológicas</strong>, que oferece ferramentas de
        monitoramento de indicadores, gestão de obras, transparência pública, registro de
        denúncias e outros serviços voltados à administração municipal.
      </Section>

      <Section title="3. Elegibilidade e Cadastro">
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>O uso da plataforma é restrito a entidades municipais e seus representantes legais.</li>
          <li>O responsável pelo cadastro declara ter poderes para vincular o município.</li>
          <li>As informações fornecidas devem ser verdadeiras, completas e atualizadas.</li>
          <li>Cada município poderá ter apenas um cadastro ativo na plataforma.</li>
        </ul>
      </Section>

      <Section title="4. Responsabilidades do Usuário">
        O usuário é integralmente responsável por:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Manter a confidencialidade de suas credenciais de acesso.</li>
          <li>Todas as ações realizadas em sua conta.</li>
          <li>Garantir que os dados inseridos são precisos e não violam direitos de terceiros.</li>
          <li>Usar a plataforma em conformidade com a legislação brasileira vigente.</li>
        </ul>
      </Section>

      <Section title="5. Uso Permitido e Proibições">
        É expressamente proibido:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Utilizar a plataforma para fins ilícitos ou contrários à ética pública.</li>
          <li>Compartilhar credenciais de acesso com pessoas não autorizadas.</li>
          <li>Tentar obter acesso não autorizado a sistemas ou dados de outros municípios.</li>
          <li>Inserir dados falsos, enganosos ou que possam prejudicar terceiros.</li>
          <li>Realizar engenharia reversa ou qualquer forma de extração de código-fonte.</li>
        </ul>
      </Section>

      <Section title="6. Propriedade Intelectual">
        Todo o conteúdo, tecnologia, marcas, logos e funcionalidades da plataforma são de
        propriedade exclusiva da Primety Inovações Tecnológicas, protegidos pela legislação
        brasileira de propriedade intelectual. Os dados inseridos pelo município permanecem
        de propriedade do próprio município.
      </Section>

      <Section title="7. Disponibilidade e Atualizações">
        A Primety se compromete a manter a plataforma disponível com uptime mínimo de 99,5%
        mensal, exceto em casos de manutenção programada com aviso prévio de 24 horas.
        Funcionalidades poderão ser alteradas ou adicionadas sem aviso prévio, visando sempre
        a melhoria do serviço.
      </Section>

      <Section title="8. Rescisão">
        A Primety reserva-se o direito de suspender ou encerrar o acesso de qualquer usuário
        que viole estes Termos, sem necessidade de notificação prévia, nos casos de uso
        fraudulento ou que cause dano à plataforma ou a terceiros.
      </Section>

      <Section title="9. Limitação de Responsabilidade">
        A Primety não se responsabiliza por danos indiretos, incidentais ou consequentes
        decorrentes do uso ou impossibilidade de uso da plataforma, incluindo perda de dados
        por falha do usuário em realizar backups próprios.
      </Section>

      <Section title="10. Lei Aplicável e Foro">
        Estes Termos são regidos pelas leis da República Federativa do Brasil. Fica eleito
        o foro da Comarca de São Paulo/SP para dirimir quaisquer controvérsias.
      </Section>
    </>
  )
}

// ── POLÍTICA DE PRIVACIDADE & LGPD ────────────────────────────
function PoliticaPrivacidade() {
  return (
    <>
      <p className="text-xs text-slate-400">Última atualização: 01 de maio de 2026 · Versão 1.0 · Em conformidade com a Lei nº 13.709/2018 (LGPD)</p>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <p className="text-blue-800 font-semibold text-xs uppercase tracking-wide mb-1">Conformidade com a LGPD</p>
        <p className="text-blue-700 text-sm">
          A Primety Inovações Tecnológicas está em plena conformidade com a
          <strong> Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD)</strong>.
          Todos os dados pessoais são tratados com base em fundamentos legais claros,
          com transparência e respeito aos direitos dos titulares.
        </p>
      </div>

      <Section title="1. Controlador dos Dados">
        <strong>Primety Inovações Tecnológicas</strong><br />
        Responsável pelo tratamento dos dados pessoais coletados na plataforma Cidade360.<br />
        Contato do Encarregado (DPO): <span className="text-blue-700">contato@primety.com.br</span>
      </Section>

      <Section title="2. Dados Coletados">
        Coletamos as seguintes categorias de dados:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li><strong>Dados cadastrais:</strong> nome, e-mail, telefone, cargo, CNPJ do município.</li>
          <li><strong>Dados de acesso:</strong> endereço IP, logs de acesso, dispositivo e navegador.</li>
          <li><strong>Dados municipais:</strong> indicadores, obras, contratos e informações inseridas pela prefeitura.</li>
          <li><strong>Dados de cidadãos:</strong> nome e e-mail de denunciantes, fornecidos voluntariamente.</li>
        </ul>
      </Section>

      <Section title="3. Finalidade do Tratamento">
        Os dados são tratados exclusivamente para:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Prestação dos serviços contratados de gestão municipal.</li>
          <li>Comunicação sobre atualizações, manutenções e funcionalidades.</li>
          <li>Cumprimento de obrigações legais e regulatórias.</li>
          <li>Melhoria contínua da plataforma por meio de análises agregadas e anonimizadas.</li>
          <li>Segurança da informação e prevenção a fraudes.</li>
        </ul>
      </Section>

      <Section title="4. Base Legal (LGPD — Art. 7º e 11)">
        O tratamento de dados fundamenta-se nas seguintes bases legais da LGPD:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li><strong>Execução de contrato</strong> (Art. 7º, V) — para prestação dos serviços.</li>
          <li><strong>Legítimo interesse</strong> (Art. 7º, IX) — para segurança e melhoria dos serviços.</li>
          <li><strong>Cumprimento de obrigação legal</strong> (Art. 7º, II) — quando exigido por lei.</li>
          <li><strong>Consentimento</strong> (Art. 7º, I) — para comunicações de marketing, quando aplicável.</li>
        </ul>
      </Section>

      <Section title="5. Compartilhamento de Dados">
        Seus dados <strong>não são vendidos</strong> a terceiros. Poderão ser compartilhados apenas:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li>Com provedores de infraestrutura (servidores em nuvem no Brasil).</li>
          <li>Com autoridades públicas, quando exigido por lei ou ordem judicial.</li>
          <li>Com parceiros técnicos sob acordos de confidencialidade e DPA.</li>
        </ul>
      </Section>

      <Section title="6. Armazenamento e Segurança">
        <ul className="list-disc list-inside space-y-1">
          <li>Dados armazenados em servidores localizados no Brasil.</li>
          <li>Criptografia em trânsito (TLS 1.3) e em repouso (AES-256).</li>
          <li>Acesso restrito por controle de perfis e autenticação multifator.</li>
          <li>Backups automáticos diários com retenção de 90 dias.</li>
          <li>Monitoramento contínuo contra acessos não autorizados.</li>
        </ul>
      </Section>

      <Section title="7. Direitos dos Titulares (LGPD — Art. 18)">
        Você tem direito a:
        <ul className="list-disc list-inside space-y-1 mt-1">
          <li><strong>Confirmação e acesso</strong> — saber quais dados temos sobre você.</li>
          <li><strong>Correção</strong> — atualizar dados incompletos ou desatualizados.</li>
          <li><strong>Anonimização ou eliminação</strong> — de dados desnecessários ou excessivos.</li>
          <li><strong>Portabilidade</strong> — receber seus dados em formato estruturado.</li>
          <li><strong>Revogação do consentimento</strong> — a qualquer momento, sem prejuízo.</li>
          <li><strong>Oposição</strong> — ao tratamento realizado com base em legítimo interesse.</li>
        </ul>
        Para exercer seus direitos, entre em contato com nosso DPO: <span className="text-blue-700">contato@primety.com.br</span>
      </Section>

      <Section title="8. Retenção e Exclusão de Dados">
        Os dados são retidos pelo tempo necessário à prestação dos serviços ou conforme
        exigido por lei. Após o encerramento do contrato, os dados são anonimizados ou
        excluídos em até <strong>90 dias</strong>, salvo obrigação legal de retenção.
      </Section>

      <Section title="9. Cookies e Rastreamento">
        Utilizamos cookies essenciais para o funcionamento da plataforma e cookies analíticos
        (anonimizados) para melhoria dos serviços. Não utilizamos cookies de rastreamento
        para fins publicitários.
      </Section>

      <Section title="10. Alterações nesta Política">
        Esta Política poderá ser atualizada periodicamente. Notificaremos os usuários sobre
        mudanças relevantes por e-mail com antecedência mínima de 15 dias.
      </Section>

      <Section title="11. Contato e DPO">
        Para dúvidas, solicitações ou reclamações relacionadas à privacidade:<br />
        <span className="text-blue-700">contato@primety.com.br</span><br />
        Também é possível contatar a <strong>Autoridade Nacional de Proteção de Dados (ANPD)</strong> em
        <span className="text-blue-700"> gov.br/anpd</span>.
      </Section>
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-bold text-slate-800 mb-1.5">{title}</h3>
      <div className="text-slate-600 text-sm leading-relaxed">{children}</div>
    </div>
  )
}
