import Link from "next/link"
import { ArrowLeft, Shield } from "lucide-react"
import { MovieEmbedPlayer } from "@/components/anime/movie-embed-player"

export const metadata = {
  title: "Avengers: Doomsday — AnimExpo",
  description: "Choose an available language server for Avengers: Doomsday on AnimExpo.",
}

export default function AvengersDoomsdayPage() {
  return (
    <main className="min-h-[70vh] bg-background px-4 pb-24 pt-[calc(var(--site-header-height)+2rem)] sm:px-6 sm:pb-28 sm:pt-[calc(var(--site-header-height)+3rem)]">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-8 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm font-medium text-white/75 transition-colors hover:border-emerald-400/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to AnimExpo
        </Link>

        <header className="mb-7 border-l-2 border-emerald-400 pl-4 sm:mb-9 sm:pl-6">
          <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-400 sm:text-xs">
            <Shield className="size-3.5" aria-hidden="true" /> AnimExpo premiere room
          </p>
          <h1 className="text-balance text-2xl font-black tracking-tight text-white sm:text-4xl">Avengers: Doomsday</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">Choose a language server. Playback is available only when an approved embed source has been configured.</p>
        </header>

        <MovieEmbedPlayer />
      </div>
    </main>
  )
}
