"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Check, LoaderCircle, Play, Shield, VideoOff } from "lucide-react"
import { doomsdayMovieSources, isConfiguredEmbedUrl, type MovieEmbedServerId } from "@/lib/movie-embed-sources"

type PlayerStatus = "loading" | "loaded" | "error" | "unavailable"

export function MovieEmbedPlayer() {
  const [selectedServer, setSelectedServer] = useState<MovieEmbedServerId>("server_1")
  const activeSource = doomsdayMovieSources.find((source) => source.id === selectedServer) ?? doomsdayMovieSources[0]
  const hasSource = isConfiguredEmbedUrl(activeSource.embedUrl)
  const [status, setStatus] = useState<PlayerStatus>(hasSource ? "loading" : "unavailable")

  useEffect(() => {
    setStatus(hasSource ? "loading" : "unavailable")
    if (!hasSource) return

    const timeout = window.setTimeout(() => setStatus("error"), 20_000)
    return () => window.clearTimeout(timeout)
  }, [activeSource.id, activeSource.embedUrl, hasSource])

  function selectServer(serverId: MovieEmbedServerId) {
    setSelectedServer(serverId)
    const source = doomsdayMovieSources.find((item) => item.id === serverId)
    setStatus(source && isConfiguredEmbedUrl(source.embedUrl) ? "loading" : "unavailable")
  }

  return (
    <section aria-labelledby="doomsday-player-heading" className="mt-8 sm:mt-12">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-400 sm:text-xs">
            <Shield className="size-3.5" aria-hidden="true" /> Secure playback
          </p>
          <h2 id="doomsday-player-heading" className="text-lg font-bold text-white sm:text-2xl">Watch Avengers: Doomsday</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-950/50 px-3 py-1.5 text-[10px] font-semibold text-emerald-200 sm:text-xs">
          <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" /> Dual source
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-emerald-500/40 bg-black shadow-[0_0_0_1px_rgba(16,185,129,0.12),0_0_34px_rgba(16,185,129,0.14)] sm:rounded-2xl">
        <div className="relative aspect-video w-full bg-black">
          {hasSource ? (
            <>
              {status !== "loaded" && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black px-5 text-center" role="status" aria-live="polite">
                  {status === "loading" && <LoaderCircle className="size-7 animate-spin text-emerald-400" aria-hidden="true" />}
                  {status === "error" && <AlertTriangle className="size-7 text-amber-300" aria-hidden="true" />}
                  <p className="text-sm font-semibold text-white">
                    {status === "loading" ? "Connecting to selected server…" : "This embed could not be confirmed"}
                  </p>
                  {status === "error" && <p className="max-w-sm text-xs leading-relaxed text-white/55">The source may be unavailable or may not allow embedding. Try the other server or check the embed URL.</p>}
                </div>
              )}
              <iframe
                key={activeSource.id}
                src={activeSource.embedUrl}
                title={`Avengers: Doomsday — ${activeSource.language} player`}
                className="absolute inset-0 size-full border-0"
                style={{ width: "100%", height: "100%" }}
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => setStatus("loaded")}
                onError={() => setStatus("error")}
              />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center" role="status" aria-live="polite">
              <span className="flex size-12 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-950/60 text-emerald-300">
                <VideoOff className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">Embed URL not configured</p>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-white/55">Add an HTTPS embed URL for {activeSource.language} in lib/movie-embed-sources.ts, or select the other server.</p>
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-3 py-2.5 sm:px-5 sm:py-4">
            <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/80 sm:text-xs"><Play className="size-3 fill-current text-emerald-400" aria-hidden="true" /> AnimExpo</span>
            <span className="rounded border border-emerald-300/25 bg-black/60 px-2 py-1 font-mono text-[9px] tracking-[0.12em] text-emerald-200/80">DOOMSDAY</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full gap-2 sm:w-auto" role="group" aria-label="Select playback server">
          {doomsdayMovieSources.map((source) => {
            const isActive = source.id === selectedServer
            return (
              <button
                key={source.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectServer(source.id)}
                className={`flex min-h-12 flex-1 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:min-w-48 sm:flex-none sm:px-4 ${isActive ? "border-emerald-400/70 bg-emerald-950/65 text-white" : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white"}`}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="text-xs font-bold">{source.label}</span>
                  <span className="truncate text-[10px] text-current/60">{source.language}</span>
                </span>
                {isActive && <Check className="size-4 shrink-0 text-emerald-300" aria-label="Selected" />}
              </button>
            )
          })}
        </div>
        <p className="flex items-center gap-1.5 text-[10px] leading-relaxed text-white/40 sm:max-w-56 sm:justify-end sm:text-right">
          <Shield className="size-3 shrink-0 text-emerald-400/70" aria-hidden="true" />
          {status === "loading" ? "Loading selected server" : status === "loaded" ? "Embed loaded; playback is not verified" : status === "error" ? "Embed unavailable or blocked" : "Waiting for an embed URL"}
        </p>
      </div>
    </section>
  )
}
