"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { doomsdayData, formatDoomsdayDate } from "@/lib/doomsday-data"
import styles from "./doomsday.module.css"

type Trailer = (typeof doomsdayData.media.trailers)[number]

function youtubeId(url: string) {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1).split("/")[0] || null
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com"].includes(parsed.hostname)) return parsed.searchParams.get("v") || parsed.pathname.split("/embed/")[1]?.split("/")[0] || null
  } catch {
    return null
  }
  return null
}

export function DoomsdayTrailerGallery() {
  const [selected, setSelected] = useState<Trailer | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selectedId = selected ? youtubeId(selected.url) : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!selected || !dialog) return
    dialog.showModal()
    return () => { if (dialog.open) dialog.close() }
  }, [selected])

  return (
    <section id="trailers" aria-labelledby="doomsday-trailers-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>The first look at the fall</p>
        <h2 className={styles.sectionTitle} id="doomsday-trailers-title">Trailer gallery</h2>
        <p className={styles.sectionDescription}>Select a video to open its player. If an embed is unavailable, use the YouTube link in the player.</p>
      </div>
      <div className={styles.trailerGrid}>
        {doomsdayData.media.trailers.map((trailer) => (
          <button className={styles.trailerCard} key={trailer.url} type="button" onClick={() => setSelected(trailer)} aria-label={`Play ${trailer.title}`}>
            <span className={styles.trailerType}>{trailer.type}</span>
            <span className={styles.trailerTitle}>{trailer.title}</span>
            <span className={styles.trailerMeta}><span>{formatDoomsdayDate(trailer.releaseDate)}</span><span>{trailer.channel}</span></span>
          </button>
        ))}
      </div>
      {selected && typeof document !== "undefined" && createPortal(
        <dialog
          ref={dialogRef}
          className={styles.modalDialog}
          aria-labelledby="doomsday-trailer-dialog-title"
          onCancel={(event) => { event.preventDefault(); setSelected(null) }}
          onClose={() => setSelected(null)}
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
            if (event.target === event.currentTarget && outside) setSelected(null)
          }}
        >
          <header className={styles.modalHeader}>
            <div>
              <p className={styles.sectionKicker}>{selected.type}</p>
              <h3 className={styles.modalTitle} id="doomsday-trailer-dialog-title">{selected.title}</h3>
            </div>
            <button className={styles.modalClose} type="button" autoFocus aria-label="Close trailer" onClick={() => setSelected(null)}>×</button>
          </header>
          <div className={styles.videoFrame}>
            {selectedId ? <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(selectedId)}?autoplay=1&rel=0`} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <div className={styles.videoFallback}>This video cannot be embedded. Open the original video on YouTube.</div>}
          </div>
          <footer className={styles.modalFooter}>
            <span>Playback availability is controlled by the video publisher.</span>
            <a className={styles.externalLink} href={selected.url} target="_blank" rel="noopener noreferrer">Open on YouTube</a>
          </footer>
        </dialog>, document.body,
      )}
    </section>
  )
}
