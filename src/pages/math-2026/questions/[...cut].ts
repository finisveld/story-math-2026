import type { APIRoute } from 'astro'

// Bookmarks shared while developing the question cut now open the matching edition.
export function getStaticPaths() {
  return import.meta.env.DEV ? ['full','short'].map(cut=>({params:{cut}})) : []
}
export const GET: APIRoute = ({params,redirect}) =>
  redirect('/math-2026/'+(params.cut==='short'?'short/':''),302)
