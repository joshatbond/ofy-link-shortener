import type { ReactNode } from 'react'
import { Navigate, createFileRoute } from '@tanstack/react-router'
import { SignInPanel } from '../components/auth/sign-in-panel'
import { SignOutButton } from '../components/auth/sign-out-button'
import { useSignedInUser } from '../components/auth/use-signed-in-user'
import { convex } from '../lib/convex'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  if (!convex) {
    return <Landing notice="Sign-in is not configured on this deployment." />
  }

  return <LandingSession />
}

function LandingSession() {
  const session = useSignedInUser()

  if (session.status === 'signed-in') {
    return (
      <Navigate
        to="/$userId/links"
        params={{ userId: session.userId }}
        replace
      />
    )
  }

  if (session.status === 'loading') {
    return <Landing notice="Checking session…" />
  }

  if (session.status === 'rejected') {
    return (
      <Landing notice="Sign-in requires an @ofy.org account.">
        <SignOutButton />
      </Landing>
    )
  }

  return (
    <Landing>
      <SignInPanel />
    </Landing>
  )
}

function Landing(props: { notice?: string; children?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-4 py-16">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">ShortCuts</h1>
        <p className="text-neutral-400">
          Short links for Options For Youth. Sign in with your @ofy.org Google
          account.
        </p>
      </div>
      {props.notice !== undefined ? (
        <p className="text-sm text-neutral-400">{props.notice}</p>
      ) : null}
      {props.children}
    </main>
  )
}
