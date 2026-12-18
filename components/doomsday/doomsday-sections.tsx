import { ExternalLink } from "lucide-react"
import { doomsdayData, formatDoomsdayDate } from "@/lib/doomsday-data"
import styles from "./doomsday.module.css"

export function DoomsdayInfo() {
  const d = doomsdayData
  const groups = [
    { title: "Directors", names: d.crew.directors },
    { title: "Screenwriters", names: d.crew.screenwriters },
    { title: "Additional literary material", names: d.crew.additionalLiteraryMaterial },
    { title: "Producers", names: d.crew.producers },
    { title: "Cinematography", names: d.crew.cinematography },
    { title: "Editors", names: d.crew.editors },
    { title: "Music", names: [d.crew.musicComposer] },
  ]

  return (
    <section aria-labelledby="doomsday-information-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>The production record</p>
        <h2 className={styles.sectionTitle} id="doomsday-information-title">Information</h2>
        <p className={styles.sectionDescription}>Franchise context, release profile, and the creative team behind the multiverse event.</p>
      </div>
      <div className={styles.infoGrid}>
        <InfoCard label="Franchise" value={d.franchise.name} />
        <InfoCard label="Phase" value={d.franchise.phase} />
        <InfoCard label="Saga" value={d.franchise.saga} />
        <InfoCard label="MCU film number" value={`#${d.franchise.mcuFilmNumber}`} />
        <InfoCard label="Avengers film number" value={`#${d.franchise.avengersFilmNumber}`} />
        <InfoCard label="Original working title" value={d.originalWorkingTitle} />
        <InfoCard label="Runtime" value={`${d.runtimeMinutes.min}–${d.runtimeMinutes.max} minutes (estimated)`} />
        <InfoCard label="Country" value={d.country} />
        <InfoCard label="Languages" value={d.languages.join(", ")} />
        <InfoCard label="Production" value={d.productionCompanies.join(" · ")} />
        <InfoCard label="Distribution" value={d.distributor} />
        <InfoCard label="Estimated budget" value={`$${d.budgetUsdEstimate.toLocaleString("en-US")} USD`} />
      </div>
      {groups.map((group) => (
        <div className={styles.infoGroup} key={group.title}>
          <h3 className={styles.infoGroupTitle}>{group.title}</h3>
          <ul className={styles.infoNames}>
            {group.names.map((name) => <li className={styles.infoName} key={name}>{name}</li>)}
          </ul>
        </div>
      ))}
    </section>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return <div className={styles.infoCard}><p className={styles.infoLabel}>{label}</p><p className={styles.infoValue}>{value}</p></div>
}

export function DoomsdaySynopsis() {
  return (
    <section aria-labelledby="doomsday-synopsis-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>One reality at a time</p>
        <h2 className={styles.sectionTitle} id="doomsday-synopsis-title">The story</h2>
      </div>
      <div className={styles.synopsisPanel}>
        <p className={styles.synopsisText}>{doomsdayData.premise.summary}</p>
      </div>
    </section>
  )
}

export function DoomsdayUniverses() {
  return (
    <section aria-labelledby="doomsday-universes-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>Three worlds. One collision.</p>
        <h2 className={styles.sectionTitle} id="doomsday-universes-title">The Multiverse</h2>
      </div>
      <div className={styles.universeGrid}>
        {doomsdayData.premise.universes.map((universe) => (
          <article className={styles.universeCard} key={universe.designation}>
            <h3 className={styles.universeCode}>{universe.designation}</h3>
            <div className={styles.universeTeams}>
              {universe.teams.map((team) => <span className={styles.universeTeam} key={team}>{team}</span>)}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function DoomsdayReleaseTimeline() {
  const d = doomsdayData.releaseInfo
  const milestones = [
    { date: d.worldPremiere.date, title: "World premiere", note: d.worldPremiere.venue },
    { date: d.internationalRollout.date, title: "International rollout", note: d.internationalRollout.notes },
    { date: d.indiaTheatricalRelease, title: "India theatrical release", note: "Theatrical release" },
    { date: d.usTheatricalRelease, title: "US theatrical release", note: "Theatrical release" },
  ]
  return (
    <section aria-labelledby="doomsday-release-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>A global event</p>
        <h2 className={styles.sectionTitle} id="doomsday-release-title">Release timeline</h2>
      </div>
      <ol className={styles.timeline}>
        {milestones.map((milestone) => (
          <li className={styles.timelineItem} key={milestone.title}>
            <span className={styles.timelineDot} aria-hidden="true" />
            <div className={styles.timelineCard}>
              <p className={styles.timelineDate}>{formatDoomsdayDate(milestone.date)}</p>
              <h3 className={styles.timelineTitle}>{milestone.title}</h3>
              <p className={styles.timelineNote}>{milestone.note}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className={styles.releaseNotice}>{d.distributionFormat}. A streaming release date has not been announced.</p>
    </section>
  )
}

export function DoomsdayRelatedMovie() {
  return (
    <section aria-labelledby="doomsday-sequel-title">
      <div className={styles.sectionHeader}>
        <p className={styles.sectionKicker}>The saga continues</p>
        <h2 className={styles.sectionTitle} id="doomsday-sequel-title">Next in the multiverse</h2>
      </div>
      <article className={styles.relatedCard}>
        <div className={styles.relatedContent}>
          <p className={styles.sectionKicker}>Scheduled theatrical release</p>
          <h3 className={styles.relatedTitle}>{doomsdayData.directSequel.title.toUpperCase()}</h3>
          <p className={styles.relatedDate}>{formatDoomsdayDate(doomsdayData.directSequel.scheduledReleaseDate)}</p>
          <p className={styles.infoNote}>Direct sequel to Avengers: Doomsday</p>
        </div>
      </article>
    </section>
  )
}
