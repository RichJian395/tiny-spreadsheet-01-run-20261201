import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const IE=v=>v&&v.e!==undefined;
const D={e:'#DIV/0!'},V={e:'#VALUE!'},R={e:'#REF!'},M={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},C={e:'#CIRC!'};
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const p=src=>{
 const ts=[];let m;TOK.lastIndex=0;
 while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 let i=0;const RF=[],op=v=>ts[i]?.[5]===v;
 const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[q,r=q]=t[3].replaceAll('$','').split(':').map(at),n=['g',Math.min(q[0],r[0]),Math.min(q[1],r[1]),Math.max(q[0],r[0]),Math.max(q[1],r[1])];RF.push(n);return n}
  if(t[4]){const w=t[4].toUpperCase();if(!op('('))return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['w',w];const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
  const e=cmp();i++;return e;
 };
 const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
 const a=cmp();a.refs=RF;return a;
};
const fin=x=>isFinite(x)?x:U;
const NT=/^\s*([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'?v:v===null?0:IE(v)?v:typeof v=='boolean'?v?1:0:(m=>m?m[4]=='%'?+m[1]/100:+m[1]:V)(NT.exec(v));
const T=v=>typeof v=='string'?v:v===null?'':IE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':String(+v.toPrecision(15));
const B=v=>typeof v=='boolean'?v:IE(v)?v:v===null?false:typeof v=='number'?v!==0:{TRUE:true,FALSE:false}[v.toUpperCase()]??V;
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=v=>[0,'',false][rk(v)];
const P=(a,b)=>{const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const s=a.toLowerCase(),t=b.toLowerCase();return s<t?-1:s>t?1:0}return a<b?-1:a>b?1:0};
const W=v=>IE(v)?v:Math.trunc(v);
const K=(l,h,f)=>a=>a.length>=l&&a.length<=h?f(a):V;
const w=text=>{
 const cells={},ord=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={ref,c,r};
  if(s[0]=='='){x.a=p(s.slice(1));ord.push(x)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells[r*32+c]=x;
 }
 const circ=new Set();
 for(const x of ord){
  const f=x.r*32+x.c,s=new Set([f]),st=[f];let h=0;
  while(st.length&&!h){
   const k=st.pop();
   for(const n of cells[k].a.refs)for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++){
    const j=r*32+c;
    if(j===f){h=1;break}
    if(cells[j]?.a&&!s.has(j)){s.add(j);st.push(j)}
   }
  }
  if(h)circ.add(f);
 }
 const get=(c,r)=>{const x=cells[r*32+c];if(!x)return null;if(!x.a)return x.v;if(circ.has(r*32+c))return C;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
 const G=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o};
 const S=a=>{const o=[];for(const x of a){const vs=x[0]=='g'?G(x):[N(ev(x))];for(const v of vs){if(IE(v))return v;if(typeof v=='number')o.push(v)}}return o};
 const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||IE(x)||rk(x)!==rk(v))continue;const o=P(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
 const side=(a,l)=>{const t=T(ev(a[0]));if(IE(t))return t;const n=a.length==2?W(N(ev(a[1]))):1;if(IE(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n)};
 const part=(a,k)=>{let n=N(ev(a[0]));if(IE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return U;const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k]};
 const F={
  SUM:a=>(x=>IE(x)?x:fin(x.reduce((s,v)=>s+v,0)))(S(a)),
  AVERAGE:a=>(x=>IE(x)?x:x.length?fin(F.SUM(a)/x.length):D)(S(a)),
  MIN:a=>(x=>IE(x)?x:x.length?Math.min(...x):0)(S(a)),
  MAX:a=>(x=>IE(x)?x:x.length?Math.max(...x):0)(S(a)),
  COUNT:a=>{let n=0;for(const x of a){if(x[0]=='g'){for(const v of G(x))if(typeof v=='number')n++}else{const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||typeof v=='string'&&!IE(N(v)))n++}}return n},
  IF:K(2,3,a=>(c=>IE(c)?c:c?ev(a[1]):a.length==3?ev(a[2]):false)(B(ev(a[0])))),
  VLOOKUP:K(3,4,a=>{const v=ev(a[0]);if(IE(v))return v;if(v===null)return A;const q=a[1];if(q[0]!='g')return V;const col=W(N(ev(a[2])));if(IE(col))return col;const ap=a.length==4?B(ev(a[3])):true;if(IE(ap))return ap;if(col<1)return V;if(col>q[3]-q[1]+1)return R;const k=L(v,G([0,q[1],q[2],q[1],q[4]]),ap?1:0);if(k<0)return A;return get(q[1]+col-1,q[2]+k)}),
  INDEX:K(2,3,a=>{const q=a[0];if(q[0]!='g')return V;let r=W(N(ev(a[1])));if(IE(r))return r;let c=1;if(a.length==3){c=W(N(ev(a[2])));if(IE(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return R;return get(q[1]+c-1,q[2]+r-1)}),
  MATCH:K(2,3,a=>{const v=ev(a[0]);if(IE(v))return v;if(v===null)return A;const q=a[1];if(q[0]!='g')return V;let t=a.length==3?W(N(ev(a[2]))):1;if(IE(t))return t;t=Math.sign(t);if(q[2]!=q[4]&&q[1]!=q[3])return A;const k=L(v,G(q),t);return k<0?A:k+1}),
  CONCAT:a=>{let s='';for(const x of a){const vs=x[0]=='g'?G(x):[ev(x)];for(const v of vs){const t=T(v);if(IE(t))return t;s+=t}}return s},
  LEFT:K(1,2,a=>side(a,1)),RIGHT:K(1,2,a=>side(a,0)),
  LEN:K(1,1,a=>(t=>IE(t)?t:t.length)(T(ev(a[0])))),
  DATE:K(3,3,a=>{const y=W(N(ev(a[0]))),m=W(N(ev(a[1]))),d=W(N(ev(a[2])));if(IE(y))return y;if(IE(m))return m;if(IE(d))return d;if(y<1900||y>9999)return U;const mo=y*12+m-1,yy=Math.floor(mo/12),t=new Date(0);t.setUTCFullYear(yy,mo-yy*12,1);const s=Math.round(t/864e5)+25569+d-1;if(s<61||s>2958465||s!==s)return U;return s}),
  YEAR:K(1,1,a=>part(a,0)),MONTH:K(1,1,a=>part(a,1)),DAY:K(1,1,a=>part(a,2)),
 };
 const bin=(op,a,b)=>{
  if(op=='&'){const s=T(a);if(IE(s))return s;const t=T(b);return IE(t)?t:s+t}
  if('<=>'.includes(op[0])){if(IE(a))return a;if(IE(b))return b;if(a===null)a=z(b);if(b===null)b=z(a);const o=P(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
  const x=N(a);if(IE(x))return x;const y=N(b);if(IE(y))return y;
  if('+-*'.includes(op))return fin(op=='+'?x+y:op=='-'?x-y:x*y);
  if(op=='/')return y==0?D:fin(x/y);
  if(x==0&&y==0)return U;if(x==0&&y<0)return D;
  const q=Math.pow(x,y);return Number.isNaN(q)?U:fin(q);
 };
 const ev=n=>{
  const k=n[0];
  if(k=='l')return n[1];
  if(k=='g')return n[1]==n[3]&&n[2]==n[4]?get(n[1],n[2]):V;
  if(k=='w')return M;
  if(k=='p'){const x=N(ev(n[1]));return IE(x)?x:x/100}if(k=='n'){const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return IE(x)?x:x==0?0:-x}
  if(k=='f')return F[n[1]]?.(n[2])??M;
  return bin(n[1],ev(n[2]),ev(n[3]));
 };
 return ord.map(x=>{const v=get(x.c,x.r);return x.ref+'\t'+(IE(v)?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):String(v))+'\n'}).join('');
};
fs.readdirSync(I).sort().forEach(id=>{const d=O+'/'+id;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',w(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))});