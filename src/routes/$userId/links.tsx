import { Navigate, createFileRoute } from '@tanstack/react-router'
import { useSignedInUser } from '../../components/auth/use-signed-in-user'
import { SignedInDashboard } from '../../components/dashboard/signed-in-dashboard'
import { convex } from '../../lib/convex'

export const Route = createFileRoute('/$userId/links')({
  component: LinksPage,
})

function LinksPage() {
  const { userId } = Route.useParams()

  if (!convex) {
    return <Navigate to="/" replace />
  }

  return <LinksSession userId={userId} />
}

function LinksSession(props: { userId: string }) {
  const session = useSignedInUser()

  if (session.status === 'loading') {
    return (
      <main className="px-4 py-16">
        <p className="text-sm text-neutral-400">Checking session…</p>
      </main>
    )
  }

  if (session.status === 'signed-in' && session.userId === props.userId) {
    return (
      <main className="px-4 py-16">
        <SignedInDashboard />
      </main>
    )
  }

  if (session.status === 'signed-in') {
    return (
      <Navigate
        to="/$userId/links"
        params={{ userId: session.userId }}
        replace
      />
    )
  }

  return <Navigate to="/" replace />
}
