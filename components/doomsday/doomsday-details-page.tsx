"use client"

import { useState } from "react"
import { DoomsdayHero } from "./doomsday-hero"
import { DoomsdayCast } from "./doomsday-cast"
import { DoomsdayTrailerGallery } from "./doomsday-trailer-gallery"
import { DoomsdayInfo, DoomsdayReleaseTimeline, DoomsdayRelatedMovie, DoomsdaySynopsis, DoomsdayUniverses } from "./doomsday-sections"
import styles from "./doomsday.module.css"

type DetailTab = "overview" | "information" | "cast" | "trailers"
const tabs: Array<{ id: DetailTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "information", label: "Information" },
  { id: "cast", label: "Cast" },
  { id: "trailers", label: "Trailers" },
]

export function DoomsdayDetailsPage() {
  const [activeTab, setActiveTab] = useState<DetailTab>("overview")
  const viewTrailers = () => {
    setActiveTab("trailers")
    document.getElementById("doomsday-tabs")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    })
  }

  return (
    <main className={styles.experience}>
      <DoomsdayHero onViewTrailers={viewTrailers} />
      <div className={styles.content}>
        <div className={styles.tabList} id="doomsday-tabs" role="tablist" aria-label="Avengers: Doomsday details">
          {tabs.map((tab) => (
            <button
              className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabButtonActive : ""}`}
              id={`doomsday-${tab.id}-tab`}
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="doomsday-tab-panel"
              onClick={() => setActiveTab(tab.id)}
            >{tab.label}</button>
          ))}
        </div>
        <div className={styles.tabContent} id="doomsday-tab-panel" role="tabpanel" aria-labelledby={`doomsday-${activeTab}-tab`} tabIndex={0}>
          {activeTab === "overview" && (
            <div className={styles.sectionStack}>
              <DoomsdaySynopsis />
              <DoomsdayUniverses />
              <DoomsdayReleaseTimeline />
              <DoomsdayRelatedMovie />
            </div>
          )}
          {activeTab === "information" && <DoomsdayInfo />}
          {activeTab === "cast" && <DoomsdayCast />}
          {activeTab === "trailers" && <DoomsdayTrailerGallery />}
        </div>
      </div>
    </main>
  )
}
