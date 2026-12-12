import 'server-only';
import { currentUser } from '@clerk/nextjs/server';

export type SiteUser = { userId: string; displayName: string; email: string; fullName: string | null };
export function authConfigured() {
  return !!(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}
export async function getCurrentUser(): Promise<SiteUser | null> {
  if (!authConfigured()) return null;
  const user = await currentUser();
  const address = user?.primaryEmailAddress;
  // Only provider-verified email can identify a contributor or moderator.
  if (!user || !address || address.verification?.status !== 'verified') return null;
  return { userId: user.id, displayName: user.fullName || address.emailAddress, email: address.emailAddress, fullName: user.fullName };
}
