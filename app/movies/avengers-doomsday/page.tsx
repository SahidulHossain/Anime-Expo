import type { Metadata } from "next"
import { DoomsdayDetailsPage } from "@/components/doomsday/doomsday-details-page"
import { doomsdayData } from "@/lib/doomsday-data"

export const metadata: Metadata = {
  title: `${doomsdayData.title} — Movie Details | AnimExpo`,
  description: "Enter the multiverse-spanning Avengers: Doomsday event. Explore its story, cast, production, release timeline, and trailers.",
  openGraph: {
    title: `${doomsdayData.title} — AnimExpo`,
    description: doomsdayData.premise.summary,
    images: ["/doomsday-main.webp"],
    type: "website",
  },
}

export default function AvengersDoomsdayMoviePage() {
  return <DoomsdayDetailsPage />
}
