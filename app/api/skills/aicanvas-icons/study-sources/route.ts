import sources from './sources.json'

// Sets the icons skill may study for a concept's common picture; served, not shipped
export const dynamic = 'force-static'

export function GET() {
  return Response.json(sources, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } })
}
