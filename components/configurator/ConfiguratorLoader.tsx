'use client'
import dynamic from 'next/dynamic'

// The configurator restores the share link or the browser's saved draft, so it renders client-side only.
const Configurator = dynamic(() => import('@/components/configurator/Configurator'), {
  ssr: false,
  loading: () => <div className="cf-loading" aria-busy="true">Loading the configurator…</div>,
})

export default function ConfiguratorLoader({ familyLinks }: { familyLinks: Record<string, string> }) {
  return <Configurator familyLinks={familyLinks} />
}
