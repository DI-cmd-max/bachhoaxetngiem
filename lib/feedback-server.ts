import 'server-only';
import {createHmac} from 'node:crypto';
import {neon} from '@neondatabase/serverless';
import {authConfigured, getCurrentUser} from './site-auth';
import {FeedbackError} from './feedback-http';
import type {FeedbackItem,FeedbackStore} from './feedback';

export const feedbackConfigured=()=>!!process.env.DATABASE_URL?.trim();
export async function feedbackModerator(){
  if(!authConfigured())return false;
  const user=await getCurrentUser(),email=process.env.CONTRIBUTION_MODERATOR_EMAIL?.trim().toLowerCase();
  return !!(user&&email&&user.email.toLowerCase()===email);
}
export function feedbackSender(request:Request){
  const address=process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-forwarded-for')||'unknown' : 'local-development';
  // Store an application-specific digest, never the visitor's raw IP address.
  return createHmac('sha256',process.env.DATABASE_URL||'unconfigured').update('feedback-v1:'+address.split(',')[0].trim()).digest('hex');
}
export function feedbackStore():FeedbackStore{
  if(!feedbackConfigured())throw new FeedbackError('Mục góp ý chưa sẵn sàng tiếp nhận. Nội dung của bạn vẫn được giữ; hãy quay lại sau nhé.',503);
  const sql=neon(process.env.DATABASE_URL!);
  return {
    async receipt(id,sender){return (await sql.query('SELECT id FROM website_feedback WHERE id=$1 AND sender_key=$2',[id,sender])).length>0;},
    async create(input,sender,now){
      const bucket=Math.floor(now/600000);
      const results=await sql.transaction([
        sql.query('INSERT INTO feedback_limits (sender_key,bucket,attempts) VALUES ($1,$2,1) ON CONFLICT (sender_key,bucket) DO UPDATE SET attempts=feedback_limits.attempts+1',[sender,bucket]),
        sql.query("INSERT INTO website_feedback (id,sender_key,kind,message,name,email,source,status,created_at) SELECT $1,$2,$3,$4,$5,$6,$7,'new',$8 FROM feedback_limits WHERE sender_key=$2 AND bucket=$9 AND attempts<=10 ON CONFLICT (id) DO NOTHING RETURNING id",[input.id,sender,input.kind,input.message,input.name,input.email,input.source,now,bucket]),
        sql.query('DELETE FROM feedback_limits WHERE bucket<$1',[bucket-144]),
      ]);
      return results[1].length>0;
    },
    async list(status,cursor){
      const params:(string|number)[]=[],predicates=['1=1'];
      if(status){params.push(status);predicates.push('status=$'+params.length);}
      if(cursor){params.push(cursor.time,cursor.id);predicates.push('(created_at,id)<($'+(params.length-1)+',$'+params.length+')');}
      const rows=await sql.query('SELECT id,kind,message,name,email,source,status,created_at FROM website_feedback WHERE '+predicates.join(' AND ')+' ORDER BY created_at DESC,id DESC LIMIT 31',params);
      return rows.map(row=>({...row,createdAt:Number(row.created_at)})) as FeedbackItem[];
    },
    async update(id,status){return (await sql.query('UPDATE website_feedback SET status=$1 WHERE id=$2 RETURNING id',[status,id])).length>0;},
  };
}
