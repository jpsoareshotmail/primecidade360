import { useCidade } from '../../context/CidadeContext'
import { useState, useEffect, Fragment } from 'react'
import { X, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { FieldDef } from '../../types'
import ModuloCrud from './ModuloCrud'
import ResumoArea from './ResumoArea'
import { moduloApi } from '../../services/api'

export interface SectorConfig {
  slug: string
  title: string
  subtitle: string
  description: string
  icon: LucideIcon
  stats?: { value: string; label: string; sub?: string }[]
  features: { icon: LucideIcon; title: string; desc: string; slug?: string; fields?: FieldDef[] }[]
  dynamicStats?: { label: string; slug: string; unit?: string; sub?: string }[]
  indicators: string[]
}

/** Todas as secretarias usam a cor institucional; o ícone e o nome as distinguem. */
const ACENTO = { cor: 'text-primary-700', fundo: 'bg-primary-50' }

interface Props {
  cfg: SectorConfig
}

type ActiveFeature = SectorConfig['features'][0]

export default function AppModulePage({ cfg }: Props) {
  const municipioId = useCidade().municipioId

  const [aberta, setAberta] = useState<ActiveFeature | null>(null)
  const [crudAberto, setCrudAberto] = useState<ActiveFeature | null>(null)
  const [stats, setStats] = useState<Record<string, number>>({})

  const ModIcon = cfg.icon

  useEffect(() => {
    moduloApi.stats(municipioId, cfg.slug).then(setStats)
  }, [municipioId, cfg.slug])

  const handleFeatureClick = (f: ActiveFeature) => {
    if (f.fields?.length) {
      setCrudAberto(f)
    } else {
      setAberta(f)
    }
  }

  const bannerStats = cfg.dynamicStats
    ? cfg.dynamicStats.map(ds => ({
        label: ds.label,
        value: String(stats[ds.slug] ?? 0),
        sub: ds.sub,
      }))
    : (cfg.stats ?? [])

  // ── CRUD full page ───────────────────────────────────────────
  if (crudAberto) {
    return (
      <ModuloCrud
        modulo={cfg.slug}
        funcionalidade={crudAberto.slug!}
        titulo={crudAberto.title}
        accentColor={ACENTO.cor}
        accentBg={ACENTO.fundo}
        fields={crudAberto.fields!}
        icon={crudAberto.icon}
        onClose={() => {
          setCrudAberto(null)
          // refresh stats after closing
          moduloApi.stats(municipioId, cfg.slug).then(setStats)
        }}
      />
    )
  }

  return (
    <div className="space-y-5">

      {/* ── Banner com KPIs ── */}
      <ResumoArea icone={ModIcon} titulo={cfg.subtitle} descricao={cfg.description} numeros={bannerStats} />

      {/* ── Grid de subfuncionalidades ── */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Serviços da área</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cfg.features.map(f => {
            const FIcon = f.icon
            const hasCrud = Boolean(f.fields?.length)
            return (
              <button
                key={f.title}
                onClick={() => handleFeatureClick(f)}
                className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-primary-600 transition-all duration-150 group cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-xl ${ACENTO.fundo} flex items-center justify-center mb-3 `}>
                  <FIcon size={18} className={ACENTO.cor} />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1.5">{f.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{f.desc}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  {hasCrud ? (
                    <>
                      <ArrowRight size={11} className={ACENTO.cor} />
                      <span className={`text-[11px] ${ACENTO.cor} font-medium`}>
                        {f.slug && stats[f.slug] !== undefined
                          ? `${stats[f.slug]} registro${stats[f.slug] !== 1 ? 's' : ''}`
                          : 'Acessar'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Clock size={11} className="text-amber-400" />
                      <span className="text-[11px] text-amber-600 font-medium">Em desenvolvimento</span>
                    </>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Indicadores monitorados ── */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className={`w-6 h-6 rounded-lg ${ACENTO.fundo} flex items-center justify-center`}>
            <CheckCircle size={13} className={ACENTO.cor} />
          </div>
          <h2 className="text-sm font-semibold text-slate-700">Indicadores monitorados</h2>
          <span className="ml-auto text-xs text-slate-400">{cfg.indicators.length} indicadores</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {cfg.indicators.map(ind => (
            <div key={ind} className="flex items-start gap-2.5">
              <CheckCircle size={13} className={`${ACENTO.cor} mt-0.5 flex-shrink-0`} />
              <span className="text-sm text-slate-600 leading-snug">{ind}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Modal "Em desenvolvimento" ── */}
      {aberta && (
        <Fragment>
          <div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setAberta(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${ACENTO.fundo} flex items-center justify-center flex-shrink-0`}>
                  <aberta.icon size={22} className={ACENTO.cor} />
                </div>
                <button onClick={() => setAberta(null)} className="text-slate-400 hover:text-slate-600 mt-1 transition-colors">
                  <X size={18} />
                </button>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-2 leading-snug pr-4">{aberta.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">{aberta.desc}</p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <Clock size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Em desenvolvimento</p>
                  <p className="text-xs text-amber-600 mt-0.5 leading-relaxed">
                    Esta subfuncionalidade será disponibilizada nas próximas atualizações do Cidade360.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Fragment>
      )}
    </div>
  )
}
