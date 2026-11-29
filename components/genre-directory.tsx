"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import type { GenreCardData } from "@/lib/anilist-genres"

export function GenreDirectory({ categories }: { categories: GenreCardData[] }) {
  const [query, setQuery] = useState("")
  const filteredCategories = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("en")
    return normalized
      ? categories.filter((category) => category.label.toLocaleLowerCase("en").includes(normalized))
      : categories
  }, [categories, query])

  return (
    <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-7xl px-4 pb-28 pt-8 sm:pt-12">
      <div className="mb-6 flex flex-col gap-5 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">Explore</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Genres</h1>
          <p className="mt-2 text-sm text-muted-foreground">Explore anime by genre, theme, and setting.</p>
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Find a genre</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a genre..."
            autoComplete="off"
            className="h-11 w-full rounded-full border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-primary/60 focus:ring-4 focus:ring-primary/10"
          />
        </label>
      </div>

      <p className="sr-only" aria-live="polite">{filteredCategories.length} genres shown</p>
      {filteredCategories.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filteredCategories.map((category, index) => (
            <Link
              key={category.slug}
              href={`/browse?category=${encodeURIComponent(category.slug)}`}
              aria-label={`Browse ${category.label} anime`}
              className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-card shadow-sm shadow-black/10 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-primary/55 hover:shadow-xl hover:shadow-black/30 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transform-none motion-reduce:transition-none"
            >
              {category.image && (
                <img
                  src={category.image}
                  alt=""
                  aria-hidden="true"
                  loading={index < 4 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              )}
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <h2 className="absolute inset-x-3 bottom-3 line-clamp-2 text-base font-bold text-white drop-shadow sm:inset-x-4 sm:bottom-4 sm:text-lg">
                {category.label}
              </h2>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-12 text-center">
          <p className="font-semibold">No genres found</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another search.</p>
        </div>
      )}
    </main>
  )
}
