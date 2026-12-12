import 'server-only';
import { neon } from '@neondatabase/serverless';
import { del, get, put } from '@vercel/blob';
import { authConfigured, getCurrentUser, type SiteUser } from './site-auth';
import {ContributionError} from './contribution-input';
export {ContributionError,sameOrigin,contributionColumns,contributionView} from './contribution-input';

export function storageConfigured() {
  return !!(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN));
}
export function contributionsConfigured() {
  return authConfigured() && !!process.env.DATABASE_URL && storageConfigured() && !!process.env.CONTRIBUTION_MODERATOR_EMAIL?.trim();
}
export function contributionSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new ContributionError('Mục đóng góp đang được thiết lập. Bạn hãy quay lại sau nhé.', 503);
  return neon(url);
}
function requireStorage() {
  if (!storageConfigured()) throw new ContributionError('Chưa thể lưu ảnh. Nội dung của bạn vẫn được giữ trong biểu mẫu.', 503);
}
export async function saveContributionImage(id: string, bytes: Uint8Array, contentType: string) {
  requireStorage();
  const file = await put(`contributions/${id}`, Buffer.from(bytes), { access: 'private', contentType, addRandomSuffix: false });
  return file.url;
}
export async function readContributionImage(key: string) {
  requireStorage();
  const file = await get(key, { access: 'private' });
  return file?.statusCode === 200 ? file.stream : null;
}
export async function deleteContributionImage(key: string) {
  requireStorage();
  await del(key);
}
export function moderator(user: SiteUser | null): boolean {
  const configured = process.env.CONTRIBUTION_MODERATOR_EMAIL;
  return !!(user && configured && user.email.toLowerCase() === configured.trim().toLowerCase());
}
export async function requireContributor() {
  const user = await getCurrentUser();
  if (!user) throw new ContributionError('Bạn cần đăng nhập và xác minh email để gửi nội dung.', 401);
  return user;
}
export function contributionFailure(error: unknown) {
  if (error instanceof ContributionError) return Response.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store' } });
  console.error('Contribution service unavailable:', error instanceof Error ? error.name : 'unknown');
  return Response.json({ error: 'Chưa thể hoàn tất. Nội dung của bạn vẫn được giữ; vui lòng thử lại.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
