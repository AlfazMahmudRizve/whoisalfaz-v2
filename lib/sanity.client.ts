import { cache } from 'react'
import { createClient } from 'next-sanity'
import { projectId, dataset, apiVersion } from '../sanity/env'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true, // CDN enabled: faster responses, edge-cached reads, lower memory pressure
  perspective: 'published',
})

// Legacy 308 redirect slug normalizer to prevent internal redirect chains
const LEGACY_SLUG_MAP: Record<string, string> = {
  'outstanding-ideas-for-youtube-shorts': 'automated-youtube-shorts-generator',
  'outstanding-ideas-for-saas-mvps': 'build-personal-ai-assistant',
  'outstanding-ideas-for-b2b-lead-generation': 'cold-email-machine-apollo-aisdr-brevo',
  'outstanding-ideas-for-b2b-lead-capture': 'manychat-whatsapp-b2b-lead-capture-agency',
}

export function normalizePostSlug(slug: string): string {
  if (!slug) return slug
  return LEGACY_SLUG_MAP[slug] || slug
}

export function sanityImageUrl(url: string | null | undefined, width: number): string | undefined {
  if (!url || !url.startsWith('https://cdn.sanity.io/') || url.includes('?')) return url || undefined
  return `${url}?w=${width}&auto=format`
}

export function normalizePostList(posts: any[]) {
  return (posts || []).map((post: any) => {
    if (!post?.slug?.current) {
      return post
    }
    const rawSlug = post.rawSlug ?? post.slug.current
    const normalizedSlug = normalizePostSlug(post.slug.current)
    return {
      ...post,
      rawSlug,
      slug: {
        ...post.slug,
        current: normalizedSlug,
      },
    }
  })
}

export const getSanityPosts = cache(async () => {
  const query = `*[_type == "post"] | order(date desc) {
    title,
    slug,
    description,
    date,
    "modified": _updatedAt,
    "image": image.asset->url,
    "categories": categories[]->name
  }`
  const posts = await client.fetch(query)
  return normalizePostList(posts)
})

export const getRecentSanityPosts = cache(async (limit = 3) => {
  const query = `*[_type == "post"] | order(date desc)[0...$limit] {
    title,
    slug,
    description,
    date,
    "modified": _updatedAt,
    "image": image.asset->url,
    "categories": categories[]->name
  }`
  const posts = await client.fetch(query, { limit })
  return normalizePostList(posts)
})

export const getSanityPostsBySlugs = cache(async (slugs: string[]) => {
  if (!slugs || slugs.length === 0) return []
  const query = `*[_type == "post" && slug.current in $slugs] | order(date desc) {
    title,
    slug,
    description,
    date,
    "modified": _updatedAt,
    "image": image.asset->url,
    "categories": categories[]->name
  }`
  const posts = await client.fetch(query, { slugs })
  return normalizePostList(posts)
})

export const getSanityPostSlugs = cache(async () => {
  const query = `*[_type == "post"]{ "slug": slug.current }`
  const rows: Array<{ slug?: string }> = await client.fetch(query)
  const seen = new Set<string>()
  const result: Array<{ slug: string }> = []
  for (const row of rows || []) {
    if (!row?.slug) continue
    const normalized = normalizePostSlug(row.slug)
    if (!normalized || seen.has(normalized)) continue
    seen.add(normalized)
    result.push({ slug: normalized })
  }
  return result
})

export const getSanityPostsLite = cache(async () => {
  const query = `*[_type == "post"] | order(date desc) {
    title,
    slug,
    date,
    "modified": _updatedAt,
    "categories": categories[]->name
  }`
  const posts = await client.fetch(query)
  return normalizePostList(posts)
})

export const getSanityPostBySlug = cache(async (slug: string) => {
  const query = `*[_type == "post" && slug.current == $slug][0] {
    title,
    slug,
    description,
    date,
    "modified": _updatedAt,
    seoTitle,
    seoDescription,
    "image": image.asset->url,
    affiliates,
    "categories": categories[]->name,
    body,
    schemaMarkup
  }`
  return client.fetch(query, { slug })
})

export const getSanityCategories = cache(async () => {
  const query = `*[_type == "category"] {
    name,
    slug,
    "count": count(*[_type == "post" && references(^._id)])
  } | order(count desc)`
  return client.fetch(query)
})

const DEFAULT_REQUIRED_CATEGORIES = [
  { name: 'AI Content Systems', slug: { current: 'ai-content-systems' }, count: 1 },
  { name: '30 Days of n8n Automation', slug: { current: '30-days-of-n8n-automation' }, count: 1 },
]

export const getSanityCategoriesWithDefaults = cache(async () => {
  const rawCategories = await getSanityCategories()
  const categories = [...(rawCategories || [])]
  for (const req of DEFAULT_REQUIRED_CATEGORIES) {
    if (!categories.some((c: any) => c.slug?.current === req.slug.current)) {
      categories.push({ ...req })
    }
  }
  return categories
})

export const getSanityPostsByCategory = cache(async (categorySlug: string) => {
  const query = `*[_type == "post" && $categorySlug in categories[]->slug.current] | order(date desc) {
    title,
    slug,
    description,
    date,
    "modified": _updatedAt,
    "image": image.asset->url,
    "categories": categories[]->name
  }`
  const posts = await client.fetch(query, { categorySlug })
  return normalizePostList(posts)
})

export const getSanityCategoryBySlug = cache(async (categorySlug: string) => {
  const query = `*[_type == "category" && slug.current == $categorySlug][0] {
    name,
    slug,
    description
  }`
  return client.fetch(query, { categorySlug })
})

// Utility: Slugify a string (matches the old MDX slugify for sitemap compatibility)
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}
