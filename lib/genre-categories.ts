export type GenreCategoryFilter = {
  kind: "genre" | "tag"
  values: string[]
}

export type GenreCategory = {
  slug: string
  label: string
  filter: GenreCategoryFilter
}

type GenreCategoryDefinition = GenreCategory & {
  filter: GenreCategoryFilter
}

const officialGenre = (slug: string, label: string): GenreCategoryDefinition => ({
  slug,
  label,
  filter: { kind: "genre", values: [label] },
})

const tagCategory = (slug: string, label: string, values: string[]): GenreCategoryDefinition => ({
  slug,
  label,
  filter: { kind: "tag", values },
})

export const GENRE_CATEGORY_DEFINITIONS: readonly GenreCategoryDefinition[] = [
  officialGenre("action", "Action"),
  officialGenre("adventure", "Adventure"),
  officialGenre("comedy", "Comedy"),
  officialGenre("drama", "Drama"),
  officialGenre("fantasy", "Fantasy"),
  officialGenre("horror", "Horror"),
  officialGenre("mystery", "Mystery"),
  officialGenre("romance", "Romance"),
  officialGenre("sports", "Sports"),
  tagCategory("isekai", "Isekai", ["Isekai"]),
  officialGenre("supernatural", "Supernatural"),
  tagCategory("martial-arts", "Martial Arts", ["Martial Arts"]),
  tagCategory("superhero", "Superhero", ["Superhero"]),
  officialGenre("slice-of-life", "Slice of Life"),
  officialGenre("sci-fi", "Sci-Fi"),
  officialGenre("thriller", "Thriller"),
  officialGenre("psychological", "Psychological"),
  officialGenre("mecha", "Mecha"),
  officialGenre("music", "Music"),
  tagCategory("historical", "Historical", ["Historical"]),
  tagCategory("military", "Military", ["Military"]),
  tagCategory("survival", "Survival", ["Survival"]),
  tagCategory("time-travel", "Time Travel", ["Time Loop"]),
  tagCategory("school", "School", ["School"]),
  tagCategory("parody", "Parody", ["Parody"]),
  tagCategory("detective", "Detective", ["Detective"]),
  officialGenre("mahou-shoujo", "Mahou Shoujo"),
  tagCategory("space", "Space", ["Space"]),
  tagCategory("post-apocalyptic", "Post-Apocalyptic", ["Post-Apocalyptic"]),
  tagCategory("cooking", "Cooking", ["Food"]),
  tagCategory("gourmet", "Gourmet", ["Food"]),
  tagCategory("reincarnation", "Reincarnation", ["Reincarnation"]),
  tagCategory("vampire", "Vampire", ["Vampire"]),
  officialGenre("ecchi", "Ecchi"),
  tagCategory("demons", "Demons", ["Demons"]),
  tagCategory("angels", "Angels", ["Angels"]),
  tagCategory("gag-humor", "Gag Humor", ["Slapstick"]),
  tagCategory("workplace", "Workplace", ["Work"]),
  tagCategory("mythology", "Mythology", ["Mythology"]),
  tagCategory("iyashikei", "Iyashikei", ["Iyashikei"]),
]

export function resolveGenreCategories(availableGenres: readonly string[], availableTags: readonly string[]): GenreCategory[] {
  const genres = new Set(availableGenres)
  const tags = new Set(availableTags)

  return GENRE_CATEGORY_DEFINITIONS.flatMap((category) => {
    if (category.filter.kind === "genre") {
      return genres.has(category.filter.values[0]) ? [category] : []
    }

    const values = category.filter.values.filter((value) => tags.has(value))
    return values.length > 0 ? [{ ...category, filter: { ...category.filter, values } }] : []
  })
}

export function getGenreCategoryBySlug(slug: string): GenreCategoryDefinition | undefined {
  return GENRE_CATEGORY_DEFINITIONS.find((category) => category.slug === slug)
}

export function getGenreCategoryByName(name: string): GenreCategoryDefinition | undefined {
  const normalized = name.trim().toLocaleLowerCase("en")
  return GENRE_CATEGORY_DEFINITIONS.find((category) => category.label.toLocaleLowerCase("en") === normalized)
}
