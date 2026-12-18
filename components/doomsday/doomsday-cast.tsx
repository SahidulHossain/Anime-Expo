"use client"

import { useMemo, useState } from "react"
import { doomsdayCastGroups } from "@/lib/doomsday-data"
import styles from "./doomsday.module.css"

const allCast = doomsdayCastGroups.flatMap((group) => group.entries.map((entry) => ({ ...entry, groupId: group.id, groupLabel: group.label })))
const categories = [{ id: "all", label: "All cast" }, ...doomsdayCastGroups.map(({ id, label }) => ({ id, label }))]
const initial = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase()

export function DoomsdayCast() {
  const [category, setCategory] = useState<string>("all")
  const [query, setQuery] = useState("")
  const [expanded, setExpanded] = useState(false)
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    return allCast.filter((entry) => (category === "all" || entry.groupId === category) && (!search || `${entry.actor} ${entry.character} ${entry.groupLabel}`.toLocaleLowerCase().includes(search)))
  }, [category, query])
  const visible = expanded ? filtered : filtered.slice(0, 9)
  const selectedCategory = categories.find((item) => item.id === category)?.label ?? "All cast"

  return (
    <section aria-labelledby="doomsday-cast-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>Across three realities</p>
        <h2 className={styles.sectionTitle} id="doomsday-cast-title">Cast and characters</h2>
        <p className={styles.sectionDescription}>Search the ensemble or focus on a universe-spanning team.</p>
      </div>
      <div className={styles.castTools}>
        <label className="sr-only" htmlFor="doomsday-cast-search">Search actors and characters</label>
        <input id="doomsday-cast-search" className={styles.castSearch} type="search" placeholder="Search actor or character" value={query} onChange={(event) => { setQuery(event.target.value); setExpanded(false) }} />
        <div className={styles.castCategories} role="group" aria-label="Cast categories">
          {categories.map((item) => (
            <button className={`${styles.castCategory} ${category === item.id ? styles.castCategoryActive : ""}`} key={item.id} type="button" aria-pressed={category === item.id} onClick={() => { setCategory(item.id); setExpanded(false) }}>{item.label}</button>
          ))}
        </div>
        <p className={styles.castCount} aria-live="polite">{filtered.length} {filtered.length === 1 ? "cast member" : "cast members"} · {selectedCategory}</p>
      </div>
      {visible.length > 0 ? (
        <div className={styles.castGrid}>
          {visible.map((entry) => (
            <article className={styles.castCard} key={`${entry.actor}-${entry.character}`}>
              <div className={styles.castPortrait} aria-hidden="true">{initial(entry.actor)}</div>
              <div className={styles.castText}>
                <h3 className={styles.castActor}>{entry.actor}</h3>
                <p className={styles.castCharacter}>{entry.character}</p>
                {"notes" in entry && entry.notes && <p className={styles.castNote}>{entry.notes}</p>}
              </div>
            </article>
          ))}
        </div>
      ) : <p className={styles.castEmpty}>No cast members match that search. Try another name or category.</p>}
      {filtered.length > 9 && <button className={styles.showMore} type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Show fewer cast members" : `Show all ${filtered.length} cast members`}</button>}
    </section>
  )
}
