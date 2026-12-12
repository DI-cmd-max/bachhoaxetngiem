import {feedbackIdPattern, feedbackKinds, feedbackReference, feedbackStatuses, safeFeedbackSource, type FeedbackInput, type FeedbackStatus, type FeedbackStore} from './feedback';

export class FeedbackError extends Error {
  constructor(message:string, public status=400){super(message);}
}
export function feedbackJson(data:unknown,status=200){
  return Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
export function feedbackFailure(error:unknown){
  if(error instanceof FeedbackError) return feedbackJson({error:error.message},error.status);
  console.error('Feedback service unavailable:',error instanceof Error ? error.name : 'unknown');
  return feedbackJson({error:'Chưa gửi được góp ý. Nội dung vẫn được giữ trong biểu mẫu; bạn thử lại sau nhé.'},503);
}
export function feedbackSameOrigin(request:Request){
  const url=new URL(request.url), host=request.headers.get('host')||url.host;
  const protocol=request.headers.get('x-forwarded-proto')?.split(',')[0].trim()||url.protocol.slice(0,-1);
  if(!['http','https'].includes(protocol)||request.headers.get('origin')!==protocol+'://'+host||request.headers.get('sec-fetch-site')==='cross-site'){
    throw new FeedbackError('Phiên gửi chưa hợp lệ. Bạn tải lại trang rồi thử nhé.',403);
  }
}
export async function feedbackBody(request:Request):Promise<Record<string,unknown>>{
  const max=16384;
  if(!request.headers.get('content-type')?.startsWith('application/json')) throw new FeedbackError('Nội dung gửi chưa hợp lệ.',415);
  if(Number(request.headers.get('content-length')||0)>max) throw new FeedbackError('Nội dung góp ý quá dài.',413);
  if(!request.body) throw new FeedbackError('Chưa có nội dung góp ý.');
  const reader=request.body.getReader(), chunks:Uint8Array[]=[];let size=0;
  while(true){
    const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
    if(size>max){await reader.cancel();throw new FeedbackError('Nội dung góp ý quá dài.',413);}chunks.push(value);
  }
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  try {const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||typeof data!=='object'||Array.isArray(data))throw new Error();return data;}
  catch {throw new FeedbackError('Nội dung gửi chưa hợp lệ.');}
}
export function validateFeedback(data:Record<string,unknown>):FeedbackInput{
  const field=(key:string)=>typeof data[key]==='string'?(data[key] as string).trim():'';
  const id=field('id'),kind=field('kind'),message=field('message'),name=field('name'),email=field('email'),source=field('source');
  if(field('website'))throw new FeedbackError('Chưa thể xác nhận biểu mẫu này. Bạn tải lại trang nhé.');
  if(!feedbackIdPattern.test(id))throw new FeedbackError('Phiên gửi đã hết hạn. Bạn tải lại trang nhé.');
  if(!feedbackKinds.some(item=>item.value===kind))throw new FeedbackError('Bạn chọn loại góp ý nhé.');
  if(message.length<20||message.length>3000)throw new FeedbackError('Nội dung góp ý cần từ 20 đến 3.000 ký tự.');
  if(name.length>60||email.length>254||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))throw new FeedbackError('Bạn kiểm tra lại tên hoặc email nhé.');
  if(source&&!safeFeedbackSource(source))throw new FeedbackError('Đường dẫn cần bắt đầu bằng / và thuộc website này.');
  return {id,kind:kind as FeedbackInput['kind'],message,name,email,source};
}
export async function submitFeedback(request:Request,store:FeedbackStore,sender:string){
  feedbackSameOrigin(request);
  const input=validateFeedback(await feedbackBody(request));
  if(await store.receipt(input.id,sender))return feedbackJson({id:input.id,reference:feedbackReference(input.id)});
  const created=await store.create(input,sender,Date.now());
  if(!created&&!(await store.receipt(input.id,sender)))throw new FeedbackError('Bạn đã gửi nhiều góp ý trong thời gian ngắn. Vui lòng thử lại sau 10 phút.',429);
  return feedbackJson({id:input.id,reference:feedbackReference(input.id)},created?201:200);
}
export async function listFeedback(request:Request,store:FeedbackStore,allowed:boolean){
  if(!allowed)throw new FeedbackError('Chỉ người quản trị được xem góp ý.',403);
  const params=new URL(request.url).searchParams, status=params.get('status')||'all';
  if(status!=='all'&&!Object.hasOwn(feedbackStatuses,status))throw new FeedbackError('Trạng thái chưa hợp lệ.');
  let cursor=null;
  const before=params.get('before');
  if(before){
    const dot=before.indexOf('.'),time=Number(before.slice(0,dot)),id=before.slice(dot+1);
    if(dot<1||!Number.isSafeInteger(time)||time<0||!feedbackIdPattern.test(id))throw new FeedbackError('Trang chưa hợp lệ.');
    cursor={time,id};
  }
  const result=await store.list(status==='all'?null:status as FeedbackStatus,cursor),items=result.slice(0,30),last=items.at(-1);
  return feedbackJson({items,next:result.length>30&&last?String(last.createdAt)+'.'+last.id:null});
}
export async function updateFeedback(request:Request,id:string,store:FeedbackStore,allowed:boolean){
  if(!allowed)throw new FeedbackError('Chỉ người quản trị được xử lý góp ý.',403);
  feedbackSameOrigin(request);
  const data=await feedbackBody(request);
  if(!feedbackIdPattern.test(id)||typeof data.status!=='string'||!Object.hasOwn(feedbackStatuses,data.status))throw new FeedbackError('Trạng thái chưa hợp lệ.');
  if(!(await store.update(id,data.status as FeedbackStatus)))throw new FeedbackError('Không tìm thấy góp ý này.',404);
  return feedbackJson({status:data.status});
}
