// Local document parsing helpers; no network services or executable document content.
export const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const median=a=>{const b=a.filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);return b.length?b[Math.floor(b.length/2)]:12};
const headingRE=/^(?:(?:chương|phần|mục|chapter|section|part|bảng|table)\s+(?:[\divxlcdm]+|[a-z])\b|(?:[IVXLCDM]+|\d+(?:\.\d+)+)\.?\s+\p{Lu})/iu;
const listRE=/^\s*(?:[•●▪◦‣–—-]\s+|(?:\d{1,3}|[a-zA-Z])(?:[.)])\s+)/u;
const normalizedHeader=s=>s.toLocaleLowerCase('vi').replace(/[\d]+/g,'#').replace(/\s+/g,' ').trim();
export function extractPDFLines(items,pageHeight,pageWidth){
 const rows=[];let row=null;
 function finish(){if(row&&row.text.trim()){row.text=row.text.trimEnd();rows.push(row)}row=null}
 for(const it of items){if(!('str'in it))continue;const str=it.str||'',t=it.transform||[],x=Number(t[4])||0,y=Number(t[5])||0,h=Math.abs(Number(it.height)||Number(t[3])||12),w=Math.max(0,Number(it.width)||str.length*h*.45);
  if(row&&(Math.abs(y-row.y)>Math.max(2.3,Math.min(row.h,h)*.32)||x<row.right-20))finish();
  if(!row)row={text:'',x,y,h,right:x,gaps:[],segments:[],pageHeight,pageWidth};
  else if(!str.trim()&&w>Math.max(18,row.h*2.4)&&row.text.trim()){row.gaps.push(w);row.text+='\t';row.right=Math.max(row.right,x+w);continue}
  else{const gap=x-row.right;if(gap>Math.max(18,h*2.4)&&row.text.trim()&&str.trim()){row.gaps.push(gap);row.text+='\t'}else if(gap>h*.13&&row.text&&!/\s$/.test(row.text)&&!/^\s|^[,.;:!?)]/.test(str))row.text+=' '}
  row.text+=str;row.h=Math.max(h,row.h);row.right=Math.max(x+w,row.right);row.segments.push({x,w,text:str}); // group same-y cells even when PDF.js marks each cell as EOL
 }
 finish();return rows;
}
function repeatedMargins(pages){
 const seen=new Map();for(const pg of pages){const keys=new Set();for(const l of pg.lines||[]){if(l.y>pg.height*.9||l.y<pg.height*.10){const key=(l.y>pg.height*.9?'T:':'B:')+normalizedHeader(l.text);if(l.text.trim().length>2)keys.add(key)}}for(const k of keys)seen.set(k,(seen.get(k)||0)+1)}
 return new Set([...seen].filter(([k,count])=>count>=2&&count>=Math.ceil(pages.length*.5)).map(([k])=>k));
}
const barePage=/^(?:(?:trang|page)\s*)?[-–—]?\s*\d{1,4}(?:\s*(?:\/|of|trên)\s*\d{1,4})?\s*[-–—]?$/iu;
function isHeading(l,bodyH){const s=l.text.trim();return (headingRE.test(s)&&s.length<135)||(l.h>bodyH*1.22&&s.length<145&&!/[.!?;]$/.test(s))||(s.length>3&&s.length<95&&/\p{L}/u.test(s)&&s===s.toLocaleUpperCase('vi')&&!listRE.test(s)&&!/[.!?]$/.test(s))}
function bracket(l){return /^\s*[“"«]/u.test(l.text.trim())}
function classify(l,base,bodyH){if(l.gaps.length||/\t/.test(l.text))return 'table';if(listRE.test(l.text))return 'list';if(isHeading(l,bodyH))return 'heading';if(bracket(l)&&l.x>base+bodyH*1.3)return 'quote';return 'text'}
export function reflowPDFPages(pages){
 const repeated=repeatedMargins(pages);const result=[];let removed=0,scans=0,complex=0;
 for(let idx=0;idx<pages.length;idx++){const pg=pages[idx];let title='Trang '+(idx+1);
  if(pg.image){scans++;const html='<figure><img src="'+pg.image+'" alt="Trang PDF gốc '+(idx+1)+'"><figcaption>Trang ảnh gốc · chưa OCR</figcaption></figure>';result.push({title,raw:html,reflow:html,scan:true});continue}
  const original=pg.lines||[];const raw=original.filter(x=>x.text.trim()).map(x=>'<p class="pdf-original-line">'+escapeHTML(x.text.replace(/\t/g,'    '))+'</p>').join('');
  const lines=original.filter(l=>{const margin=l.y>pg.height*.90||l.y<pg.height*.10;const key=(l.y>pg.height*.9?'T:':'B:')+normalizedHeader(l.text);if(margin&&(barePage.test(l.text.trim())||repeated.has(key))){removed++;return false}return true});
  const base=lines.length?Math.min(...lines.map(x=>x.x)):0,bodyH=median(lines.map(x=>x.h));
  const gaps=[];for(let i=1;i<lines.length;i++){const g=lines[i-1].y-lines[i].y;if(g>bodyH*.6&&g<bodyH*3.5)gaps.push(g)}
  const step=median(gaps)||bodyH*1.25;
  // Detect a large two-column jump. Do not reorder; preserve line layout for ambiguous material.
  const reset=lines.some((l,i)=>i>1&&l.y-lines[i-1].y>pg.height*.29&&Math.abs(l.x-lines[i-1].x)>pg.width*.22);
  if(reset){complex++;result.push({title,raw,reflow:'<div class="pdf-complex">'+raw+'</div>',complex:true});continue}
  // Prefer a real chapter/section heading; only use a visual heading near the page start otherwise.
  const major=lines.find(l=>/^(?:chương|phần|chapter|part|section)\s+\S+/iu.test(l.text.trim())&&classify(l,base,bodyH)==='heading');
  const opening=lines.slice(0,3).find(l=>classify(l,base,bodyH)==='heading'&&!/^(?:bảng|table|hình|figure)\s+/iu.test(l.text.trim()));
  if(major||opening)title=(major||opening).text.trim();
  let html=[],p='',kind='',prev=null;let pendingList=[];
  const flush=()=>{if(p){const tag=kind==='quote'?'blockquote':'p';html.push('<'+tag+'>'+escapeHTML(p)+'</'+tag+'>');p='';kind=''}};
  const flushList=()=>{if(pendingList.length){const numbered=pendingList.every(s=>/^\s*(?:\d{1,3}|[a-zA-Z])[.)]\s+/.test(s));const tag=numbered?'ol':'ul';html.push('<'+tag+'>'+pendingList.map(s=>{const m=s.match(/^\s*(\d{1,3})[.)]\s+/);return '<li'+(numbered&&m?' value="'+Number(m[1])+'"':'')+'>'+escapeHTML(s.replace(listRE,''))+'</li>'}).join('')+'</'+tag+'>');pendingList=[]}};
  const join=(a,b)=>a.endsWith('\u00ad')?a.slice(0,-1)+b:(/\p{L}[-\u2010]$/u.test(a)&&/^\p{Ll}/u.test(b)?a.slice(0,-1)+b:a.endsWith('-')?a+b:a+' '+b);
  for(const l of lines){const s=l.text.trim();if(!s)continue;const type=classify(l,base,bodyH);const gap=prev?prev.y-l.y:0;const close=gap>=0&&gap<=Math.max(step*1.55,bodyH*1.8);
   if(type==='heading'){flush();flushList();if(html.length||s!==title)html.push('<h2>'+escapeHTML(s)+'</h2>');prev=l;continue}
   if(type==='table'){flush();flushList();html.push('<pre class="pdf-table">'+escapeHTML(s.replace(/\t/g,'    '))+'</pre>');prev=l;continue}
   if(type==='list'){flush();pendingList.push(s);prev=l;continue}
   if(pendingList.length){if(close&&prev&&l.x>=prev.x+Math.max(3,bodyH*.25)&&!isHeading(l,bodyH)){pendingList[pendingList.length-1]=join(pendingList.at(-1),s);prev=l;continue}flushList()}
   const indent=prev&&l.x>prev.x+Math.max(5,bodyH*.65);const bodyContinuity=prev&&Math.abs(l.h-prev.h)<bodyH*.32;
   const endSentence=/[.!?。！？;:]\s*[”’"')\]]*$/u.test(p);
   if(p&&close&&!indent&&bodyContinuity&&!endSentence&&type===kind)p=join(p,s);
   else{flush();kind=type;p=s}
   prev=l;
  }
  flush();flushList();result.push({title,raw,reflow:html.join('')||raw});
 }
 return {pages:result,removed,scans,complex};
}
export function inspectZip(bytes,{maxUncompressed=200*1024*1024,maxEntries=8000}={}){
 const a=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),v=new DataView(a.buffer,a.byteOffset,a.byteLength);
 let e=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw Error('Tệp ZIP/EPUB không hợp lệ');const count=v.getUint16(e+10,true),sz=v.getUint32(e+12,true),off=v.getUint32(e+16,true);
 if(count>maxEntries||count===65535||off===0xffffffff||off+sz>e)throw Error('Gói quá lớn hoặc định dạng ZIP chưa hỗ trợ');
 let total=0,i=off;for(let n=0;n<count;n++){if(i+46>a.length||v.getUint32(i,true)!==0x02014b50)throw Error('Mục ZIP không hợp lệ');const flags=v.getUint16(i+8,true),raw=v.getUint32(i+24,true);if(flags&1)throw Error('Tệp bảo vệ/mã hóa không được hỗ trợ');total+=raw;if(total>maxUncompressed)throw Error('Dung lượng giải nén vượt giới hạn an toàn');i+=46+v.getUint16(i+28,true)+v.getUint16(i+30,true)+v.getUint16(i+32,true)}
 return {count,total};
}
export function resolveArchivePath(base,link){if(!link||/^[a-z][a-z\d+.-]*:|^\/\//i.test(link))return null;const raw=link.split(/[?#]/)[0];let path;try{path=decodeURIComponent(raw)}catch{return null}const seg=(path.startsWith('/')?path.slice(1):base.split('/').slice(0,-1).join('/')+'/'+path).split('/'),out=[];for(const bit of seg){if(!bit||bit==='.')continue;if(bit==='..'){if(!out.length)return null;out.pop()}else out.push(bit)}return out.join('/')}
export async function unzipLocal(data,ff,limits){inspectZip(data,limits);return new Promise((res,rej)=>ff.unzip(new Uint8Array(data),(e,d)=>e?rej(e):res(d)))}
export async function zipLocal(files,ff){return new Promise((res,rej)=>ff.zip(files,{level:4},(e,d)=>e?rej(e):res(d)))}
export function bytesToBase64(a){let out='';const size=0x8000;for(let p=0;p<a.length;p+=size)out+=String.fromCharCode(...a.subarray(p,p+size));return btoa(out)}
