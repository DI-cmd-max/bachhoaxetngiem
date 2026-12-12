import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
if (!process.env.DATABASE_URL && process.argv.includes('--optional')) { console.log('Chưa có DATABASE_URL: bỏ qua migration.'); process.exit(0); }
if (!process.env.DATABASE_URL) throw new Error('Thiếu DATABASE_URL. Kết nối đúng database của dự án trước khi chạy migration.');
const sql = neon(process.env.DATABASE_URL);
const directory = new URL('../db/migrations/', import.meta.url);
for (const name of (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()) {
  const source = await readFile(new URL(name, directory), 'utf8');
  const statements = source.split(';').map(value => value.trim()).filter(Boolean);
  await sql.transaction(statements.map(statement => sql.query(statement, [])));
  console.log('Đã áp dụng: ' + name);
}
console.log('Đã chuẩn bị bảng đóng góp và góp ý. Không xóa dữ liệu hiện có.');
