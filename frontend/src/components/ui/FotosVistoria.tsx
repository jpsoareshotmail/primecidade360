import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'

/** As fotos exigem login, então são buscadas com o token em vez de um endereço direto. */
function Foto({ url, numero }: { url: string; numero: number }) {
  const { data, isError } = useQuery({
    queryKey: ['foto-vistoria', url], staleTime: Infinity,
    queryFn: async () => (await api.get<Blob>(url, { responseType: 'blob' })).data,
  })
  const [src, setSrc] = useState('')
  useEffect(() => {
    if (!data) return
    const endereco = URL.createObjectURL(data)
    setSrc(endereco)
    return () => URL.revokeObjectURL(endereco)
  }, [data])
  if (isError) return <p className="text-sm text-red-700">A foto {numero} não abriu.</p>
  if (!src) return <div className="aspect-[4/3] bg-slate-100 rounded-lg" />
  return <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Foto ${numero} da vistoria`} className="aspect-[4/3] w-full object-cover rounded-lg" /></a>
}

export default function FotosVistoria({ base, fotos }: { base: string; fotos: string[] }) {
  if (!fotos.length) return null
  return <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{fotos.map((f, i) => <Foto key={f} url={`${base}/fotos/${f}`} numero={i + 1} />)}</div>
}
