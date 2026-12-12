export const feedbackKinds = [
  {value:'noi-dung', label:'Góp ý nội dung'},
  {value:'bao-loi', label:'Báo lỗi website'},
  {value:'tai-lieu', label:'Đề xuất / cập nhật tài liệu'},
  {value:'giao-dien', label:'Góp ý giao diện'},
  {value:'khac', label:'Ý kiến khác'},
] as const;
export type FeedbackKind = typeof feedbackKinds[number]['value'];
export const feedbackStatuses = {new:'Mới nhận', in_progress:'Đang xem xét', done:'Đã xử lý'} as const;
export type FeedbackStatus = keyof typeof feedbackStatuses;
export type FeedbackInput = {id:string; kind:FeedbackKind; message:string; name:string; email:string; source:string};
export type FeedbackItem = FeedbackInput & {status:FeedbackStatus; createdAt:number};
export type FeedbackCursor = {time:number; id:string} | null;
export interface FeedbackStore {
  receipt(id:string, sender:string):Promise<boolean>;
  create(input:FeedbackInput, sender:string, now:number):Promise<boolean>;
  list(status:FeedbackStatus|null, cursor:FeedbackCursor):Promise<FeedbackItem[]>;
  update(id:string, status:FeedbackStatus):Promise<boolean>;
}
export const feedbackIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function feedbackReference(id:string) {return 'GY-'+id.slice(0,8).toUpperCase();}
export function safeFeedbackSource(value:string) {
  return value.length <= 500 && /^\/(?!\/)/.test(value) && !/[\\\u0000-\u001f\u007f]/.test(value) ? value : '';
}
export function feedbackLink(source:string) {
  return '/gop-y?loai=tai-lieu&trang='+encodeURIComponent(source);
}
