/// <reference types="vite/client" />
import { convexTest } from 'convex-test'
import type { Id } from './_generated/dataModel'
import schema from './schema'
import type { TestConvex } from 'convex-test'
export const modules = import.meta.glob([
  './**/*.{js,ts}',
  '!./**/*.d.ts',
  '!./**/*.test.ts',
  '!./test.setup.ts',
])
export function initConvexTest(): ConvexTest {
  return convexTest(schema, modules)
}
export async function asAuthedUser(
  t: ConvexTest,
  options: {
    email?: string
    name?: string
  } = {}
) {
  const { userId, sessionId } = await t.run(async ctx => {
    const userId = await ctx.db.insert('users', {
      email: options.email ?? 'student@ofy.org',
      name: options.name ?? 'Test Student',
    })
    const sessionId = await ctx.db.insert('authSessions', {
      userId,
      expirationTime: Date.now() + 1000 * 60 * 60,
    })
    return { userId, sessionId }
  })

  return {
    userId: userId as Id<'users'>,
    sessionId: sessionId as Id<'authSessions'>,
    client: t.withIdentity({
      subject: `${userId}|${sessionId}`,
    }),
  }
}
export type ConvexTest = TestConvex<typeof schema>
