import { createFileRoute } from '@tanstack/react-router'
import { SignedInDashboard } from '../../components/dashboard/signed-in-dashboard'

export const Route = createFileRoute('/$userId/links')({
  component: LinksPage,
})

function LinksPage() {
  return (
    <main className="px-4 py-16">
      <SignedInDashboard />
    </main>
  )
}
