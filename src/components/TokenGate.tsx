import { KeyRound, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { setToken, verifyToken } from '../lib/api'
import type { CreditsInfo } from '../lib/api'

export default function TokenGate({
  onSubmit,
}: {
  onSubmit: (credits: CreditsInfo | null) => void
}) {
  const [value, setValue] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || checking) return

    setChecking(true)
    setError(null)

    const result = await verifyToken(trimmed)

    setChecking(false)

    if (!result.valid) {
      setError(result.error)
      return
    }

    setToken(trimmed)
    onSubmit(result.credits)
  }

  return (
    <div className="flex h-screen flex-1 flex-col items-center justify-center bg-white px-4 dark:bg-neutral-900">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
        <KeyRound className="h-6 w-6" />
      </div>
      <h1 className="mt-6 text-2xl font-semibold text-neutral-800 dark:text-neutral-100">
        Insira seu token de acesso
      </h1>
      <p className="mt-2 max-w-sm text-center text-sm text-neutral-500 dark:text-neutral-400">
        Você recebeu esse token por e-mail após confirmar o pagamento do seu plano.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 w-full max-w-sm">
        <input
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            if (error) setError(null)
          }}
          placeholder="Cole seu token aqui"
          className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:border-neutral-700 dark:text-neutral-100"
        />
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={!value.trim() || checking}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-sm font-medium text-white transition-opacity hover:bg-orange-600 disabled:opacity-40"
        >
          {checking && <Loader2 className="h-4 w-4 animate-spin" />}
          {checking ? 'Verificando...' : 'Continuar'}
        </button>
      </form>
    </div>
  )
}
