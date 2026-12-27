import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Slide {
  image: string
  title: string
  subtitle: string
}

interface CarouselProps {
  slides: Slide[]
  autoPlayMs?: number
}

export default function Carousel({ slides, autoPlayMs = 4000 }: CarouselProps) {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function goTo(index: number) {
    if (animating) return
    setAnimating(true)
    setCurrent(index)
    setTimeout(() => setAnimating(false), 700)
  }

  function next() { goTo((current + 1) % slides.length) }
  function prev() { goTo((current - 1 + slides.length) % slides.length) }

  function resetInterval() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % slides.length)
    }, autoPlayMs)
  }

  useEffect(() => {
    resetInterval()
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length, autoPlayMs])

  function handlePrev() { prev(); resetInterval() }
  function handleNext() { next(); resetInterval() }
  function handleDot(i: number) { goTo(i); resetInterval() }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-2xl bg-slate-900" style={{ aspectRatio: '16/7' }}>

      {/* Slides — cross-fade */}
      {slides.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            opacity: i === current ? 1 : 0,
            transition: 'opacity 700ms ease-in-out',
            pointerEvents: i === current ? 'auto' : 'none',
          }}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
            loading={i === 0 ? 'eager' : 'lazy'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 text-white">
            <p className="text-xs sm:text-sm font-semibold text-emerald-400 uppercase tracking-widest mb-1">
              Cidade360
            </p>
            <h3 className="text-xl sm:text-3xl font-extrabold leading-tight mb-1 drop-shadow">
              {slide.title}
            </h3>
            <p className="text-sm sm:text-base text-white/80 drop-shadow">
              {slide.subtitle}
            </p>
          </div>
        </div>
      ))}

      {/* Prev / Next */}
      <button
        onClick={handlePrev}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/60 text-white rounded-full p-2.5 transition-all backdrop-blur-sm"
        aria-label="Anterior"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/60 text-white rounded-full p-2.5 transition-all backdrop-blur-sm"
        aria-label="Próximo"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-2 items-center">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => handleDot(i)}
            aria-label={`Slide ${i + 1}`}
            style={{ transition: 'all 300ms ease' }}
            className={`rounded-full ${
              i === current ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>

      {/* Progress bar — reinicia a cada slide */}
      <div className="absolute bottom-0 left-0 right-0 z-20 h-0.5 bg-white/20 overflow-hidden">
        <div
          key={`progress-${current}`}
          className="h-full bg-emerald-400"
          style={{ animation: `carouselProgress ${autoPlayMs}ms linear forwards` }}
        />
      </div>

      <style>{`
        @keyframes carouselProgress {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>
    </div>
  )
}
