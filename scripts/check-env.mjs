import { existsSync } from 'node:fs';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const required = ['NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', 'CLERK_SECRET_KEY', 'DATABASE_URL', 'CONTRIBUTION_MODERATOR_EMAIL'];
const missing = required.filter(name => !process.env[name]?.trim());
if (!process.env.BLOB_READ_WRITE_TOKEN && !(process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN)) missing.push('BLOB_READ_WRITE_TOKEN (hoặc BLOB_STORE_ID + VERCEL_OIDC_TOKEN)');
if (missing.length) {
  console.error('Chưa cấu hình đủ để bật gửi ảnh và duyệt bài. Biến còn thiếu:');
  for (const name of missing) console.error(`- ${name}`);
  process.exitCode = 1;
} else console.log('Đã có các biến cần thiết. Cần chạy db:migrate và kiểm tra đăng nhập → gửi → duyệt trên Preview.');
