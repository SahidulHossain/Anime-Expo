import assert from "node:assert/strict"
import { test } from "node:test"
import { mapAnikotoAnime, mapAnikotoEpisode } from "../lib/anikoto-contract.ts"

test("maps catalog metadata into AnimExpo's existing anime model", () => {
  const anime = mapAnikotoAnime({
    id: 42,
    title: "Example series",
    native: "Example native title",
    poster: "https://images.example/poster.jpg",
    terms_by_type: { genre: ["Action", 4], type: ["TV"] },
    mal_id: 123,
    ani_id: 456,
    is_sub: 16,
    is_dub: 1,
  })

  assert.equal(anime.id, 42)
  assert.equal(anime.animExpoId, 42)
  assert.equal(anime.title, "Example series")
  assert.equal(anime.titleJapanese, "Example native title")
  assert.deepEqual(anime.genres, ["Action"])
  assert.equal(anime.aniListId, "456")
  assert.equal(anime.isSub, 16)
  assert.equal(anime.isDub, 1)
})

test("maps valid sub and dub episode embeds while preserving episode IDs", () => {
  const episode = mapAnikotoEpisode({
    id: 101,
    number: 3,
    title: "Episode three",
    episode_embed_id: "embed-101",
    embed_url: { sub: "https://video.example/sub", dub: "https://video.example/dub" },
  })

  assert.equal(episode.id, 101)
  assert.equal(episode.number, 3)
  assert.equal(episode.episodeNumber, 3)
  assert.equal(episode.episodeEmbedId, "embed-101")
  assert.equal(episode.sub, "https://video.example/sub")
  assert.equal(episode.dub, "https://video.example/dub")
})

test("keeps missing episode sources empty and rejects unsafe embed URLs", () => {
  const episode = mapAnikotoEpisode({
    id: 102,
    number: 4,
    embed_url: { sub: "javascript:alert(1)", dub: "not a url" },
  })

  assert.equal(episode.id, 102)
  assert.equal(episode.title, "Episode 4")
  assert.equal(episode.sub, undefined)
  assert.equal(episode.dub, undefined)
})
