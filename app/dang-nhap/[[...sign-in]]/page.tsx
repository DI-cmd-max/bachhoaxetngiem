import { SignIn } from '@clerk/nextjs';
import AuthUnavailable from '@/components/auth-unavailable';
import { authConfigured } from '@/lib/site-auth';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Đăng nhập — Bách Hoá Xét Nghiệm' };
export default function SignInPage() {
  return <main className="auth-page"><a className="brand" href="/">Bách Hoá Xét Nghiệm</a>{authConfigured() ? <SignIn routing="path" path="/dang-nhap" signUpUrl="/dang-ky" fallbackRedirectUrl="/dong-gop"/> : <AuthUnavailable/>}</main>;
}
