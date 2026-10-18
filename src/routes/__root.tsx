import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { Outlet, createRootRoute } from '@tanstack/react-router'
import { convex } from '../lib/convex'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  const shell = (
    <div className="min-h-screen bg-neutral-950 text-neutral-50">
      <Outlet />
    </div>
  )

  if (!convex) {
    return shell
  }

  return <ConvexAuthProvider client={convex}>{shell}</ConvexAuthProvider>
}
