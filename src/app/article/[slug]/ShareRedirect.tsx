'use client'

import { useEffect } from 'react'

/**
 * Pose la vue « article » dans la session du site puis renvoie vers
 * l'application (SPA mono-page sur « / »). L'utilisateur atterrit
 * directement sur l'article partagé.
 */
export default function ShareRedirect({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      sessionStorage.setItem('media-view', JSON.stringify({ name: 'article', slug }))
    } catch {
      // stockage indisponible : simple navigation d'accueil
    }
    window.location.replace('/')
  }, [slug])

  return null
}
