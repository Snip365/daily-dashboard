export type Match = { siteUrl: string; title: { native: string | null; romaji: string | null }; coverImage: { large: string } }

const query = `query ($s: String) { Page(perPage: 5) { media(search: $s, type: MANGA) {
  siteUrl title { native romaji } coverImage { large } } } }`

export async function search(title: string): Promise<Match[]> {
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables: { s: title } }),
  })
  if (!res.ok) throw new Error(res.status === 429 ? 'AniList is rate limiting. Wait a minute.' : `AniList returned ${res.status}.`)
  return (await res.json()).data.Page.media
}
