'use client';
import {useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ChevronDown,Search} from 'lucide-react';
import bank from '@/lib/lab-questions.json';
import {normalize} from '@/lib/atlas-data';

const categories=[...new Set(bank.questions.map(question=>question.category))];
const sources=new Map(bank.sources.map(source=>[source.id,source]));
const pageSize=12;
const newTopics=[
 {label:'Đường niệu',category:'Đường huyết và đường niệu'},
 {label:'Đông máu',category:'Đông máu'},
 {label:'Tuyến giáp',category:'Tuyến giáp'},
 {label:'Troponin T / I',category:'Dấu ấn tim'},
];
export default function QuestionBank(){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('Tất cả'),[page,setPage]=useState(1);
 const terms=normalize(query.trim()).split(/\s+/).filter(Boolean);
 const filtered=bank.questions.filter(question=>{
  if(category!=='Tất cả'&&question.category!==category)return false;
  const searchable=normalize([question.id,question.category,question.question,question.topic,...question.aliases].join(' '));
  return terms.every(term=>searchable.includes(term));
 });
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
 const visible=filtered.slice((page-1)*pageSize,page*pageSize);
 function changePage(value:number){setPage(value);document.getElementById('question-results')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
 return <div className="question-bank">
  <div className="question-welcome"><BookOpen size={30}/><div><strong>{bank.questions.length} câu hỏi hiện có</strong><p>“1000 câu hỏi xét nghiệm” là chuyên mục được bổ sung dần: huyết học, sinh hoá, đông máu, tuyến giáp và chất lượng mẫu. Thử tự trả lời, rồi bấm “Xem câu trả lời” để mở giải thích và nguồn đọc thêm.</p></div></div>
  <div className="question-new-topics" aria-label="Chủ đề mới bổ sung"><strong>Mới bổ sung</strong>{newTopics.map(topic=><button type="button" key={topic.category} aria-pressed={category===topic.category} onClick={()=>{setCategory(topic.category);setQuery('');setPage(1);}}>{topic.label}<span>{bank.questions.filter(question=>question.category===topic.category).length}</span></button>)}<button type="button" aria-pressed={category==='Tất cả'} onClick={()=>{setCategory('Tất cả');setQuery('');setPage(1);}}>Tất cả</button></div>
  <div className="question-filters"><label className="question-search"><Search size={19}/><span className="sr-only">Tìm câu hỏi</span><input value={query} onChange={event=>{setQuery(event.target.value);setPage(1);}} placeholder="Tìm PT, aPTT, FT4 TSH, troponin, đường niệu…" type="search"/></label><label className="question-category">Nhóm câu hỏi<select value={category} onChange={event=>{setCategory(event.target.value);setPage(1);}}><option>Tất cả</option>{categories.map(item=><option key={item}>{item}</option>)}</select></label></div>
  <div className="question-results-heading" id="question-results"><p role="status">{filtered.length?`${filtered.length} câu phù hợp · Hiển thị ${(page-1)*pageSize+1}–${Math.min(page*pageSize,filtered.length)}`:'Chưa tìm thấy câu phù hợp'}</p><a href="/huyet-hoc">Ôn atlas huyết học ↗</a></div>
  <div className="question-list" key={`${category}:${query}:${page}`}>{visible.map(question=><article className="question-card" key={question.id} id={question.id}><div className="question-meta"><span>{question.id.replace('Q','#')}</span><span>{question.category}</span><span>{question.topic}</span></div><h2>{question.question}</h2><details className="question-answer"><summary><span className="answer-closed">Xem câu trả lời</span><span className="answer-open">Ẩn câu trả lời</span><ChevronDown size={18}/></summary><div className="question-answer-body"><p>{question.answer}</p><div className="question-sources"><strong>Đọc thêm tại nguồn</strong>{question.sourceIds.map(id=>{const source=sources.get(id);return source?<a key={id} href={source.url} target="_blank" rel="noreferrer">{source.title}<small>{source.organization} ↗</small></a>:null;})}</div></div></details></article>)}</div>
  {!filtered.length&&<div className="question-empty"><p>Thử từ khoá ngắn hơn hoặc chọn tất cả nhóm.</p><button type="button" onClick={()=>{setQuery('');setCategory('Tất cả');setPage(1);}}>Xoá bộ lọc</button></div>}
  {filtered.length>pageSize&&<nav className="question-pagination" aria-label="Phân trang câu hỏi"><button type="button" disabled={page===1} onClick={()=>changePage(page-1)}><ArrowLeft size={17}/>Trước</button><span>Trang {page} / {pages}</span><button type="button" disabled={page===pages} onClick={()=>changePage(page+1)}>Tiếp<ArrowRight size={17}/></button></nav>}
  <p className="heme-review-note">Biên soạn cho học tập, đối chiếu nguồn ngày 17/10/2026. Khi xử lý mẫu thực tế, áp dụng hướng dẫn của phương pháp và quy trình đã thẩm định tại đơn vị.</p>
 </div>;
}
