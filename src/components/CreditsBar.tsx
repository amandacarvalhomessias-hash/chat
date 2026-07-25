import type { CreditsInfo } from '../lib/api'

export default function CreditsBar({ credits }: { credits: CreditsInfo }) {
  const used = Math.max(0, credits.total - credits.remaining)
  const percentUsed = credits.total > 0 ? Math.min(100, (used / credits.total) * 100) : 100
  const isLow = percentUsed >= 90

  return (
    <div className="px-3 pb-3">
      <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
        <span>Créditos usados</span>
        <span>
          {used.toLocaleString('pt-BR')} / {credits.total.toLocaleString('pt-BR')}
        </span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isLow ? 'bg-red-500' : 'bg-orange-500'
          }`}
          style={{ width: `${percentUsed}%` }}
        />
      </div>
    </div>
  )
}
