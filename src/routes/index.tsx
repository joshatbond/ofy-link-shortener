import { ShortcutTabs } from '@/components/landing/shortcut-tabs'
import { Button } from '@/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { MenuIcon } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <>
      <div className="bg-ofy-gray grid min-h-screen grid-rows-[auto_1fr_auto]">
        <header className="flex items-center justify-between gap-2 p-4">
          <h1 className="font-brand text-ofy-green text-5xl leading-none font-normal">
            ShortCuts
          </h1>

          <div className="grow" />

          <Button size="lg" className="bg-ofy-orange text-ofy-copy-white px-6">
            Sign in
          </Button>

          <Button variant="ghost" size="icon">
            <MenuIcon className="text-ofy-copy size-6" />
          </Button>
        </header>

        <main className="p-4">
          <div className="space-y-2 p-8">
            <h2 className="text-primary-foreground text-center text-3xl">
              Link shortening without the hassle.
            </h2>

            <p className="text-neutral-400">
              Your time is important. Skip the wait and privacy concerns of
              ad-funded shorteners.
            </p>
          </div>

          <div className="bg-ofy-blue/10 rounded-xl p-4">
            <ShortcutTabs />
          </div>
        </main>
      </div>

      <footer>
        <p>Foot things</p>
      </footer>
    </>
  )
}
