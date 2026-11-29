import "server-only"

import { getAnimeCatalog } from "@/lib/anime-api"
import type { AnimeSummary, Paginated } from "@/lib/types"
import {
  GENRE_CATEGORY_DEFINITIONS,
  getGenreCategoryBySlug,
  resolveGenreCategories,
  type GenreCategory,
} from "@/lib/genre-categories"

const ANILIST_ENDPOINT = "https://graphql.anilist.co"
const TAXONOMY_REVALIDATE_SECONDS = 24 * 60 * 60
const ARTWORK_REVALIDATE_SECONDS = 12 * 60 * 60
const RESULTS_REVALIDATE_SECONDS = 60 * 60
const DEFAULT_PER_PAGE = 36
const MAX_PER_PAGE = 50

type AniListTag = { name: string; category: string }
type AniListMedia = {
  id: number
  idMal?: number | null
  title?: { romaji?: string | null; english?: string | null; native?: string | null }
  genres?: string[] | null
  tags?: Array<{ name?: string | null; category?: string | null; rank?: number | null }> | null
  coverImage?: { extraLarge?: string | null; large?: string | null }
  bannerImage?: string | null
  startDate?: { year?: number | null }
  format?: string | null
  averageScore?: number | null
}
type AniListPage = {
  pageInfo?: { currentPage?: number; lastPage?: number; total?: number }
  media?: AniListMedia[]
}
type AniListTaxonomy = { genres: string[]; tags: AniListTag[] }
export type GenreCardData = Pick<GenreCategory, "slug" | "label"> & { image?: string }

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
}

function normalizeTitle(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^\p{L}\p{N}]+/gu, "")
}

function safeImage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined
  try {
    return new URL(value).protocol === "https:" ? value : undefined
  } catch {
    return undefined
  }
}

async function anilistQuery<T>(query: string, variables: Record<string, unknown> = {}, revalidate: number): Promise<T> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate },
    signal: AbortSignal.timeout(12_000),
  })

  if (!response.ok) throw new Error(`AniList request failed (${response.status})`)

  const payload = asRecord(await response.json())
  if (!payload || (Array.isArray(payload.errors) && payload.errors.length > 0)) {
    throw new Error("AniList returned a GraphQL error")
  }
  return payload.data as T
}

async function getAniListTaxonomy(): Promise<AniListTaxonomy> {
  const data = await anilistQuery<Record<string, unknown>>(
    "query GenreTaxonomy { genres: GenreCollection tags: MediaTagCollection { name category } }",
    {},
    TAXONOMY_REVALIDATE_SECONDS,
  )
  const rawTags = Array.isArray(data.tags) ? data.tags : []
  const tags = rawTags.flatMap((item) => {
    const record = asRecord(item)
    return typeof record?.name === "string" && typeof record.category === "string"
      ? [{ name: record.name, category: record.category }]
      : []
  })

  return { genres: asStringArray(data.genres), tags }
}

type ArtworkSource = { alias: string; kind: "popular" | "tagCategory"; value: string }

function buildArtworkSources(categories: GenreCategory[], tags: AniListTag[]): ArtworkSource[] {
  const tagNames = new Set(categories.filter((category) => category.filter.kind === "tag").flatMap((category) => category.filter.values))
  const tagCategories = [...new Set(tags.filter((tag) => tagNames.has(tag.name)).map((tag) => tag.category))]
  return [
    { alias: "popular", kind: "popular", value: "" },
    ...tagCategories.map((value, index) => ({ alias: `tagCategory${index}`, kind: "tagCategory" as const, value })),
  ]
}

function buildArtworkQuery(sources: ArtworkSource[]): string {
  const fields = sources.map((source) => {
    const filter = source.kind === "tagCategory" ? `, tagCategory: ${JSON.stringify(source.value)}` : ""
    return `${source.alias}: Page(page: 1, perPage: 50) { media(type: ANIME, isAdult: false${filter}, sort: [POPULARITY_DESC]) { id genres tags { name category rank } bannerImage coverImage { extraLarge large } } }`
  })
  return `query GenreArtwork { ${fields.join(" ")} }`
}

function pickArtwork(data: Record<string, unknown>, categories: GenreCategory[], sources: ArtworkSource[]): GenreCardData[] {
  const usedIds = new Set<number>()
  const usedImages = new Set<string>()

  return categories.map((category) => {
    const categoryTagNames = new Set(category.filter.kind === "tag" ? category.filter.values : [])
    const candidates = sources.flatMap((source) => {
      const artPage = asRecord(data[source.alias])
      const media = Array.isArray(artPage?.media) ? artPage.media : []
      return media.flatMap((item) => {
        const record = asRecord(item)
        if (!record || typeof record.id !== "number") return []
        const matches = category.filter.kind === "genre"
          ? asStringArray(record.genres).includes(category.filter.values[0])
          : (Array.isArray(record.tags) ? record.tags : []).some((rawTag) => {
              const tag = asRecord(rawTag)
              return typeof tag?.name === "string" && categoryTagNames.has(tag.name) && typeof tag.rank === "number" && tag.rank >= 18
            })
        if (!matches) return []
        const cover = asRecord(record.coverImage)
        const image = safeImage(record.bannerImage) ?? safeImage(cover?.extraLarge) ?? safeImage(cover?.large)
        return image ? [{ id: record.id, image }] : []
      })
    })
    const selected = candidates.find((candidate) => !usedIds.has(candidate.id) && !usedImages.has(candidate.image))
    if (selected) {
      usedIds.add(selected.id)
      usedImages.add(selected.image)
    }
    return { slug: category.slug, label: category.label, image: selected?.image }
  })
}

function categoryMatches(anime: AnimeSummary, category: GenreCategory): boolean {
  const values = category.filter.kind === "genre" ? anime.genres : [...anime.genres, ...(anime.categories ?? [])]
  const normalizedValues = new Set(values.map((value) => normalizeTitle(value)))
  return category.filter.values.some((value) => normalizedValues.has(normalizeTitle(value)))
}

function mediaTitleKeys(media: AniListMedia): string[] {
  return [media.title?.english, media.title?.romaji, media.title?.native]
    .filter((value): value is string => typeof value === "string" && Boolean(value.trim()))
    .map(normalizeTitle)
}

function mapMediaToCatalog(media: AniListMedia, catalog: AnimeSummary[]): AnimeSummary | undefined {
  const anilistMatch = catalog.find((anime) => anime.aniListId && Number(anime.aniListId) === media.id)
  const malMatch = media.idMal ? catalog.find((anime) => anime.malId === String(media.idMal)) : undefined
  const mediaKeys = new Set(mediaTitleKeys(media))
  const titleMatches = catalog.filter((anime) =>
    [anime.title, anime.titleRomaji, anime.titleJapanese, ...(anime.alternativeTitles ?? [])]
      .some((title) => typeof title === "string" && mediaKeys.has(normalizeTitle(title))),
  )
  const match = anilistMatch ?? malMatch ?? (titleMatches.length === 1 ? titleMatches[0] : undefined)
  if (!match) return undefined

  const cover = asRecord(media.coverImage)
  const title = media.title?.english || media.title?.romaji || match.title
  const tags = (media.tags ?? []).filter((tag) => typeof tag.rank === "number" && tag.rank >= 18 && typeof tag.name === "string").map((tag) => tag.name!)
  return {
    ...match,
    title,
    titleRomaji: media.title?.romaji ?? match.titleRomaji,
    titleJapanese: media.title?.native ?? match.titleJapanese,
    poster: safeImage(cover?.extraLarge) ?? safeImage(cover?.large) ?? match.poster,
    banner: safeImage(media.bannerImage) ?? match.banner,
    year: media.startDate?.year ?? match.year,
    type: media.format ?? match.type,
    score: typeof media.averageScore === "number" ? (media.averageScore / 10).toFixed(1) : match.score,
    aniListId: String(media.id),
    genres: asStringArray(media.genres),
    categories: [...new Set([...(match.categories ?? []), ...tags])],
  }
}

function pagination(page: number, perPage: number, total: number): Paginated<AnimeSummary> {
  return { items: [], page, perPage, total, totalPages: Math.ceil(total / perPage) }
}

export async function getGenreDirectory(): Promise<GenreCardData[]> {
  let taxonomy: AniListTaxonomy
  try {
    taxonomy = await getAniListTaxonomy()
  } catch {
    return GENRE_CATEGORY_DEFINITIONS.map(({ slug, label }) => ({ slug, label }))
  }

  const categories = resolveGenreCategories(taxonomy.genres, taxonomy.tags.map((tag) => tag.name))
  const sources = buildArtworkSources(categories, taxonomy.tags)
  if (sources.length > 30) return categories.map(({ slug, label }) => ({ slug, label }))

  try {
    const data = await anilistQuery<Record<string, unknown>>(
      buildArtworkQuery(sources),
      {},
      ARTWORK_REVALIDATE_SECONDS,
    )
    return pickArtwork(data, categories, sources)
  } catch {
    return categories.map(({ slug, label }) => ({ slug, label }))
  }
}

export async function getAniListCategoryResults(slug: string, page = 1, perPage = DEFAULT_PER_PAGE): Promise<Paginated<AnimeSummary> | null> {
  const definition = getGenreCategoryBySlug(slug)
  if (!definition) return null

  const safePage = Math.min(5000, Math.max(1, Math.floor(Number.isFinite(page) ? page : 1)))
  const safePerPage = Math.min(MAX_PER_PAGE, Math.max(1, Math.floor(Number.isFinite(perPage) ? perPage : DEFAULT_PER_PAGE)))

  try {
    const taxonomy = await getAniListTaxonomy()
    const [category] = resolveGenreCategories(taxonomy.genres, taxonomy.tags.map((tag) => tag.name))
      .filter((item) => item.slug === slug)
    if (!category) return { ...pagination(safePage, safePerPage, 0), page: 1 }

    const query = `query BrowseCategory($page: Int!, $perPage: Int!, $genres: [String], $tags: [String]) { Page(page: $page, perPage: $perPage) { pageInfo { currentPage lastPage total } media(type: ANIME, isAdult: false, genre_in: $genres, tag_in: $tags, sort: [POPULARITY_DESC]) { id idMal title { romaji english native } genres tags { name category rank } coverImage { extraLarge large } bannerImage startDate { year } format averageScore } } }`
    const data = await anilistQuery<{ Page?: AniListPage }>(
      query,
      {
        page: safePage,
        perPage: safePerPage,
        genres: category.filter.kind === "genre" ? category.filter.values : null,
        tags: category.filter.kind === "tag" ? category.filter.values : null,
      },
      RESULTS_REVALIDATE_SECONDS,
    )
    const pageData = data.Page
    const rawMedia = Array.isArray(pageData?.media) ? pageData.media : []
    const media = rawMedia.filter((item) => typeof item.id === "number" && item.id > 0)
    const catalog = await getAnimeCatalog()
    const items = media.flatMap((item) => {
      const matched = mapMediaToCatalog(item, catalog)
      return matched && categoryMatches(matched, category) ? [matched] : []
    })
    const total = typeof pageData?.pageInfo?.total === "number" ? pageData.pageInfo.total : items.length
    const totalPages = typeof pageData?.pageInfo?.lastPage === "number"
      ? pageData.pageInfo.lastPage
      : Math.ceil(total / safePerPage)

    return { items, page: safePage, perPage: safePerPage, total, totalPages }
  } catch {
    try {
      const catalog = await getAnimeCatalog()
      const matches = catalog.filter((anime) => categoryMatches(anime, definition))
      const total = matches.length
      const totalPages = Math.ceil(total / safePerPage)
      const start = (safePage - 1) * safePerPage
      return {
        items: matches.slice(start, start + safePerPage),
        page: Math.min(safePage, Math.max(totalPages, 1)),
        perPage: safePerPage,
        total,
        totalPages,
      }
    } catch {
      return null
    }
  }
}
