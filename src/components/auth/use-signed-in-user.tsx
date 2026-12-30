import type { ReactNode } from 'react'
import { useLayoutEffect } from 'react'
import { useConvexAuth, useQuery } from 'convex/react'
import { useMatchRoute, useNavigate } from '@tanstack/react-router'
import { api } from '../../../convex/_generated/api'

export function useSignedInUser(): ReactNode {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const matchRoute = useMatchRoute()
  const navigate = useNavigate()
  const onIndex = matchRoute({ to: '/', fuzzy: false }) !== false
  const viewerId = useQuery(
    api.features.users.viewer,
    isAuthenticated ? {} : 'skip'
  )
  const pending = isLoading || (isAuthenticated && viewerId === undefined)
  const signedInUserId =
    !pending && isAuthenticated && viewerId ? viewerId : undefined
  const onOwnLinks =
    signedInUserId !== undefined &&
    matchRoute({
      to: '/$userId/links',
      params: { userId: signedInUserId },
      fuzzy: false,
    }) !== false
  const atDestination =
    !pending && (signedInUserId !== undefined ? onOwnLinks : onIndex)

  useLayoutEffect(() => {
    if (pending || atDestination) return

    if (!isAuthenticated || viewerId === null) {
      void navigate({ to: '/', replace: true })
      return
    }

    if (viewerId === undefined) return

    void navigate({
      to: '/$userId/links',
      params: { userId: viewerId },
      replace: true,
    })
  }, [atDestination, isAuthenticated, navigate, pending, viewerId])

  if (atDestination) return null

  return <CheckingSession />
}

function CheckingSession() {
  return (
    <main className="px-4 py-16">
      <p className="text-sm text-neutral-400">Checking session…</p>
    </main>
  )
}
