import type { Metadata } from "next"
import { GenreDirectory } from "@/components/genre-directory"
import { getGenreDirectory } from "@/lib/anilist-genres"

export const revalidate = 10800
export const metadata: Metadata = { title: "Genres", description: "Browse anime by genre on AnimExpo." }

export default async function GenresPage() {
  const categories = await getGenreDirectory()
  return <GenreDirectory categories={categories} />
}
