import { useConvexAuth, useQuery } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import type { Id } from '../../../convex/_generated/dataModel'
export function useSignedInUser(): SignedInUser {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const viewerId = useQuery(
    api.features.users.viewer,
    isAuthenticated ? {} : 'skip'
  )

  if (isLoading) {
    return { status: 'loading' }
  }
  if (!isAuthenticated) {
    return { status: 'signed-out' }
  }
  if (viewerId === undefined) {
    return { status: 'loading' }
  }
  if (viewerId === null) {
    return { status: 'rejected' }
  }
  return { status: 'signed-in', userId: viewerId }
}
export type SignedInUser =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'rejected' }
  | { status: 'signed-in'; userId: Id<'users'> }
