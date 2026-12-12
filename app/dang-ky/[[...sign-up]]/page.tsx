import { SignUp } from '@clerk/nextjs';
import AuthUnavailable from '@/components/auth-unavailable';
import { authConfigured } from '@/lib/site-auth';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tạo tài khoản — Bách Hoá Xét Nghiệm' };
export default function SignUpPage() {
  return <main className="auth-page"><a className="brand" href="/">Bách Hoá Xét Nghiệm</a>{authConfigured() ? <SignUp routing="path" path="/dang-ky" signInUrl="/dang-nhap" fallbackRedirectUrl="/dong-gop"/> : <AuthUnavailable/>}</main>;
}
