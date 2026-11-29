import type { AnimeSummary, Episode } from "./types"

export type AnikotoAnime = {
  id: number
  title?: string
  alternative?: string
  native?: string
  titles?: string
  poster?: string
  background_image?: string
  description?: string
  year?: number
  status?: string
  score?: string
  episodes?: string
  rating?: string
  duration?: string
  mal_id?: string | number
  ani_id?: string | number
  is_sub?: number
  is_dub?: number
  terms_by_type?: Record<string, unknown>
}

export type AnikotoEpisode = {
  id: number
  title?: string
  number?: number
  episode_embed_id?: string
  embed_url?: { sub?: string; dub?: string }
}

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function safeEmbed(value: unknown) {
  const candidate = text(value)
  if (!candidate) return undefined
  try {
    const url = new URL(candidate)
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined
  } catch {
    return undefined
  }
}

function terms(value: unknown, name: string) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return []
  const collection = (value as Record<string, unknown>)[name]
  return Array.isArray(collection) ? collection.filter((entry): entry is string => typeof entry === "string") : []
}

function optionalNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined
}

export function mapAnikotoAnime(raw: AnikotoAnime): AnimeSummary {
  const type = terms(raw.terms_by_type, "type")[0]
  const genreNames = terms(raw.terms_by_type, "genre")
  return {
    id: raw.id,
    animExpoId: raw.id,
    title: text(raw.title) ?? "Untitled",
    poster: safeEmbed(raw.poster) ?? "",
    banner: safeEmbed(raw.background_image),
    description: text(raw.description),
    year: optionalNumber(raw.year),
    status: text(raw.status),
    score: text(raw.score),
    episodeCount: text(raw.episodes),
    rating: text(raw.rating),
    type,
    duration: text(raw.duration),
    titleJapanese: text(raw.native),
    alternativeTitles: text(raw.alternative) ? [text(raw.alternative)!] : undefined,
    malId: raw.mal_id ? String(raw.mal_id) : undefined,
    aniListId: raw.ani_id ? String(raw.ani_id) : undefined,
    isSub: optionalNumber(raw.is_sub) ?? 0,
    isDub: optionalNumber(raw.is_dub) ?? 0,
    genres: genreNames,
  }
}

export function mapAnikotoEpisode(raw: AnikotoEpisode): Episode {
  const number = optionalNumber(raw.number) ?? 0
  return {
    id: raw.id,
    title: text(raw.title) ?? `Episode ${number || ""}`.trim(),
    number,
    episodeNumber: number || undefined,
    episodeEmbedId: text(raw.episode_embed_id),
    sub: safeEmbed(raw.embed_url?.sub),
    dub: safeEmbed(raw.embed_url?.dub),
  }
}
