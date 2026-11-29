import type { Metadata } from "next"
import { getRecentAnime, searchAnime } from "@/lib/anime-api"
import { getAniListCategoryResults } from "@/lib/anilist-genres"
import { getGenreCategoryByName, getGenreCategoryBySlug } from "@/lib/genre-categories"
import { AnimeCardGrid } from "@/components/anime-card"
import { PaginationNav } from "@/components/pagination-nav"

export const revalidate = 10800

type BrowseSearchParams = { page?: string; genre?: string; type?: string; category?: string }

export async function generateMetadata({ searchParams }: { searchParams: Promise<BrowseSearchParams> }): Promise<Metadata> {
  const { genre, type, category } = await searchParams
  const selectedCategory = category ? getGenreCategoryBySlug(category) : genre ? getGenreCategoryByName(genre) : undefined
  const title = selectedCategory?.label ?? genre ?? type ?? "Browse All Anime"
  return { title: `${title} — AnimExpo`, description: `Browse ${title.toLowerCase()} anime on AnimExpo.` }
}

const PER_PAGE = 36

export default async function BrowsePage({ searchParams }: { searchParams: Promise<BrowseSearchParams> }) {
  const { page: pageParam, genre, type, category: categorySlug } = await searchParams
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1)
  const selectedCategory = categorySlug
    ? getGenreCategoryBySlug(categorySlug)
    : genre
      ? getGenreCategoryByName(genre)
      : undefined
  const categoryName = selectedCategory?.label
  let data: Awaited<ReturnType<typeof getRecentAnime>> | null = null

  try {
    if (selectedCategory) {
      data = await getAniListCategoryResults(selectedCategory.slug, page, PER_PAGE)
    } else if (categorySlug) {
      data = { items: [], page: 1, perPage: PER_PAGE, total: 0, totalPages: 0 }
    } else {
      const filter = genre?.trim() || type?.trim()
      data = filter ? await searchAnime(filter, page, PER_PAGE) : await getRecentAnime(page, PER_PAGE)
    }
  } catch {
    data = null
  }

  const heading = categoryName
    ? `${categoryName} Anime`
    : categorySlug
      ? "Unknown anime category"
      : genre
        ? `${genre} Anime`
        : type
          ? `${type} Anime`
          : "Browse All Anime"

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 pb-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{heading}</h1>
          {data && (
            <p className="text-sm text-muted-foreground">
              {data.total.toLocaleString()} titles &middot; Page {data.page} of {data.totalPages.toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {!data ? (
        <div className="py-24 text-center">
          <p className="text-lg font-semibold">Something went wrong</p>
          <p className="text-sm text-muted-foreground">Please try again in a moment.</p>
        </div>
      ) : data.items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="text-lg font-semibold">No matching anime on this page</p>
        </div>
      ) : (
        <>
          <AnimeCardGrid items={data.items} />
          <PaginationNav
            page={data.page}
            totalPages={data.totalPages}
            hrefFor={(nextPage) => {
              if (categorySlug) return `/browse?page=${nextPage}&category=${encodeURIComponent(categorySlug)}`
              if (selectedCategory) return `/browse?page=${nextPage}&genre=${encodeURIComponent(genre ?? selectedCategory.label)}`
              return `/browse?page=${nextPage}${genre ? `&genre=${encodeURIComponent(genre)}` : type ? `&type=${encodeURIComponent(type)}` : ""}`
            }}
          />
        </>
      )}
    </main>
  )
}
