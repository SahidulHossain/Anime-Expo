export type MovieEmbedServerId = "server_1" | "server_2"

export type MovieEmbedSource = {
  id: MovieEmbedServerId
  label: string
  language: string
  embedUrl: string
}

export const doomsdayMovieSources: MovieEmbedSource[] = [
  {
    id: "server_1",
    label: "Server 1",
    language: "English",
    embedUrl: "",
  },
  {
    id: "server_2",
    label: "Server 2",
    language: "Multi Language",
    embedUrl: "",
  },
]

export function isConfiguredEmbedUrl(value: string): boolean {
  if (!value.trim()) return false

  try {
    const url = new URL(value)
    return url.protocol === "https:" && !url.username && !url.password
  } catch {
    return false
  }
}
