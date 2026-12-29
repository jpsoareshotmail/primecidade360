import { Calendar, Tag, Newspaper } from 'lucide-react'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ErroCarregamento from '../components/ui/ErroCarregamento'
import NoticiaModal from '../components/ui/NoticiaModal'
import { useNoticias } from '../hooks/useApi'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { NoticiaResponse } from '../types'

const CATEGORY_COLORS: Record<string, string> = {
  'Saúde': 'bg-red-100 text-red-700',
  'Educação': 'bg-blue-100 text-blue-700',
  'Segurança': 'bg-amber-100 text-amber-700',
  'Meio Ambiente': 'bg-green-100 text-green-700',
  'Finanças': 'bg-emerald-100 text-emerald-700',
  'Infraestrutura': 'bg-violet-100 text-violet-700',
}

export default function Noticias() {
  const { data: noticias, isLoading, isError, refetch } = useNoticias()
  const [escolhida, setSelected] = useState<NoticiaResponse | null | undefined>()
  // O link da busca já abre a notícia
  const [params] = useSearchParams()
  const selected = escolhida === undefined ? noticias?.find(n => n.id === params.get('id')) : escolhida

  if (isLoading) return <LoadingSpinner size="lg" />
  if (isError) return <ErroCarregamento onRetry={refetch} />

  const lista = noticias || []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{lista.length} notícia(s) publicada(s)</p>
      </div>

      {lista.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Newspaper size={48} className="mx-auto mb-3 opacity-20" />
          <p>Nenhuma notícia publicada</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {lista.map(noticia => (
            <div
              key={noticia.id}
              className="card cursor-pointer hover:shadow-card-hover transition-shadow duration-200 flex flex-col"
              onClick={() => setSelected(noticia)}
            >
              {noticia.imagemUrl
                ? <img src={noticia.imagemUrl} alt="" loading="lazy" className="h-40 w-full object-cover rounded-lg mb-4" />
                : <div className="h-40 rounded-lg mb-4 flex items-center justify-center bg-primary-50"><Newspaper size={32} className="text-primary-300" /></div>}

              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[noticia.categoria] || 'bg-slate-100 text-slate-600'}`}>
                  <Tag size={10} className="inline mr-1" />
                  {noticia.categoria}
                </span>
              </div>

              <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-2 line-clamp-3 flex-1">
                {noticia.titulo}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 mb-3">{noticia.resumo}</p>

              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-auto">
                <Calendar size={12} />
                {new Date(noticia.dataPublicacao).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && <NoticiaModal noticia={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
