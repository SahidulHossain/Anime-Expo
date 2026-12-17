export type MovieEmbedServerId = "server-1" | "server-2"

export type MovieEmbedSource = {
  id: MovieEmbedServerId
  label: string
  language: string
  embedUrl: string | null
}

// Add verified provider hostnames and their approved embed URLs when authorized.
// Empty defaults intentionally keep the development player in its unavailable state.
export const doomsdayApprovedEmbedHosts: string[] = []

export const doomsdayMovieSources: MovieEmbedSource[] = [
  {
    id: "server-1",
    label: "Server 1",
    language: "English",
    embedUrl: null,
  },
  {
    id: "server-2",
    label: "Server 2",
    language: "Multi Language",
    embedUrl: null,
  },
]

export function isApprovedEmbedUrl(value: string | null): value is string {
  if (!value) return false

  try {
    const url = new URL(value)
    return url.protocol === "https:" && !url.username && !url.password && doomsdayApprovedEmbedHosts.includes(url.hostname)
  } catch {
    return false
  }
}
