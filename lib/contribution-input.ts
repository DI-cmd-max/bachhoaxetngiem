import {MAX_FORM_BYTES,MAX_IMAGE_BYTES,MAX_IMAGE_LABEL} from './contribution-limits';
import {contributionCategories,type Contribution} from './contribution-types';
import {instrumentRecords} from './knowledge-data';
export class ContributionError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}
export function sameOrigin(request: Request) {
  // Next.js may use an internal hostname in request.url behind its proxy.
  // Use the actual request Host and proxy protocol, never a supplied forwarded host.
  const url = new URL(request.url);
  const host = request.headers.get('host') || url.host;
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim() || url.protocol.slice(0,-1);
  const origin = request.headers.get('origin');
  if (!['http','https'].includes(protocol) || origin !== `${protocol}://${host}` || request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new ContributionError('Phiên gửi không hợp lệ. Hãy tải lại trang.', 403);
  }
}
export async function boundedFormData(request: Request) {
  const max = MAX_FORM_BYTES;
  if (Number(request.headers.get('content-length') || 0) > max) throw new ContributionError(`Ảnh không được vượt quá ${MAX_IMAGE_LABEL}.`, 413);
  if (!request.body || !request.headers.get('content-type')?.startsWith('multipart/form-data')) throw new ContributionError('Biểu mẫu không hợp lệ.');
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); throw new ContributionError(`Ảnh không được vượt quá ${MAX_IMAGE_LABEL}.`, 413); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new Response(bytes, { headers: { 'content-type': request.headers.get('content-type')! } }).formData();
}
export function imageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  if ([137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v)) return 'image/png';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP') return 'image/webp';
  return null;
}

export async function validateContribution(request:Request){
  const form=await boundedFormData(request);
  const field=(name:string)=>{const value=form.get(name);return typeof value==='string'?value.trim():'';};
  const title=field('title'),body=field('body'),authorName=field('authorName'),category=field('category'),instrumentId=field('instrumentId');
  if(title.length<3||title.length>140||body.length>10000||authorName.length<2||authorName.length>60)throw new ContributionError('Kiểm tra tiêu đề, tên hiển thị và độ dài nội dung.');
  if(!contributionCategories.includes(category))throw new ContributionError('Chọn chuyên mục phù hợp.');
  if(instrumentId&&(category!=='Thiết bị'||!instrumentRecords.some(item=>item.id===instrumentId)))throw new ContributionError('Model máy chưa hợp lệ.');
  if(field('rights')!=='yes')throw new ContributionError('Vui lòng xác nhận đây là nội dung bạn có quyền chia sẻ.');
  const file=form.get('image');let bytes:Uint8Array|null=null,mime:string|null=null;
  if(file&&typeof file!=='string'&&file.size>0){
    if(file.size>MAX_IMAGE_BYTES)throw new ContributionError(`Ảnh không được vượt quá ${MAX_IMAGE_LABEL}.`,413);
    bytes=new Uint8Array(await file.arrayBuffer());mime=imageMime(bytes);
    if(!mime||mime!==file.type)throw new ContributionError('Chỉ nhận ảnh JPG, PNG hoặc WebP hợp lệ.');
  }
  const contentType=field('contentType')||(bytes?'image':'article');
  if(contentType!=='image'&&contentType!=='article')throw new ContributionError('Chọn hình ảnh hoặc bài viết.');
  if(contentType==='image'&&!bytes)throw new ContributionError('Bạn chọn một ảnh để chia sẻ nhé.');
  if(contentType==='article'&&body.length<20)throw new ContributionError('Bài viết cần có ít nhất 20 ký tự.');
  return {title,body,authorName,category,instrumentId,contentType,bytes,mime};
}
export const contributionColumns='id,author_name,title,body,category,content_type,instrument_id,image_key,status,review_note,created_at';
export function contributionView(row:Record<string,unknown>):Contribution{
  return {id:String(row.id),authorName:String(row.author_name),title:String(row.title),body:String(row.body),category:String(row.category),contentType:row.content_type==='image'?'image':'article',instrumentId:row.instrument_id?String(row.instrument_id):null,imageUrl:row.image_key?`/api/contributions/${row.id}/image`:null,status:row.status as Contribution['status'],reviewNote:String(row.review_note||''),createdAt:Number(row.created_at)};
}
export function contributionCursor(value:string|null){
  if(!value)return null;
  const dot=value.indexOf('.'),time=Number(dot<0?value:value.slice(0,dot)),id=dot<0?null:value.slice(dot+1);
  if(!Number.isSafeInteger(time)||time<0||(id!==null&&!/^[a-zA-Z0-9-]{1,100}$/.test(id)))throw new ContributionError('Trang không hợp lệ.');
  return {time,id};
}
export function contributionNext(rows:Record<string,unknown>[]){const last=rows[49];return rows.length>50&&last?String(last.created_at)+'.'+String(last.id):null;}
