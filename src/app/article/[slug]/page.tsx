import type { Metadata } from 'next'
import Link from 'next/link'
import { db } from '@/lib/db'
import ShareRedirect from './ShareRedirect'

// =====================================================================
// /article/<slug> — URL canonique de partage d'un article.
// Rendue côté serveur : les réseaux sociaux (WhatsApp, Facebook, X,
// Telegram, LinkedIn…) y lisent les balises Open Graph — titre, sous-titre
// et image principale — pour afficher l'aperçu. Un visiteur humain est
// renvoyé instantanément vers l'article dans l'application.
// =====================================================================

export const dynamic = 'force-dynamic'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mdkguinee.info'

async function getArticle(slug: string) {
  return db.article.findFirst({
    where: { slug, deletedAt: null, status: 'published', publishedAt: { lte: new Date() } },
    select: {
      slug: true,
      title: true,
      subtitle: true,
      lede: true,
      metaTitle: true,
      metaDescription: true,
      coverImageUrl: true,
      publishedAt: true,
      updatedAt: true,
      category: { select: { name: true } },
      author: { select: { firstName: true, lastName: true } },
    },
  })
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = await getArticle(slug).catch(() => null)
  if (!a) {
    return {
      title: 'Article introuvable',
      robots: { index: false, follow: false },
    }
  }

  const title = a.metaTitle || a.title
  const description = (a.metaDescription || a.lede || a.subtitle || '').slice(0, 300)
  const image = a.coverImageUrl ? new URL(a.coverImageUrl, SITE_URL).toString() : `${SITE_URL}/og-default.png`
  const url = `${SITE_URL}/article/${a.slug}`
  const authorName = a.author ? `${a.author.firstName} ${a.author.lastName}`.trim() : undefined

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: 'fr_FR',
      url,
      siteName: 'MDK Guinée',
      title,
      description,
      images: [{ url: image, alt: a.title }],
      publishedTime: a.publishedAt?.toISOString(),
      modifiedTime: a.updatedAt?.toISOString(),
      authors: authorName ? [authorName] : undefined,
      section: a.category?.name,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function ArticleSharePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = await getArticle(slug).catch(() => null)

  // Article inexistant ou non publié : message simple (le crawler a déjà lu
  // les meta « introuvable » ci-dessus).
  if (!a) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0A0A0A', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 22 }}>Article introuvable</h1>
          <p style={{ color: '#9a9a9a', marginTop: 8 }}>
            <Link href="/" style={{ color: '#F04B54' }}>Retour à MDK Guinée</Link>
          </p>
        </div>
      </main>
    )
  }

  const image = a.coverImageUrl ? new URL(a.coverImageUrl, SITE_URL).toString() : `${SITE_URL}/og-default.png`
  const dateStr = a.publishedAt
    ? new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(a.publishedAt)
    : null

  return (
    <main style={{ minHeight: '100vh', background: '#0A0A0A', color: '#fff', fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ maxWidth: 560, width: '100%' }}>
        <div style={{ borderRadius: 16, overflow: 'hidden', background: '#151515', boxShadow: '0 18px 50px rgba(0,0,0,.5)' }}>
          {a.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }} />
          ) : null}
          <div style={{ padding: '18px 20px 22px' }}>
            {a.category?.name && (
              <span style={{ display: 'inline-block', background: '#BE070F', color: '#fff', borderRadius: 999, padding: '3px 10px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>
                {a.category.name}
              </span>
            )}
            <h1 style={{ fontSize: 20, lineHeight: 1.3, margin: '10px 0 6px' }}>{a.title}</h1>
            {(a.lede || a.subtitle) && (
              <p style={{ color: '#c9c9c9', fontSize: 14, margin: 0 }}>{(a.lede || a.subtitle)?.slice(0, 160)}</p>
            )}
            {dateStr && <p style={{ color: '#8a8a8a', fontSize: 12, marginTop: 10 }}>{dateStr}</p>}
          </div>
        </div>
        <p style={{ textAlign: 'center', color: '#8a8a8a', fontSize: 13, marginTop: 16 }}>
          Ouverture de l&apos;article… MDK Guinée — L&apos;info qui nous rapproche
        </p>
      </div>
      <ShareRedirect slug={a.slug} />
    </main>
  )
}
