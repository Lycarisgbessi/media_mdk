// =====================================================================
// /api/files/<nom> — sert les fichiers téléversés via /api/upload
// Lecture depuis la base (model StoredFile) — compatible serverless.
// Le Content-Type vient de la base ; le nom reste validé (liste fermée).
// =====================================================================

import { db } from '@/lib/db'
import { apiError, notFound } from '../../_lib/helpers'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const EXT_TYPE: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
}

// Noms générés par /api/upload uniquement : alphanumériques, point, tiret.
const NAME_RE = /^[a-z0-9][a-z0-9._-]{0,150}$/i

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params

  if (!NAME_RE.test(name) || name.includes('..')) {
    return apiError('Nom de fichier invalide', 400)
  }

  const type = EXT_TYPE[name.split('.').pop()?.toLowerCase() ?? '']
  if (!type) return apiError('Type de fichier non pris en charge', 400)

  const row = await db.storedFile.findUnique({ where: { name } })
  if (!row) return notFound('Fichier introuvable')

  // Copie dans un Uint8Array standard (BodyInit sûr côté TypeScript).
  const stored = Buffer.from(row.data)
  const bytes = new Uint8Array(stored.byteLength)
  bytes.set(stored)
  return new Response(bytes, {
    headers: {
      'Content-Type': row.mime || type,
      'Content-Length': String(stored.byteLength),
      // Noms uniques à vie → cache agressif sans risque.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
