import { assertOfyOrgEmail } from './ofyEmail'
export function googleAccountProfile(profile: GoogleProfile) {
  return {
    id: profile.sub,
    name: profile.name,
    email: assertOfyOrgEmail(profile.email ?? ''),
    image: profile.picture,
    emailVerified: profile.email_verified === true,
  }
}
type GoogleProfile = {
  sub: string
  name?: string | null
  email?: string | null
  picture?: string | null
  email_verified?: boolean | null
}
