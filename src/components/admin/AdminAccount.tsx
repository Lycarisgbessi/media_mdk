'use client'

// AdminAccount — section « Mon compte » : changement du mot de passe
// personnel, accessible à tous les rôles du staff.

import { FormEvent, useState } from 'react'
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api } from '@/lib/api-client'
import { useAppStore } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { errMessage, PageHeader, SectionCard } from './admin-ui'

export default function AdminAccount() {
  const session = useAppStore((s) => s.session)
  const setSession = useAppStore((s) => s.setSession)
  const { toast } = useToast()

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (busy) return
    if (next.length < 8) {
      setError('Le nouveau mot de passe doit comporter au moins 8 caractères.')
      return
    }
    if (next !== confirm) {
      setError('La confirmation ne correspond pas au nouveau mot de passe.')
      return
    }
    setBusy(true)
    try {
      await api.post('/api/auth/change-password', { currentPassword: current, newPassword: next })
      // Sécurité : toutes les sessions de ce compte viennent d'être révoquées
      // côté serveur — on purge le cookie local et on retourne à la connexion.
      try {
        await api.post('/api/auth/logout')
      } catch {
        // la session est déjà invalide
      }
      setSession(null)
      toast({
        title: 'Mot de passe modifié',
        description: 'Vos sessions ont été déconnectées. Reconnectez-vous avec le nouveau mot de passe.',
      })
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (err) {
      setError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon compte"
        description="Gérez vos informations personnelles de connexion."
      />

      <div className="mx-auto max-w-xl space-y-4">
        <SectionCard contentClassName="p-5">
          <div className="flex items-center gap-3 border-b pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-marque text-base font-black uppercase text-white">
              {(session?.firstName?.[0] ?? '?') + (session?.lastName?.[0] ?? '')}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">
                {session?.firstName} {session?.lastName}
              </p>
              <p className="truncate text-sm text-muted-foreground">{session?.email}</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pwd-current">Mot de passe actuel</Label>
              <div className="relative">
                <Input
                  id="pwd-current"
                  type={show ? 'text' : 'password'}
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={show ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pwd-next">Nouveau mot de passe</Label>
              <Input
                id="pwd-next"
                type={show ? 'text' : 'password'}
                value={next}
                onChange={(e) => setNext(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
              <p className="text-xs text-muted-foreground">8 caractères minimum.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pwd-confirm">Confirmer le nouveau mot de passe</Label>
              <Input
                id="pwd-confirm"
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
            </div>

            {error ? (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <Button type="submit" disabled={busy} className="min-h-[44px] w-full sm:w-auto">
              {busy ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="mr-1.5 h-4 w-4" aria-hidden="true" />
              )}
              {busy ? 'Modification…' : 'Changer mon mot de passe'}
            </Button>
          </form>
        </SectionCard>
      </div>
    </div>
  )
}
