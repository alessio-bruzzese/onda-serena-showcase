import type { ListingData } from "@/types/listing"

const ACTOR_ID = "tri_angle~airbnb-rooms-urls-scraper"
const POLL_INTERVAL_MS = 5_000
const MAX_WAIT_MS = 5 * 60_000 // 5 minutes max

export async function scrapeListingFromUrl(airbnbUrl: string): Promise<ListingData> {
  const token = process.env.APIFY_API_TOKEN
  if (!token) {
    throw new Error("APIFY_API_TOKEN n'est pas configuré dans les variables d'environnement")
  }

  // 1. Start the run asynchronously
  const startRes = await fetch(
    `https://api.apify.com/v2/acts/${ACTOR_ID}/runs?token=${token}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startUrls: [{ url: airbnbUrl }], locale: "fr-FR" }),
    }
  )

  if (!startRes.ok) {
    const text = await startRes.text()
    throw new Error(`Apify a retourné ${startRes.status}: ${text.slice(0, 300)}`)
  }

  const { data: run } = await startRes.json() as { data: { id: string } }
  const runId = run.id

  // 2. Poll until SUCCEEDED or terminal failure
  const deadline = Date.now() + MAX_WAIT_MS

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS))

    const statusRes = await fetch(
      `https://api.apify.com/v2/actor-runs/${runId}?token=${token}`
    )
    if (!statusRes.ok) continue

    const { data: runData } = await statusRes.json() as { data: { status: string } }

    if (runData.status === "SUCCEEDED") break

    if (["FAILED", "ABORTED", "TIMED-OUT"].includes(runData.status)) {
      throw new Error(`Le run Apify a échoué avec le statut : ${runData.status}`)
    }
    // RUNNING or READY → keep polling
  }

  // 3. Fetch dataset items
  const itemsRes = await fetch(
    `https://api.apify.com/v2/actor-runs/${runId}/dataset/items?token=${token}`
  )

  if (!itemsRes.ok) {
    throw new Error(`Impossible de récupérer les résultats Apify (${itemsRes.status})`)
  }

  const items: unknown[] = await itemsRes.json()
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Apify n'a retourné aucun résultat pour cette annonce")
  }

  return items[0] as ListingData
}
