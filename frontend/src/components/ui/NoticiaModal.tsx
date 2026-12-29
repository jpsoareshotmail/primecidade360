import type { NoticiaResponse } from '../../types'

export const dataNoticia = (n: NoticiaResponse) =>
  new Date(n.dataPublicacao).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

export default function NoticiaModal({ noticia, onClose }: { noticia: NoticiaResponse; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={noticia.titulo} onClick={e => e.stopPropagation()}
        className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6">
        {noticia.imagemUrl && (
          <figure className="-mx-6 -mt-6 mb-5">
            <img src={noticia.imagemUrl} alt="" className="w-full h-56 sm:h-72 object-cover" />
            {noticia.imagemCredito && <figcaption className="text-xs text-slate-600 px-6 pt-2">Foto: {noticia.imagemCredito}</figcaption>}
          </figure>
        )}
        <p className="text-xs text-slate-600">{noticia.categoria} · {dataNoticia(noticia)}</p>
        <h2 className="text-xl font-bold text-primary-900 mt-1 mb-3">{noticia.titulo}</h2>
        {noticia.resumo && <p className="text-slate-600 font-medium mb-4">{noticia.resumo}</p>}
        <p className="text-slate-700 leading-relaxed whitespace-pre-line break-words">{noticia.conteudo}</p>
        <button onClick={onClose} autoFocus className="btn-secondary mt-6">Fechar</button>
      </div>
    </div>
  )
}
