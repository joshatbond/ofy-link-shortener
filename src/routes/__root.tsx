import { Outlet, createRootRoute } from '@tanstack/react-router'
import { useSignedInUser } from '@/components/auth/use-signed-in-user'
import { useMobileButtonHaptics } from '@/hooks/use-mobile-button-haptics'

export const Route = createRootRoute({
  component() {
    const sessionGate = useSignedInUser()

    useMobileButtonHaptics()

    if (sessionGate !== null) {
      return sessionGate
    }

    return <Outlet />
  },
})
