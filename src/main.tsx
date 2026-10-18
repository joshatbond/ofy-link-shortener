import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import './index.css'

import { convex, router } from './router'
import { ConvexAuthProvider } from '@convex-dev/auth/react'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root is missing')
}

createRoot(rootElement).render(
  <StrictMode>
    <ConvexAuthProvider
      client={convex}
      replaceURL={relativeUrl => {
        router.history.replace(relativeUrl)
      }}
    >
      <RouterProvider router={router} />
    </ConvexAuthProvider>
  </StrictMode>
)
