// Only public course visibility is written to the repository. Tokens stay in memory.
export const CATALOG=Object.freeze([
 {code:'logika',title:'Logika Matematika',semester:'Genap'},
 {code:'arsitektur',title:'Organisasi dan Arsitektur Komputer',semester:'Genap'},
 {code:'jaringan',title:'Jaringan Komputer',semester:'Ganjil'},
 {code:'sistem',title:'Sistem Operasi',semester:'Ganjil'},
 {code:'statistika',title:'Statistika dan Probabilitas',semester:'Ganjil'},
 {code:'technopreneurship',title:'Technopreneurship',semester:'Genap'}
]);
export const TARGET=Object.freeze({owner:'machlul',repo:'materi',branch:null});
const API='https://api.github.com',FILE='course-settings.json';
const defaults=()=>({version:1,github:{...TARGET},courses:Object.fromEntries(CATALOG.map(c=>[c.code,true]))});
export class StoreError extends Error{constructor(message,status=0){super(message);this.name='StoreError';this.status=status;}}
export function validateSettings(value){
 if(!value||value.version!==1||!value.courses||Array.isArray(value.courses))throw new StoreError('Format course-settings.json tidak sesuai. Berkas tidak diubah.');
 for(const c of CATALOG)if(typeof value.courses[c.code]!=='boolean')throw new StoreError('Status mata kuliah tidak lengkap atau bukan nilai true/false. Berkas tidak diubah.');
 if(!value.github||value.github.owner!==TARGET.owner||value.github.repo!==TARGET.repo||value.github.branch!==TARGET.branch)throw new StoreError('Tujuan repository pada berkas pengaturan tidak sesuai.');
 return {version:1,github:{...TARGET},courses:Object.fromEntries(CATALOG.map(c=>[c.code,value.courses[c.code]]))};
}
export function encodeContent(value){const bytes=new TextEncoder().encode(JSON.stringify(value,null,2)+'\n');let binary='';for(const b of bytes)binary+=String.fromCharCode(b);return btoa(binary);}
export function decodeContent(value){try{if(typeof value!=='string'||value.length>40000)throw new Error();const binary=atob(value.replace(/\s/g,'')),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));return validateSettings(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));}catch(e){if(e instanceof StoreError)throw e;throw new StoreError('Berkas pengaturan tidak dapat dibaca. Tidak ada perubahan yang disimpan.');}}
function statusMessage(status){return status===401?'Token tidak diterima GitHub atau sudah kedaluwarsa.':status===403?'Akses ditolak. Pastikan token memilih repository materi dan izin Contents: Read and write. Batas permintaan GitHub juga dapat menyebabkan penolakan.':status===404?'Repository, cabang, atau berkas belum ditemukan. Periksa repository machlul/materi dan cabang utamanya.':status===409?'Pengaturan berubah pada sesi lain. Muat ulang lalu coba kembali.':status===422?'GitHub menolak perubahan. Periksa aturan cabang repository atau muat ulang pengaturan.':'GitHub belum dapat memproses permintaan. Silakan coba kembali.';}
export function createCourseStore(fetcher=globalThis.fetch.bind(globalThis)){
 let token='',identity=null;
 const repoPath='/repos/'+TARGET.owner+'/'+TARGET.repo;
 const filePath=repoPath+'/contents/'+FILE;
 async function api(path,{method='GET',body,authenticated=false,allow404=false}={}){
  if(authenticated&&!token)throw new StoreError('Masuk sebagai dosen terlebih dahulu.',401);
  if(path!=='/user'&&path!==repoPath&&!path.startsWith(filePath+'?')&&path!==filePath)throw new StoreError('Tujuan permintaan tidak diizinkan.');
  const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2026-03-10'};
  if(authenticated)headers.Authorization='Bearer '+token;
  if(body)headers['Content-Type']='application/json';
  let response;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{response=await fetcher(API+path,{method,headers,body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});}catch{throw new StoreError('Koneksi ke GitHub belum berhasil. Periksa koneksi, lalu coba kembali.');}finally{clearTimeout(timer);}
  if(allow404&&response.status===404)return null;
  if(!response.ok)throw new StoreError(statusMessage(response.status),response.status);
  let data;try{data=await response.json();}catch{throw new StoreError('Balasan GitHub tidak dapat dibaca. Muat ulang pengaturan sebelum mencoba lagi.');}
  return data;
 }
 async function readRemote(authenticated=false){
  const data=await api(filePath+(TARGET.branch?'?ref='+encodeURIComponent(TARGET.branch):''),{authenticated,allow404:true});
  if(data===null)return {settings:defaults(),sha:null,exists:false};
  if(data.type!=='file'||data.encoding!=='base64'||typeof data.sha!=='string'||data.size>20000)throw new StoreError('Berkas pengaturan GitHub tidak sesuai. Tidak ada perubahan yang disimpan.');
  return {settings:decodeContent(data.content),sha:data.sha,exists:true};
 }
 async function login(value){
  token='';identity=null;const clean=String(value||'').trim();if(clean.length<20||/\s/.test(clean))throw new StoreError('Masukkan token GitHub yang lengkap.');
  token=clean;
  try{const user=await api('/user',{authenticated:true});if(typeof user.login!=='string'||user.login.toLowerCase()!==TARGET.owner.toLowerCase())throw new StoreError('Akun ini bukan pemilik repository machlul/materi.',403);
   const repo=await api(repoPath,{authenticated:true});if(repo.owner?.login?.toLowerCase()!==TARGET.owner||repo.name?.toLowerCase()!==TARGET.repo||repo.permissions?.push===false)throw new StoreError('Akun belum memiliki akses mengubah repository ini.',403);
   const current=await readRemote(true);identity={login:user.login,repo:TARGET.owner+'/'+TARGET.repo,branch:TARGET.branch||repo.default_branch||'default'};return {...current,user:{...identity}};
  }catch(e){token='';identity=null;throw e;}
 }
 async function setVisibility(code,visible){
  if(!identity||!token)throw new StoreError('Masuk sebagai dosen terlebih dahulu.',401);
  if(!CATALOG.some(c=>c.code===code)||typeof visible!=='boolean')throw new StoreError('Mata kuliah atau status tidak sesuai.');
  for(let attempt=0;attempt<2;attempt++){
   const current=await readRemote(true),next=validateSettings(current.settings);next.courses[code]=visible;
   const body={message:(visible?'Tampilkan ':'Sembunyikan ')+CATALOG.find(c=>c.code===code).title+' pada portal',branch:TARGET.branch||undefined,content:encodeContent(next)};
   if(current.sha)body.sha=current.sha;
   try{const saved=await api(filePath,{method:'PUT',body,authenticated:true});if(typeof saved.content?.sha!=='string')throw new StoreError('Status penyimpanan belum dapat dipastikan.');return {settings:next,sha:saved.content.sha,commit:saved.commit?.sha||null};}
   catch(error){if(error.status===409&&attempt===0)continue;
    // A lost response may occur after a successful commit. Read before reporting failure.
    if(error.status===0){try{const check=await readRemote(true);if(check.exists&&check.settings.courses[code]===visible)return {...check,commit:null};}catch{}}
    throw error;
   }
  }
  throw new StoreError(statusMessage(409),409);
 }
 async function publicSettings(localURL){
  try{const remote=await readRemote(false);if(remote.exists)return {settings:remote.settings,source:'github'};}catch{}
  let response;try{response=await fetcher(localURL,{cache:'no-store',credentials:'omit'});}catch{throw new StoreError('Pengaturan mata kuliah belum dapat dimuat. Silakan coba kembali.');}
  if(!response.ok)throw new StoreError('Berkas course-settings.json belum tersedia. Unggah seluruh berkas perbaikan.');
  let data;try{data=await response.json();}catch{throw new StoreError('Pengaturan mata kuliah tidak dapat dibaca.');}
  return {settings:validateSettings(data),source:'pages'};
 }
 function logout(){token='';identity=null;}
 return Object.freeze({login,setVisibility,read:()=>readRemote(Boolean(identity)),publicSettings,logout});
}
