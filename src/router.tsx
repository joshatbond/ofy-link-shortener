import { createRouter } from '@tanstack/react-router'
import { ConvexReactClient } from 'convex/react'
import { routeTree } from './routeTree.gen'

const convexUrl = import.meta.env.VITE_CONVEX_URL

if (!convexUrl) {
  throw new Error('VITE_CONVEX_URL is not set')
}

export const convex = new ConvexReactClient(convexUrl)
export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultPreloadStaleTime: 0,
  defaultErrorComponent: err => <p>{err.info?.componentStack}</p>,
  defaultNotFoundComponent: () => <p>Not found</p>,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
