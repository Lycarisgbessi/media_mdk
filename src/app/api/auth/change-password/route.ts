// =====================================================================
// POST /api/auth/change-password — changement du mot de passe personnel
// Body : { currentPassword, newPassword } (session obligatoire)
// =====================================================================

import { z } from 'zod'
import { db } from '@/lib/db'
import { verifyPassword, hashPassword, logAudit } from '@/lib/auth'
import { apiError, jsonOk, readJson, parseWith, getOptionalUser } from '../../_lib/media-helpers'

export const dynamic = 'force-dynamic'

const schema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe actuel requis'),
  newPassword: z
    .string()
    .min(8, 'Le nouveau mot de passe doit comporter au moins 8 caractères')
    .max(200, 'Mot de passe trop long (200 caractères maximum)'),
})

export async function POST(request: Request) {
  const user = await getOptionalUser()
  if (!user) return apiError('Non authentifié', 401)

  const body = await readJson(request)
  if (!body) return apiError('Corps de requête invalide', 400)
  const parsed = parseWith(schema, body)
  if (parsed.error) return parsed.error
  const { currentPassword, newPassword } = parsed.data

  const row = await db.user.findUnique({
    where: { id: user.id },
    select: { id: true, passwordHash: true },
  })
  if (!row) return apiError('Compte introuvable', 404)

  // Le mot de passe actuel est obligatoire : évite le détournement d'une
  // session oubliée pour verrouiller le propriétaire du compte.
  if (!verifyPassword(currentPassword, row.passwordHash)) {
    return apiError('Mot de passe actuel incorrect', 400)
  }
  if (verifyPassword(newPassword, row.passwordHash)) {
    return apiError('Le nouveau mot de passe doit être différent de l’actuel', 400)
  }

  await db.user.update({
    where: { id: row.id },
    data: { passwordHash: hashPassword(newPassword), sessionsRevokedAt: new Date() },
  })
  await logAudit(user, 'update', 'user_password', row.id, {})

  return jsonOk({ ok: true })
}
