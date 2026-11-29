import assert from "node:assert/strict"
import test from "node:test"
import { GENRE_CATEGORY_DEFINITIONS, getGenreCategoryByName, getGenreCategoryBySlug, resolveGenreCategories } from "../lib/genre-categories.ts"

const expectedLabels = [
  "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery", "Romance", "Sports", "Isekai", "Supernatural", "Martial Arts", "Superhero", "Slice of Life", "Sci-Fi", "Thriller",
  "Psychological", "Mecha", "Music", "Historical", "Military", "Survival", "Time Travel", "School", "Parody", "Detective", "Mahou Shoujo", "Space", "Post-Apocalyptic", "Cooking", "Gourmet", "Reincarnation", "Vampire", "Ecchi", "Demons", "Angels", "Gag Humor", "Workplace", "Mythology", "Iyashikei",
]

const anilistGenres = ["Action", "Adventure", "Comedy", "Drama", "Ecchi", "Fantasy", "Horror", "Mahou Shoujo", "Mecha", "Music", "Mystery", "Psychological", "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller"]
const anilistTags = ["Angels", "Demons", "Detective", "Food", "Historical", "Isekai", "Iyashikei", "Martial Arts", "Military", "Mythology", "Office", "Parody", "Post-Apocalyptic", "Reincarnation", "School", "Slapstick", "Space", "Superhero", "Survival", "Time Loop", "Time Manipulation", "Time Skip", "Vampire", "Work"]

test("keeps the requested 40 categories in the original-first order without duplicates", () => {
  const labels = GENRE_CATEGORY_DEFINITIONS.map(({ label }) => label)
  assert.deepEqual(labels, expectedLabels)
  assert.equal(new Set(labels.map((label) => label.toLowerCase())).size, labels.length)
  assert.equal(new Set(GENRE_CATEGORY_DEFINITIONS.map(({ slug }) => slug)).size, labels.length)
})

test("only exposes official AniList genres and tags that exist in the live taxonomy", () => {
  const resolved = resolveGenreCategories(anilistGenres, anilistTags)
  assert.deepEqual(resolved.map(({ label }) => label), expectedLabels)
  assert.equal(resolveGenreCategories(["Action"], ["Isekai"]).length, 2)
  assert.equal(resolveGenreCategories([], []).length, 0)
})

test("keeps custom themes on their verified AniList tag filters", () => {
  const categories = resolveGenreCategories(anilistGenres, anilistTags)
  const isekai = categories.find(({ label }) => label === "Isekai")
  const timeTravel = categories.find(({ label }) => label === "Time Travel")
  const cooking = categories.find(({ label }) => label === "Cooking")
  const workplace = categories.find(({ label }) => label === "Workplace")

  assert.deepEqual(isekai?.filter, { kind: "tag", values: ["Isekai"] })
  assert.deepEqual(timeTravel?.filter, { kind: "tag", values: ["Time Loop"] })
  assert.deepEqual(cooking?.filter, { kind: "tag", values: ["Food"] })
  assert.deepEqual(workplace?.filter, { kind: "tag", values: ["Work"] })
  assert.equal(getGenreCategoryBySlug("psychological")?.label, "Psychological")
  assert.equal(getGenreCategoryByName("  mahou shoujo ")?.slug, "mahou-shoujo")
})
