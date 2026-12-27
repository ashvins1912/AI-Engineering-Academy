import { lazy, Suspense } from 'react'
const Files = lazy(() => import('./ReferenceFiles'))
export function ReferencePanel({pillar}: {pillar:string}) {
  return <Suspense fallback={<p>Loading files…</p>}><Files pillar={pillar}/></Suspense>
}
