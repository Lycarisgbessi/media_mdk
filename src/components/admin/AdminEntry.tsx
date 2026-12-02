'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api-client'
import { useAppStore } from '@/lib/store'
import AdminShell from './AdminShell'
import { LoginView } from '@/components/public/LoginView'

/**
 * Point d'entrée de l'espace rédaction (route /admin) :
 * session active → tableau de bord, sinon écran de connexion.
 * Le site public ne référence plus cet espace : il n'est accessible
 * que par cette URL dédiée (non indexée).
 */
export default function AdminEntry() {
  const session = useAppStore((s) => s.session)
  const setSession = useAppStore((s) => s.setSession)
  const setSessionLoaded = useAppStore((s) => s.setSessionLoaded)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    // Purge toute vue pro persistée : /admin gère seul son affichage.
    try {
      sessionStorage.removeItem('media-view')
    } catch {
      // stockage indisponible
    }
    api
      .get<{ user: import('@/lib/types').UserPayload | null }>('/api/auth/me')
      .then((res) => {
        setSession(res.user)
        setSessionLoaded(true)
        setLoaded(true)
      })
      .catch(() => {
        setSession(null)
        setSessionLoaded(true)
        setLoaded(true)
      })
  }, [setSession, setSessionLoaded])

  // Connexion effectuée sur cette page : AdminShell exige un indicateur de
  // session chargée — on le synchronise dès qu'une session apparaît.
  useEffect(() => {
    if (session) setSessionLoaded(true)
  }, [session, setSessionLoaded])

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-xl bg-marque text-xl font-black text-white">
            M
          </div>
          <p className="text-sm text-muted-foreground">Chargement de l&apos;espace rédaction…</p>
        </div>
      </div>
    )
  }

  return session ? <AdminShell /> : <LoginView embedded />
}
