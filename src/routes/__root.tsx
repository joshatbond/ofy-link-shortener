import { Outlet, createRootRoute } from '@tanstack/react-router'
import { useMobileButtonHaptics } from '@/hooks/use-mobile-button-haptics'

export const Route = createRootRoute({
  component() {
    useMobileButtonHaptics()

    return <Outlet />
  },
})
