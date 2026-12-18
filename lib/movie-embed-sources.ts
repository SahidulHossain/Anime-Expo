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
    embedUrl: "https://player.vidfast.vc/movie/tt21357150",
  },
  {
    id: "server_2",
    label: "Server 2",
    language: "Multi Language",
    embedUrl: "https://www.vidy.st/movie/1003596?color=DC2626",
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
