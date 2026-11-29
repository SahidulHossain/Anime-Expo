import "server-only"

import type { AnimeSummary, AnimeDetail, Episode, Paginated } from "./types"
import { mapAnikotoAnime, mapAnikotoEpisode, type AnikotoAnime, type AnikotoEpisode } from "./anikoto-contract"

const ANIKOTO_API_BASE = "https://anikotoapi.site"
const API_REVALIDATE_SECONDS = 300
const INDEX_PAGE_SIZE = 100
const INDEX_CONCURRENCY = 5
const INDEX_TTL_MS = 15 * 60 * 1000

type CachedIndexEntry = { anime: AnimeSummary; title: string; haystack: string }
type CachedIndex = { builtAt: number; entries: CachedIndexEntry[] }

let cachedIndex: CachedIndex | null = null
let indexRequest: Promise<CachedIndexEntry[]> | null = null

function toRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
}

function queryUrl(path: string, params?: Record<string, string | number | undefined>) {
  const url = new URL(path, ANIKOTO_API_BASE)
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value))
  }
  return url
}

async function request(path: string, params?: Record<string, string | number | undefined>) {
  const response = await fetch(queryUrl(path, params), {
    headers: { Accept: "application/json" },
    next: { revalidate: API_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(8_000),
  })

  if (!response.ok) {
    const error = new Error(`Anikoto request failed (${response.status})`) as Error & { code?: string }
    if (response.status === 404) error.code = "not_found"
    throw error
  }

  const payload: unknown = await response.json()
  const envelope = toRecord(payload)
  if (!envelope || envelope.ok === false) {
    const error = new Error("Anikoto returned an invalid response") as Error & { code?: string }
    if (envelope?.code === "not_found") error.code = "not_found"
    throw error
  }
  return envelope
}

function paginationFrom(payload: Record<string, unknown>, fallbackPage: number, fallbackPerPage: number, itemCount: number) {
  const pagination = toRecord(payload.pagination)
  const safeNumber = (value: unknown, fallback: number) =>
    typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback

  return {
    page: safeNumber(pagination?.page, fallbackPage),
    perPage: safeNumber(pagination?.per_page, fallbackPerPage),
    total: safeNumber(pagination?.total, itemCount),
    totalPages: safeNumber(pagination?.total_pages, 1),
  }
}

function parseAnimeRows(value: unknown): AnikotoAnime[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is AnikotoAnime => {
    const record = toRecord(entry)
    return Boolean(record && typeof record.id === "number" && Number.isFinite(record.id) && record.id > 0)
  })
}

async function fetchCatalogPage(page: number): Promise<{ data: AnikotoAnime[]; totalPages: number }> {
  const payload = await request("/recent-anime", { page, per_page: INDEX_PAGE_SIZE })
  const data = parseAnimeRows(payload.data)
  const pagination = toRecord(payload.pagination)
  const rawTotalPages = pagination?.total_pages
  const totalPages = typeof rawTotalPages === "number" && Number.isFinite(rawTotalPages)
    ? Math.max(1, Math.floor(rawTotalPages))
    : 1
  return { data, totalPages }
}

function createIndexEntry(raw: AnikotoAnime): CachedIndexEntry {
  const anime = mapAnikotoAnime(raw)
  anime.description = undefined
  const title = normalize(anime.title)
  const terms = toRecord(raw.terms_by_type)
  const genres = Array.isArray(terms?.genre) ? terms.genre.filter((value): value is string => typeof value === "string") : []
  const alternatives = [raw.title, raw.alternative, raw.native, raw.titles, ...genres]
  return { anime, title, haystack: normalize(alternatives.filter((value): value is string => typeof value === "string").join(" ")) }
}

async function buildIndex(): Promise<CachedIndexEntry[]> {
  const firstPage = await fetchCatalogPage(1)
  const pages: AnikotoAnime[][] = [firstPage.data]
  const pageNumbers = Array.from({ length: firstPage.totalPages - 1 }, (_, index) => index + 2)

  for (let index = 0; index < pageNumbers.length; index += INDEX_CONCURRENCY) {
    const batch = pageNumbers.slice(index, index + INDEX_CONCURRENCY)
    const settled = await Promise.allSettled(batch.map(fetchCatalogPage))
    for (const result of settled) {
      if (result.status === "fulfilled") pages.push(result.value.data)
    }
  }

  const seen = new Set<number>()
  const entries: CachedIndexEntry[] = []
  for (const raw of pages.flat()) {
    if (seen.has(raw.id)) continue
    seen.add(raw.id)
    entries.push(createIndexEntry(raw))
  }
  return entries
}

async function getIndex(): Promise<CachedIndexEntry[]> {
  if (cachedIndex && Date.now() - cachedIndex.builtAt < INDEX_TTL_MS) return cachedIndex.entries

  if (!indexRequest) {
    indexRequest = buildIndex()
      .then((entries) => {
        if (entries.length) cachedIndex = { builtAt: Date.now(), entries }
        return entries
      })
      .finally(() => { indexRequest = null })
  }

  if (cachedIndex) return cachedIndex.entries
  return indexRequest
}

function matchScore(entry: CachedIndexEntry, query: string, tokens: string[]) {
  if (entry.title === query) return 100
  if (entry.title.startsWith(query)) return 80
  if (entry.title.includes(query)) return 60
  if (entry.haystack.includes(query)) return 50
  if (tokens.every((token) => entry.title.includes(token))) return 40
  if (tokens.every((token) => entry.haystack.includes(token))) return 30
  return 0
}

export async function getRecentAnime(page = 1, perPage = 24): Promise<Paginated<AnimeSummary>> {
  const safePage = Math.max(1, Math.floor(Number.isFinite(page) ? page : 1))
  const safePerPage = Math.min(100, Math.max(1, Math.floor(Number.isFinite(perPage) ? perPage : 24)))
  const payload = await request("/recent-anime", { page: safePage, per_page: safePerPage })
  const data = parseAnimeRows(payload.data).map(mapAnikotoAnime)
  return { items: data, ...paginationFrom(payload, safePage, safePerPage, data.length) }
}

export async function getAnimeCatalog(): Promise<AnimeSummary[]> {
  return (await getIndex()).map((entry) => entry.anime)
}

export async function searchAnime(query: string, page = 1, perPage = 30): Promise<Paginated<AnimeSummary>> {
  const normalizedQuery = normalize(query)
  const safePerPage = Math.min(100, Math.max(1, Math.floor(Number.isFinite(perPage) ? perPage : 30)))
  if (!normalizedQuery) return { items: [], page: 1, perPage: safePerPage, total: 0, totalPages: 0 }

  const index = await getIndex()
  const tokens = normalizedQuery.split(" ").filter(Boolean)
  const matches = index
    .map((entry, order) => ({ entry, order, score: matchScore(entry, normalizedQuery, tokens) }))
    .filter((match) => match.score > 0)
    .sort((left, right) => right.score - left.score || left.order - right.order)
  const total = matches.length
  const totalPages = Math.max(1, Math.ceil(total / safePerPage))
  const safePage = Math.min(Math.max(1, Math.floor(Number.isFinite(page) ? page : 1)), totalPages)
  const start = (safePage - 1) * safePerPage

  return {
    items: matches.slice(start, start + safePerPage).map(({ entry }) => entry.anime),
    page: safePage,
    perPage: safePerPage,
    total,
    totalPages,
  }
}

export async function getAnimeDetail(id: string | number): Promise<AnimeDetail | null> {
  const normalizedId = String(id).trim()
  if (!/^\d+$/.test(normalizedId) || Number(normalizedId) <= 0) return null

  try {
    const payload = await request(`/series/${encodeURIComponent(normalizedId)}`)
    const data = toRecord(payload.data)
    const anime = toRecord(data?.anime)
    if (!anime || typeof anime.id !== "number" || !Number.isFinite(anime.id) || anime.id <= 0) return null
    const rawEpisodes = Array.isArray(data?.episodes) ? data.episodes : []
    const episodes = rawEpisodes
      .filter((entry): entry is AnikotoEpisode => {
        const record = toRecord(entry)
        return Boolean(record && typeof record.id === "number" && Number.isFinite(record.id) && record.id > 0)
      })
      .map(mapAnikotoEpisode)
      .sort((left, right) => left.number - right.number)

    return { ...mapAnikotoAnime(anime as AnikotoAnime), episodes }
  } catch (error) {
    if ((error as { code?: string }).code === "not_found") return null
    throw error
  }
}

export type { Episode }
