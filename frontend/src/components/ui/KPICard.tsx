import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { ReactNode } from 'react'

interface KPICardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: ReactNode
  iconBg?: string
  trend?: number | null
  trendLabel?: string
  color?: string
}

export default function KPICard({ title, value, subtitle, icon, iconBg = 'bg-primary-100', trend, trendLabel, color = 'text-primary-800' }: KPICardProps) {
  const trendPositive = trend !== undefined && trend !== null && trend > 0
  const trendNegative = trend !== undefined && trend !== null && trend < 0

  return (
    <div className="card flex flex-col gap-3 hover:shadow-card-hover transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className={`${iconBg} p-2.5 rounded-lg`}>
          {icon}
        </div>
        {trend !== undefined && trend !== null && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
            trendPositive ? 'bg-green-50 text-green-700' :
            trendNegative ? 'bg-red-50 text-red-600' :
            'bg-slate-50 text-slate-500'
          }`}>
            {trendPositive ? <TrendingUp size={12} /> : trendNegative ? <TrendingDown size={12} /> : <Minus size={12} />}
            {Math.abs(trend).toFixed(1)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className={`text-2xl font-bold ${color} mt-0.5`}>{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        {trendLabel && <p className="text-xs text-slate-400 mt-1">{trendLabel}</p>}
      </div>
    </div>
  )
}
