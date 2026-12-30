import { firebaseConfig, cloudinaryConfig, isFirebaseConfigured, isCloudinaryConfigured } from '../firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, getDocs, getDoc, doc, query, where, orderBy, limit, startAfter, addDoc, setDoc, serverTimestamp, Timestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';

const form = document.getElementById('propertyForm');
const statusBox = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitListingBtn');
const grid = document.getElementById('properties');
// Never leave design/demo cards visible if Firebase is unavailable; public listings must come from Firestore only.
if (grid) grid.replaceChildren();
const count = document.getElementById('count');
const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MG_BACKEND_MSG={
'':['सेटअप बाकी: Live save/upload के लिए Firebase web config और Cloudinary Cloud Name भरें।','Setup required: Add Firebase web config and Cloudinary Cloud Name for live save/upload.'],
'Firebase rules અથવા index તપાસો.':['Firebase rules या index जाँचें।','Check Firebase rules or index.'],'ફોટા માટે Cloudinary config ઉપલબ્ધ નથી.':['फ़ोटो के लिए Cloudinary config उपलब्ध नहीं है।','Cloudinary config is unavailable for photos.'],'ફોટો અપલોડ નિષ્ફળ.':['फ़ोटो अपलोड विफल।','Photo upload failed.'],'Cloudinaryમાં વીડિયો માટે અલગ Unsigned Upload Preset બનાવો અને firebase-config.js માં videoUploadPreset લખો.':['Cloudinary में वीडियो के लिए अलग Unsigned Upload Preset बनाएँ और firebase-config.js में videoUploadPreset लिखें।','Create a separate unsigned video upload preset in Cloudinary and set videoUploadPreset in firebase-config.js.'],'લિસ્ટિંગ લોડ ન થઈ:':['लिस्टिंग लोड नहीं हुई:','Could not load listings:'],'Firebase જોડાણ/રીડ નિષ્ફળ:':['Firebase कनेक्शन/रीड विफल:','Firebase connection/read failed:'],'લિસ્ટિંગ સાચવી શકાતી નથી:':['लिस्टिंग सेव नहीं की जा सकती:','Cannot save listing:'],'લિસ્ટિંગ મોકલવામાં નિષ્ફળ:':['लिस्टिंग भेजने में विफल:','Failed to submit listing:'],'ફરિયાદ મોકલી શકાઈ નથી. થોડી વાર પછી ફરી પ્રયાસ કરો.':['शिकायत नहीं भेजी जा सकी। थोड़ी देर बाद फिर प्रयास करें।','Could not submit report. Please try again later.'],'આભાર! તમારી ફરિયાદ એડમિનને મોકલાઈ.':['धन्यवाद! आपकी शिकायत एडमिन को भेज दी गई है।','Thank you! Your report has been sent to the admin.'],'માત્ર JPG, PNG અથવા WEBP ફોટા સ્વીકારાય છે.':['केवल JPG, PNG या WEBP फोटो स्वीकार किए जाते हैं।','Only JPG, PNG or WEBP photos are accepted.'],'દરેક ફોટો 8 MB કરતાં નાનો હોવો જોઈએ.':['हर फोटो 8 MB से कम होना चाहिए।','Each photo must be smaller than 8 MB.'],'ઇન્ટરનેટ કનેક્શન તૂટ્યું.':['इंटरनेट कनेक्शन टूट गया।','Internet connection was interrupted.'],'Cloudinary ગોઠવાયેલું નથી.':['Cloudinary कॉन्फ़िगर नहीं है।','Cloudinary is not configured.'],'દરેક વિડિયો 25 MB કરતાં નાનો હોવો જોઈએ.':['हर वीडियो 25 MB से कम होना चाहिए।','Each video must be smaller than 25 MB.'],'વિડિયો માત્ર MP4, WEBM અથવા MOV હોવો જોઈએ.':['वीडियो केवल MP4, WEBM या MOV होना चाहिए।','Video must be MP4, WEBM or MOV.'],'લિસ્ટિંગ સાચવાઈ ગઈ.':['लिस्टिंग सेव हो गई।','Listing saved.'],'લિસ્ટિંગ મોકલવામાં નિષ્ફળ:':['लिस्टिंग भेजने में विफल:','Failed to submit listing:'],'માલિકનો સંપર્ક નંબર જોવા માટે પહેલાં ગ્રાહક એકાઉન્ટમાં Login કરો.':['मालिक का संपर्क नंबर देखने के लिए पहले ग्राहक खाते में लॉगिन करें।','Log in to your customer account to view the owner’s contact number.'],'માલિકનો નંબર ઉપલબ્ધ નથી.':['मालिक का नंबर उपलब्ध नहीं है।','Owner phone number is unavailable.'],'Cloudinary Cloud Name ગોઠવાયેલું નથી. firebase-config.js માં cloudName ભરો.':['Cloudinary Cloud Name कॉन्फ़िगर नहीं है। firebase-config.js में cloudName भरें।','Cloudinary Cloud Name is not configured. Set cloudName in firebase-config.js.'],'આ લિસ્ટિંગમાં શું ખોટું છે? ટૂંકમાં લખો (ખોટો ફોન, વેચાઈ ગયું, ખોટી માહિતી…):':['इस लिस्टिंग में क्या गलत है? संक्षेप में लिखें (गलत फोन, बिक गई, गलत जानकारी…):','What is wrong with this listing? Briefly describe (wrong phone, sold, incorrect information…):'],'માલિકનો સંપર્ક નંબર જોવા માટે પહેલાં ગ્રાહક એકાઉન્ટમાં Login કરો.':['मालिक का संपर्क नंबर देखने के लिए पहले ग्राहक खाते में लॉगिन करें।','Log in to your customer account to view the owner’s contact number.']};
const mgBackendTranslate=(msg)=>{let out=String(msg??''),l='gu';try{l=localStorage.getItem('mg_language')||'gu'}catch(_){}if(l==='gu')return out;for(const [k,a] of Object.entries(MG_BACKEND_MSG))out=out.split(k).join(a[l==='hi'?0:1]);return out};
const setStatus = (msg, bad=false) => { if(statusBox){statusBox.textContent=mgBackendTranslate(msg);statusBox.style.color=bad?'#ffb4a9':'#f3d37b';} };
const mgOldAlert=window.alert.bind(window),mgOldConfirm=window.confirm.bind(window),mgOldPrompt=window.prompt.bind(window);window.alert=m=>mgOldAlert(mgBackendTranslate(m));window.confirm=m=>mgOldConfirm(mgBackendTranslate(m));window.prompt=(m,v)=>mgOldPrompt(mgBackendTranslate(m),v);
let db=null, auth=null, liveMode=false, lastListingDoc=null, loadingMore=false, hasMoreListings=true;
const PAGE_SIZE=12;
const ADMIN_UID='yJYiuaUE3KXVLVuWqLyLRH5owQJ3';
// Default Gujarat cities. The admin can add more cities from the admin panel (stored in Firestore) - no rebuild needed.
const LAUNCH_CITY='ગાંધીનગર';
const DEFAULT_CITIES=[[LAUNCH_CITY,'Gandhinagar']];
const GANDHINAGAR_AREAS=[{gu:"સેક્ટર 1",en:"Sector 1",hi:"सेक्टर 1",match:"સેક્ટર 1|sector 1|sector-1"},{gu:"સેક્ટર 2",en:"Sector 2",hi:"सेक्टर 2",match:"સેક્ટર 2|sector 2|sector-2"},{gu:"સેક્ટર 3",en:"Sector 3",hi:"सेक्टर 3",match:"સેક્ટર 3|sector 3|sector-3"},{gu:"સેક્ટર 4",en:"Sector 4",hi:"सेक्टर 4",match:"સેક્ટર 4|sector 4|sector-4"},{gu:"સેક્ટર 5",en:"Sector 5",hi:"सेक्टर 5",match:"સેક્ટર 5|sector 5|sector-5"},{gu:"સેક્ટર 6",en:"Sector 6",hi:"सेक्टर 6",match:"સેક્ટર 6|sector 6|sector-6"},{gu:"સેક્ટર 7",en:"Sector 7",hi:"सेक्टर 7",match:"સેક્ટર 7|sector 7|sector-7"},{gu:"સેક્ટર 8",en:"Sector 8",hi:"सेक्टर 8",match:"સેક્ટર 8|sector 8|sector-8"},{gu:"સેક્ટર 9",en:"Sector 9",hi:"सेक्टर 9",match:"સેક્ટર 9|sector 9|sector-9"},{gu:"સેક્ટર 10",en:"Sector 10",hi:"सेक्टर 10",match:"સેક્ટર 10|sector 10|sector-10"},{gu:"સેક્ટર 11",en:"Sector 11",hi:"सेक्टर 11",match:"સેક્ટર 11|sector 11|sector-11"},{gu:"સેક્ટર 12",en:"Sector 12",hi:"सेक्टर 12",match:"સેક્ટર 12|sector 12|sector-12"},{gu:"સેક્ટર 13",en:"Sector 13",hi:"सेक्टर 13",match:"સેક્ટર 13|sector 13|sector-13"},{gu:"સેક્ટર 14",en:"Sector 14",hi:"सेक्टर 14",match:"સેક્ટર 14|sector 14|sector-14"},{gu:"સેક્ટર 15",en:"Sector 15",hi:"सेक्टर 15",match:"સેક્ટર 15|sector 15|sector-15"},{gu:"સેક્ટર 16",en:"Sector 16",hi:"सेक्टर 16",match:"સેક્ટર 16|sector 16|sector-16"},{gu:"સેક્ટર 17",en:"Sector 17",hi:"सेक्टर 17",match:"સેક્ટર 17|sector 17|sector-17"},{gu:"સેક્ટર 18",en:"Sector 18",hi:"सेक्टर 18",match:"સેક્ટર 18|sector 18|sector-18"},{gu:"સેક્ટર 19",en:"Sector 19",hi:"सेक्टर 19",match:"સેક્ટર 19|sector 19|sector-19"},{gu:"સેક્ટર 20",en:"Sector 20",hi:"सेक्टर 20",match:"સેક્ટર 20|sector 20|sector-20"},{gu:"સેક્ટર 21",en:"Sector 21",hi:"सेक्टर 21",match:"સેક્ટર 21|sector 21|sector-21"},{gu:"સેક્ટર 22",en:"Sector 22",hi:"सेक्टर 22",match:"સેક્ટર 22|sector 22|sector-22"},{gu:"સેક્ટર 23",en:"Sector 23",hi:"सेक्टर 23",match:"સેક્ટર 23|sector 23|sector-23"},{gu:"સેક્ટર 24",en:"Sector 24",hi:"सेक्टर 24",match:"સેક્ટર 24|sector 24|sector-24"},{gu:"સેક્ટર 25",en:"Sector 25",hi:"सेक्टर 25",match:"સેક્ટર 25|sector 25|sector-25"},{gu:"સેક્ટર 26",en:"Sector 26",hi:"सेक्टर 26",match:"સેક્ટર 26|sector 26|sector-26"},{gu:"સેક્ટર 27",en:"Sector 27",hi:"सेक्टर 27",match:"સેક્ટર 27|sector 27|sector-27"},{gu:"સેક્ટર 28",en:"Sector 28",hi:"सेक्टर 28",match:"સેક્ટર 28|sector 28|sector-28"},{gu:"સેક્ટર 29",en:"Sector 29",hi:"सेक्टर 29",match:"સેક્ટર 29|sector 29|sector-29"},{gu:"સેક્ટર 30",en:"Sector 30",hi:"सेक्टर 30",match:"સેક્ટર 30|sector 30|sector-30"},{gu:"કુડાસણ",en:"Kudasan",hi:"कुडासन",match:"કુડાસણ|kudasan"},{gu:"રાંદેસણ",en:"Randesan",hi:"रांदेसण",match:"રાંદેસણ|રાંદેસ|randesan|randes"},{gu:"રાયસણ",en:"Raysan",hi:"रायसण",match:"રાયસણ|raisan|raysan"},{gu:"સરગાસણ",en:"Sargasan",hi:"सरगासन",match:"સરગાસણ|sargasan"},{gu:"વાવોલ",en:"Vavol",hi:"वावोल",match:"વાવોલ|vavol"},{gu:"પેથાપુર",en:"Pethapur",hi:"पेथापुर",match:"પેથાપુર|pethapur"},{gu:"કોબા",en:"Koba",hi:"कोबा",match:"કોબા|koba"},{gu:"કોલવડા",en:"Kolavada",hi:"कोलवाडा",match:"કોલવડા|kolavada|kolvada"},{gu:"રાંધેજા",en:"Randheja",hi:"रांधेजा",match:"રાંધેજા|randheja"},{gu:"પોર",en:"Por",hi:"पोर",match:"પોર|por"},{gu:"અંબાપુર",en:"Ambapur",hi:"अंबापुर",match:"અંબાપુર|ambapur"},{gu:"વાસણા-હડમતીયા",en:"Vasna-Hadmatia",hi:"वासणा-हडमतिया",match:"વાસણા|હડમતીયા|vasna|hadmatia"},{gu:"ભાટ",en:"Bhat",hi:"भाट",match:"ભાટ|bhat"},{gu:"સુઘડ",en:"Sughad",hi:"सुघड़",match:"સુઘડ|sughad"},{gu:"ઝુંડાલ",en:"Zundal",hi:"झुंडाल",match:"ઝુંડાલ|zundal"},{gu:"ખોરજ",en:"Khoraj",hi:"खोरज",match:"ખોરજ|khoraj"},{gu:"અમિયાપુર",en:"Amiyapur",hi:"अमियापुर",match:"અમિયાપુર|amiyapur"},{gu:"અડાલજ",en:"Adalaj",hi:"अडालज",match:"અડાલજ|adalaj"},{gu:"ઇન્ફોસિટી",en:"Infocity",hi:"इन्फोसिटी",match:"ઇન્ફોસિટી|infocity"}];
const CITY_AREAS={
'ગાંધીનગર':GANDHINAGAR_AREAS,
'અમદાવાદ':[
{gu:'ચાંદખેડા',en:'Chandkheda',hi:'चांदखेड़ा',match:'ચાંદખેડા|chandkheda'},{gu:'અડાલજ',en:'Adalaj',hi:'अडालज',match:'અડાલજ|adalaj'},{gu:'બોપલ',en:'Bopal',hi:'बोपल',match:'બોપલ|bopal'},{gu:'સેટેલાઇટ',en:'Satellite',hi:'सैटेलाइट',match:'સેટેલાઇટ|satellite'},{gu:'ગોતા',en:'Gota',hi:'गोता',match:'ગોતા|gota'},{gu:'થલતેજ',en:'Thaltej',hi:'थलतेज',match:'થલતેજ|thaltej'},{gu:'વસ્ત્રાપુર',en:'Vastrapur',hi:'वस्त्रापुर',match:'વસ્ત્રાપુર|vastrapur'},{gu:'મણિનગર',en:'Maninagar',hi:'मणिनगर',match:'મણિનગર|maninagar'},{gu:'નરોડા',en:'Naroda',hi:'नरोडा',match:'નરોડા|naroda'},{gu:'નિકોલ',en:'Nikol',hi:'निकोल',match:'નિકોલ|nikol'},{gu:'મોટેરા',en:'Motera',hi:'मोटेरा',match:'મોટેરા|motera'},{gu:'સાબરમતી',en:'Sabarmati',hi:'साबરमती',match:'સાબરમતી|sabarmati'},{gu:'બોડકદેવ',en:'Bodakdev',hi:'बोडकदेव',match:'બોડકદેવ|bodakdev'},{gu:'પ્રહલાદનગર',en:'Prahladnagar',hi:'प्रह्लादनगर',match:'પ્રહલાદનગર|prahladnagar'},{gu:'સાયન્સ સિટી',en:'Science City',hi:'साइंस सिटी',match:'સાયન્સ સિટી|science city'},{gu:'એસ.જી. હાઇવે',en:'SG Highway',hi:'एसजी हाईवे',match:'એસ.જી. હાઇવે|sg highway'},{gu:'સાઉથ બોપલ',en:'South Bopal',hi:'साउथ बोपल',match:'સાઉથ બોપલ|south bopal'},{gu:'શેલા',en:'Shela',hi:'शेला',match:'શેલા|shela'},{gu:'ઘુમા',en:'Ghuma',hi:'घुमा',match:'ઘુમા|ghuma'},{gu:'ચાંદલોડિયા',en:'Chandlodia',hi:'चांदलोड़िया',match:'ચાંદલોડિયા|chandlodia'},{gu:'વેજલપુર',en:'Vejalpur',hi:'वेजलपुर',match:'વેજલપુર|vejalpur'}
]};
const CITY_AREAS_REMOTE={};
function populateAreaFilter(city){
  const el=document.getElementById('areaFilter');if(!el)return;
  const lang=(()=>{try{return localStorage.getItem('mg_language')||'gu'}catch(_){return 'gu'}})();
  const selected=el.value||'all';el.replaceChildren();
  const allLabel=lang==='hi'?'सभी क्षेत्र':lang==='en'?'All areas':'બધા વિસ્તાર';
  el.appendChild(new Option(allLabel,'all'));
  const builtIn=CITY_AREAS[city]||[];
  const managed=(CITY_AREAS_REMOTE[city]||[]).map(name=>({gu:String(name),en:String(name),hi:String(name),match:String(name)}));
  const merged=[...new Map([...builtIn,...managed].map(a=>[String(a.gu).toLowerCase(),a])).values()];
  if(merged.length){
    merged.forEach(a=>{const o=new Option(a[lang]||a.gu,a.gu);o.dataset.match=a.match||a.gu;el.appendChild(o)});
    el.disabled=false;el.value=merged.some(a=>a.gu===selected)?selected:'all';
  }else{
    el.disabled=true;el.replaceChildren(new Option(lang==='hi'?'पहले शहर चुनें':lang==='en'?'No areas added for this city yet':'આ શહેર માટે હજી વિસ્તાર ઉમેરાયો નથી','all'));
  }
}
let currentCity=LAUNCH_CITY;
function isSelectableCityName(value){
  const name=String(value||'').trim().toLowerCase().replace(/\\s+/g,' ');
  return !!name&&!['all','આખું ગુજરાત','ગુજરાત','શહેર','all gujarat','whole gujarat','gujarat','city'].includes(name);
}
function mergeCities(extra){
  const source=Array.isArray(extra)?extra:[];
  const allowed=source.filter(c=>c&&String(c.name||'').trim()===LAUNCH_CITY);
  return [[LAUNCH_CITY,allowed[0]?.nameEn||'Gandhinagar']];
}
function applyCityOptions(extra){
  const source=Array.isArray(extra)?extra:[];
  Object.keys(CITY_AREAS_REMOTE).forEach(k=>delete CITY_AREAS_REMOTE[k]);
  source.forEach(c=>{if(c&&String(c.name||'').trim()===LAUNCH_CITY&&Array.isArray(c.areas))CITY_AREAS_REMOTE[LAUNCH_CITY]=c.areas.filter(a=>typeof a==='string'&&a.trim()).map(a=>a.trim())});
  const list=mergeCities(source);
  const cf=document.getElementById('cityFilter');
  if(cf){
    const selected=LAUNCH_CITY;
    cf.replaceChildren(new Option('શહેર','all'));
    list.forEach(([n,en])=>{const o=new Option(n,n);o.dataset.en=en||'';cf.appendChild(o)});
    cf.value=LAUNCH_CITY;
    currentCity=LAUNCH_CITY;
  }
  const ff=document.getElementById('cityField');
  if(ff){
    const cur=LAUNCH_CITY;
    ff.replaceChildren();
    list.forEach(([n])=>ff.appendChild(new Option(n,n)));
    ff.value=list.some(([n])=>n===cur)?cur:(list[0]?.[0]||'');
  }
}
// Launch scope is intentionally locked to Gandhinagar; historical city records are preserved.
function loadCities(){
  const cacheKey='mg_city_options_v2';
  let cached=[];
  try{
    const c=JSON.parse(localStorage.getItem(cacheKey)||'null');
    if(c&&Date.now()-c.t<6*60*60*1000&&Array.isArray(c.items))cached=c.items;
  }catch(_){}
  applyCityOptions(cached);
  return getDocs(collection(db,'cities')).then(s=>{
    const managed=s.docs.map(d=>d.data());
    applyCityOptions(managed);
    try{localStorage.setItem(cacheKey,JSON.stringify({t:Date.now(),items:managed}));}catch(_){}
  }).catch(e=>console.warn('cities load failed (cached/default city list used):',e));
}
function isTrustedMapsUrl(value){try{const u=new URL(String(value||''));return u.protocol==='https:'&&(['google.com','www.google.com','maps.google.com','maps.app.goo.gl','goo.gl'].includes(u.hostname.toLowerCase()))&&((u.hostname==='google.com'||u.hostname==='www.google.com')?u.pathname.startsWith('/maps'):u.hostname==='goo.gl'?u.pathname.startsWith('/maps'):true)}catch(_){return false}}
function mapHref(p){const l=String(p.mapLink||'').trim();if(isTrustedMapsUrl(l))return l;return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([p.location,p.city||'ગાંધીનગર','ગુજરાત'].filter(Boolean).join(', '));}
// Private entry for the owner: tap the brand 7 times to open the admin login (login is still required).
(()=>{let t=0,tm;document.querySelector('.brand')?.addEventListener('click',()=>{t++;clearTimeout(tm);tm=setTimeout(()=>{t=0},2000);if(t>=7){t=0;location.href='admin.html#login'}})})();

async function uploadPhoto(file) {
  if (!isCloudinaryConfigured()) throw new Error('Cloudinary Cloud Name ગોઠવાયેલું નથી. firebase-config.js માં cloudName ભરો.');
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('માત્ર JPG, PNG અથવા WEBP ફોટા સ્વીકારાય છે.');
  if (file.size > 8*1024*1024) throw new Error('દરેક ફોટો 8 MB કરતાં નાનો હોવો જોઈએ.');
  const body = new FormData(); body.append('file', file); body.append('upload_preset', cloudinaryConfig.uploadPreset);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryConfig.cloudName)}/image/upload`, {method:'POST',body});
  const data = await response.json().catch(()=>({}));
  if (!response.ok || !data.secure_url) throw new Error(data.error?.message || 'ફોટા અપલોડ થઈ શક્યા નહીં. ફરી પ્રયાસ કરો.');
  return {url:data.secure_url, publicId:data.public_id};
}


const VIDEO_TYPES=['video/mp4','video/webm','video/quicktime'];
const VIDEO_MAX=25*1024*1024;
function uploadVideoOnce(file,onProgress){
  return new Promise((resolve,reject)=>{
    if(!cloudinaryConfig.videoUploadPreset || cloudinaryConfig.videoUploadPreset.startsWith('PASTE_')) throw new Error('Cloudinaryમાં વીડિયો માટે અલગ Unsigned Upload Preset બનાવો અને firebase-config.js માં videoUploadPreset લખો.');
    const body=new FormData(); body.append('file',file); body.append('upload_preset',cloudinaryConfig.videoUploadPreset);
    const xhr=new XMLHttpRequest();
    xhr.open('POST',`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryConfig.cloudName)}/video/upload`);
    xhr.upload.onprogress=e=>{if(e.lengthComputable&&onProgress)onProgress(Math.round(e.loaded/e.total*100));};
    xhr.onerror=()=>reject(new Error('ઇન્ટરનેટ કનેક્શન તૂટ્યું.'));
    xhr.onload=()=>{let d={};try{d=JSON.parse(xhr.responseText)}catch(_){}
      if(xhr.status>=200&&xhr.status<300&&d.secure_url)resolve({url:d.secure_url,publicId:d.public_id,format:d.format||'',bytes:d.bytes||file.size});
      else reject(new Error(d.error?.message||`વિડિયો અપલોડ નિષ્ફળ (HTTP ${xhr.status}). Cloudinary preset વિડિયો માટે મંજૂર છે કે નહીં તપાસો.`));};
    xhr.send(body);
  });
}
async function uploadVideo(file,onProgress){
  if(!isCloudinaryConfigured())throw new Error('Cloudinary ગોઠવાયેલું નથી.');
  if(!cloudinaryConfig.videoUploadPreset || cloudinaryConfig.videoUploadPreset.startsWith('PASTE_'))throw new Error('Cloudinaryમાં વીડિયો માટે અલગ Unsigned Upload Preset બનાવો અને firebase-config.js માં videoUploadPreset લખો.');
  if(!VIDEO_TYPES.includes(file.type))throw new Error('વિડિયો માત્ર MP4, WEBM અથવા MOV હોવો જોઈએ.');
  if(file.size>VIDEO_MAX)throw new Error('દરેક વિડિયો 25 MB કરતાં નાનો હોવો જોઈએ.');
  let lastErr;
  for(let attempt=1;attempt<=3;attempt++){
    try{return await uploadVideoOnce(file,onProgress);}catch(e){lastErr=e;if(attempt<3&&onProgress)onProgress(-attempt);await new Promise(r=>setTimeout(r,1200*attempt));}
  }
  throw lastErr;
}

const cld=(u,t)=>/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(?!(?:[a-z]{1,3}_[^/]*,?)+\/)/.test(u)?u.replace('/image/upload/','/image/upload/'+t+'/'):u;
const isHttps=u=>typeof u==='string'&&/^https:\/\//i.test(u);
const posterOf=u=>{const p=u.replace(/\.[a-z0-9]+(\?.*)?$/i,'.jpg');return /^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\//.test(p)?p.replace('/video/upload/','/video/upload/so_0,w_640,q_auto/'):p;};
function buildMedia(p){
  const photos=(Array.isArray(p.photos)?p.photos:[]).filter(x=>x&&isHttps(x.url)).map(x=>({t:'img',url:x.url,s:cld(x.url,'f_auto,q_auto,w_900'),l:cld(x.url,'f_auto,q_auto,w_1600')}));
  const videos=(Array.isArray(p.videos)?p.videos:[]).filter(x=>x&&isHttps(x.url)).map(x=>({t:'vid',url:x.url}));
  return [...photos,...videos];
}
function slideHtml(m,i,alt){
  return m.t==='img'
    ? `<div class="mg-slide" data-i="${i}" data-mg-open="1" role="button" aria-label="ફોટો મોટો જુઓ" data-bg="${esc(m.s||m.url)}"${i===0?` style="background-image:url('${esc(m.s||m.url)}')"`:''}></div>`
    : `<div class="mg-slide mg-vid" data-i="${i}"><video src="${esc(m.url)}" poster="${esc(posterOf(m.url))}" controls playsinline preload="metadata" aria-label="${esc(alt)} વિડિયો"></video><button type="button" class="mg-full" data-mg-open="1" aria-label="મોટા સ્ક્રીનમાં જુઓ">⤢</button></div>`;
}
function sliderHtml(p,media){
  const alt=p.type||'પ્રોપર્ટી';
  const pill=`<span class="pill">${esc(p.purpose||'પ્રોપર્ટી')}</span>`;
  if(!media.length) return `<div class="photo">${pill}</div>`;
  const nav=media.length>1?`<button type="button" class="mg-nav mg-prev" data-mg-step="-1" aria-label="પાછળનો">‹</button><button type="button" class="mg-nav mg-next" data-mg-step="1" aria-label="આગળનો">›</button><span class="mg-count">1 / ${media.length}</span>`:'';
  const direction=p.photoDirection==='vertical'?'vertical':p.photoDirection==='horizontal'?'horizontal':'both';
  const vertical=direction==='vertical';
  const controls=media.length>1?(vertical?`<button type="button" class="mg-nav mg-prev" data-mg-step="-1" aria-label="પહેલાનો ફોટો">↑</button><button type="button" class="mg-nav mg-next" data-mg-step="1" aria-label="આગળનો ફોટો">↓</button><span class="mg-count">1 / ${media.length}</span>`:`<button type="button" class="mg-nav mg-prev" data-mg-step="-1" aria-label="પહેલાનો ફોટો">‹</button><button type="button" class="mg-nav mg-next" data-mg-step="1" aria-label="આગળનો ફોટો">›</button><span class="mg-count">1 / ${media.length}</span>`):'';
  const previews=media.map((m,i)=>({m,i})).filter(x=>x.m.t==='img').slice(0,2);
  const photoTotal=media.filter(m=>m.t==='img').length;
  const extraPhotos=Math.max(0,photoTotal-2);
  const pair=previews.length===2?`<div class="mg-preview-pair" aria-label="બે પ્રોપર્ટી ફોટા">${previews.map(x=>`<button type="button" class="mg-preview-tile" data-mg-open="1" data-mg-index="${x.i}" aria-label="પ્રોપર્ટી ફોટો ${x.i+1}" style="background-image:url('${esc(x.m.s||x.m.url)}')"></button>`).join('')}<button type="button" class="mg-preview-more" data-mg-open="1" data-mg-index="0" aria-label="બધા ફોટા જુઓ">${extraPhotos>0?`+${extraPhotos} Photos`:'બધા ફોટા જુઓ'}</button></div>`:'';
  return `<div class="photo mg-slider${pair?' has-preview':''}" data-direction="${direction}" data-n="${media.length}" data-cur="0">${pair}<div class="mg-track">${media.map((m,i)=>slideHtml(m,i,alt)).join('')}</div>${pill}${controls}</div>`;
}
const sliderData=new WeakMap();
function goTo(sl,idx,gestureAxis){
  const n=+sl.dataset.n; idx=(idx+n)%n; sl.dataset.cur=idx;
  const axis=gestureAxis||sl.dataset.axis||(sl.dataset.direction==='vertical'?'vertical':'horizontal');
  sl.dataset.axis=axis;
  const track=sl.querySelector('.mg-track');
  track.style.flexDirection=axis==='vertical'?'column':'row';
  track.querySelectorAll('.mg-slide').forEach(el=>{el.style.flex='0 0 100%';el.style.width='100%';el.style.height='100%';});
  track.style.transform=axis==='vertical'?'translateY(-'+(idx*100)+'%)':'translateX(-'+(idx*100)+'%)';
  const c=sl.querySelector('.mg-count'); if(c)c.textContent=`${idx+1} / ${n}`;
  [idx,(idx+1)%n].forEach(k=>{const s=sl.querySelector(`.mg-slide[data-i="${k}"][data-bg]`);if(s&&!s.style.backgroundImage)s.style.backgroundImage=`url('${s.dataset.bg}')`;});
  sl.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(_){}});
}
let lb=null, lbMedia=[], lbIdx=0;
function ensureLb(){
  if(lb)return lb;
  lb=document.createElement('div'); lb.className='mg-lb'; lb.hidden=true;
  lb.innerHTML='<button type="button" class="mg-lb-x" aria-label="બંધ કરો">✕</button><button type="button" class="mg-nav mg-prev" data-lb="-1" aria-label="પાછળનો">‹</button><div class="mg-lb-stage"></div><button type="button" class="mg-nav mg-next" data-lb="1" aria-label="આગળનો">›</button><span class="mg-count"></span>';
  document.body.appendChild(lb);
  lb.addEventListener('click',e=>{
    if(e.target.closest('.mg-lb-x')||e.target===lb||e.target.classList.contains('mg-lb-stage')){closeLb();return;}
    const s=e.target.closest('[data-lb]'); if(s)showLb(lbIdx+ +s.dataset.lb);
  });
  /* Horizontal swipe is handled by assets/maru-ghar-swipe.js, which recovers from
     Android touchcancel and triggers the [data-lb] buttons above. End-only touch
     handlers were removed because Chrome cancels that gesture without touchend. */
  document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')closeLb();if(e.key==='ArrowRight')showLb(lbIdx+1);if(e.key==='ArrowLeft')showLb(lbIdx-1);});
  return lb;
}
function showLb(i){
  if(!lbMedia.length)return; lbIdx=(i+lbMedia.length)%lbMedia.length; const m=lbMedia[lbIdx]; const st=lb.querySelector('.mg-lb-stage');
  st.replaceChildren();
  if(m.t==='img'){const im=document.createElement('img');im.src=m.l||m.url;im.alt='પ્રોપર્ટી ફોટો';st.appendChild(im);}
  else{const v=document.createElement('video');v.src=m.url;v.controls=true;v.autoplay=true;v.playsInline=true;st.appendChild(v);}
  lb.querySelector('.mg-count').textContent=`${lbIdx+1} / ${lbMedia.length}`;
  lb.querySelectorAll('.mg-nav').forEach(x=>x.style.display=lbMedia.length>1?'':'none');
}
function openLb(media,i){ensureLb();lbMedia=media;lb.hidden=false;document.body.style.overflow='hidden';showLb(i);}
function closeLb(){if(!lb)return;lb.hidden=true;lb.querySelector('.mg-lb-stage').replaceChildren();document.body.style.overflow='';}
if(grid){
  grid.addEventListener('mg-swipe',e=>{
    const sl=e.target.closest('.mg-slider');
    if(!sl||!e.detail||e.detail.axis!=='vertical')return;
    goTo(sl,+sl.dataset.cur+(e.detail.direction<0?-1:1),'vertical');
  });
  grid.addEventListener('click',e=>{
    const sl=e.target.closest('.mg-slider'); if(!sl)return;
    const step=e.target.closest('[data-mg-step]');
    if(step){goTo(sl,+sl.dataset.cur + +step.dataset.mgStep,'horizontal');return;}
    const openTarget=e.target.closest('[data-mg-open]');
    if(openTarget){const m=sliderData.get(sl);if(m){const requested=Number(openTarget.dataset.mgIndex);openLb(m,Number.isInteger(requested)&&requested>=0?requested:+sl.dataset.cur);}}
  });
  /* Swiping the photo strip is owned by assets/maru-ghar-swipe.js: it clicks the
     existing [data-mg-step] buttons, so counters, lazy images and video pausing all
     stay on the same code path. The handlers below are kept as a fallback for pages
     that load without the module, and are skipped while it is active. */
  /* Touch Events on phones plus Pointer Events for desktop; both swipe axes are supported. */
  let px=null,py=null,psl=null,pointerId=null;
  const finishLiveSwipe=(dx,dy,sl)=>{if(!sl||+sl.dataset.n<2)return;if(window.__mgSwipeReady)return;const delta=Math.abs(dx)>=Math.abs(dy)?dx:dy;if(Math.abs(delta)>24)goTo(sl,+sl.dataset.cur+(delta<0?1:-1));};
  grid.addEventListener('touchstart',e=>{const t=e.target.closest('.mg-track');if(!t||e.target.closest('video')||!e.touches.length){psl=null;return;}psl=t.closest('.mg-slider');px=e.touches[0].clientX;py=e.touches[0].clientY;},{passive:true});
  grid.addEventListener('touchend',e=>{if(!psl||px===null||py===null||!e.changedTouches.length)return;finishLiveSwipe(e.changedTouches[0].clientX-px,e.changedTouches[0].clientY-py,psl);px=null;py=null;psl=null;},{passive:true});
  grid.addEventListener('touchcancel',()=>{px=null;py=null;psl=null},{passive:true});
  grid.addEventListener('pointerdown',e=>{const t=e.target.closest('.mg-track');if(!t||e.pointerType!=='mouse'||e.button!==0){psl=null;return;}psl=t.closest('.mg-slider');px=e.clientX;py=e.clientY;pointerId=e.pointerId;try{t.setPointerCapture(e.pointerId)}catch(_){}});
  grid.addEventListener('pointerup',e=>{if(!psl||px===null||py===null||pointerId===null||e.pointerId!==pointerId)return;finishLiveSwipe(e.clientX-px,e.clientY-py,psl);px=null;py=null;psl=null;pointerId=null;});
  grid.addEventListener('pointercancel',()=>{px=null;py=null;psl=null;pointerId=null});
}

function mgIsListingExpired(p){const v=String(p.expiresOn||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const now=new Date();const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');return v<today;}

function renderShortVideos(items) {
  const section=document.getElementById('mgShortsSection');
  const track=document.getElementById('mgShortsTrack');
  if(!section||!track)return;
  for(const p of items){
    if(!p||p.closed||mgIsListingExpired(p))continue;
    const videos=(Array.isArray(p.videos)?p.videos:[]).filter(v=>v&&isHttps(v.url));
    for(const v of videos){
      const key=String(p.id||'')+'|'+String(v.url);
      if(Array.from(track.children).some(card=>card.dataset.key===key))continue;
      const card=document.createElement('article');
      card.className='mg-short-card';
      card.dataset.key=key;
      card.dataset.propertyId=p.id||'';
      card.innerHTML=`<div class="mg-short-media"><video src="${esc(v.url)}" poster="${esc(posterOf(v.url))}" controls playsinline preload="metadata" muted aria-label="${esc(p.title||'પ્રોપર્ટી')} વિડિયો"></video></div><div class="mg-short-copy"><strong>${esc(p.title||'પ્રોપર્ટી વિડિયો')}</strong><span>📍 ${esc(p.city||'ગાંધીનગર')} · ${esc(p.location||'')}</span><button type="button" class="mg-short-open">પ્રોપર્ટી જુઓ</button></div>`;
      const open=card.querySelector('.mg-short-open');
      if(open)open.addEventListener('click',()=>{
        const target=Array.from(grid.querySelectorAll('.property')).find(el=>el.dataset.id===String(p.id||''));
        if(target){target.scrollIntoView({behavior:'smooth',block:'center'});target.classList.add('mg-short-target');setTimeout(()=>target.classList.remove('mg-short-target'),1800);}
      });
      track.appendChild(card);
    }
  }
  section.hidden=track.children.length===0;
}

function renderLiveProperties(items) {
  if (!grid) return;
  renderShortVideos(items);
  // Only live approved items are rendered in configured mode; demo sample cards are removed.
  if (!items.length && !lastListingDoc) { grid.innerHTML=currentCity==='all'?'<div class="empty">હાલ મંજૂર થયેલી પ્રોપર્ટી ઉપલબ્ધ નથી. માલિકની લિસ્ટિંગ એડમિન મંજૂરી પછી અહીં દેખાશે.</div>':'<div class="empty">આ શહેરમાં હાલ મંજૂર પ્રોપર્ટી ઉપલબ્ધ નથી. બીજું શહેર કે "આખું ગુજરાત" પસંદ કરો.</div>'; }
  for (const p of items) {
    if(p.closed||mgIsListingExpired(p))continue;
    const article=document.createElement('article'); article.className='property';
    article.dataset.type=p.type||''; article.dataset.purpose=p.purpose==='ભાડે'?'rent':'sale';
    article.dataset.city=p.city||'ગાંધીનગર'; article.dataset.location=String(p.location||p.area||'').toLowerCase(); article.dataset.id=p.id||''; article.dataset.verified=p.verified?'1':'0'; article.dataset.bhk=p.bhk||''; article.dataset.furn=p.furnishing||''; article.dataset.pricenum=p.priceNum||''; const sqft=Number(String(p.areaSqft||'').replace(/,/g,'')); article.dataset.areasqm=Number.isFinite(sqft)&&sqft>0?String(Math.round(sqft*0.092903)):''; article.dataset.hasphotos=Array.isArray(p.photos)&&p.photos.length?'1':'0'; article.dataset.hasvideos=Array.isArray(p.videos)&&p.videos.length?'1':'0'; article.dataset.ts=p.createdMs||0; article.dataset.featured=p.featured?'1':''; if(p.closed) article.classList.add('closed'); itemsById.set(p.id,p); article.dataset.search=[p.location,p.city,(DEFAULT_CITIES.find(c=>c[0]===p.city)||[])[1],p.type,p.title,p.description].join(' ').toLowerCase();
    const media=buildMedia(p);
    const waText=encodeURIComponent(`નમસ્તે, મને ${p.type||'પ્રોપર્ટી'} (${p.purpose||''}) વિશે માહિતી જોઈએ. શહેર: ${p.city||'ગાંધીનગર'}. વિસ્તાર: ${p.location||''}. મારું ઘર પરથી લિસ્ટિંગ જોયું છે.`);
    article.innerHTML=`${sliderHtml(p,media)}<div class="property-body">${badgesHtml(p)}<h3 data-act="details">${esc(p.title||p.type||'પ્રોપર્ટી')}</h3><div class="loc">📍 ${esc(p.city||'ગાંધીનગર')} · ${esc(p.location||'વિગતો માટે સંપર્ક')} · <a class="mapa" href="${esc(mapHref(p))}" target="_blank" rel="noopener noreferrer">🗺️ નકશો</a></div><div class="price">${esc(p.price||'કિંમત માટે સંપર્ક')}</div><div class="details">${specsHtml(p)}</div>${p.offerTitle?`<div class="mg-offer" data-act="poster">🎉 ${esc(p.offerTitle)}${p.offerText?' — '+esc(p.offerText):''} · <u>પોસ્ટર જુઓ</u></div>`:''}</div><div class="property-foot"><button class="btn" type="button" data-contact="${esc(p.id)}" data-act="contact">📞 સંપર્ક નંબર જુઓ</button></div><div class="mg-tools"><button type="button" data-act="details">ℹ️ વિગત</button><button type="button" data-act="share">↗ શેર</button><button type="button" data-act="poster">🖼️ પોસ્ટર</button><button type="button" class="mg-fav${isFav(p.id)?' on':''}" data-act="fav" aria-label="મનપસંદ">${isFav(p.id)?'❤️':'🤍'}</button><button type="button" data-act="report" aria-label="ફરિયાદ">🚩</button><button type="button" data-act="compare" class="mg-compare-card" aria-label="તુલના માટે ઉમેરો">⇄ તુલના</button></div>`;
    grid.appendChild(article);
    const slEl=article.querySelector('.mg-slider'); if(slEl) sliderData.set(slEl,media);
  }
  if(count) count.textContent=`${grid.querySelectorAll('.property').length} પ્રોપર્ટી`;
  const more=document.getElementById('loadMoreListings'); if(more) more.hidden=!hasMoreListings;
  if(typeof window.filterProps==='function') window.filterProps();
}

const CACHE_KEY='mg_first_page_v5', CACHE_MS=5*60*1000;
let lastCursorMs=null;
function cityCacheKey(){return CACHE_KEY+'_'+(currentCity==='all'?'all':encodeURIComponent(currentCity));}
function readCache(){try{const c=JSON.parse(localStorage.getItem(cityCacheKey())||'null');if(c&&Date.now()-c.t<CACHE_MS&&Array.isArray(c.items))return c;}catch(_){}return null;}
function writeCache(items,lastMs,hasMore){try{localStorage.setItem(cityCacheKey(),JSON.stringify({t:Date.now(),items,lastMs,hasMore}));}catch(_){}}
async function loadApproved(reset=false) {
  if(loadingMore || (!hasMoreListings && !reset)) return;
  loadingMore=true;
  const more=document.getElementById('loadMoreListings'); if(more){more.disabled=true;more.textContent='લોડ થઈ રહ્યું છે…';}
  try {
    if(reset){lastListingDoc=null;lastCursorMs=null;hasMoreListings=true;grid?.replaceChildren();document.getElementById('mgShortsTrack')?.replaceChildren();const shortsSection=document.getElementById('mgShortsSection');if(shortsSection)shortsSection.hidden=true;
      const c=readCache(); if(c){renderLiveProperties(c.items);window.__mgRenderedListingCache=true;}}
    const pageLimit=PAGE_SIZE;
    const constraints=[where('status','==','approved'),where('city','==',LAUNCH_CITY),orderBy('createdAt','desc'),limit(pageLimit)];
    const isFirst=!lastListingDoc&&!lastCursorMs;
    if(lastListingDoc) constraints.push(startAfter(lastListingDoc)); else if(lastCursorMs) constraints.push(startAfter(Timestamp.fromMillis(lastCursorMs)));
    const snap=await getDocs(query(collection(db,'listings'),...constraints));
    lastListingDoc=snap.docs.at(-1)||lastListingDoc;
    hasMoreListings=snap.size===pageLimit;
    const items=snap.docs.map(d=>{const {createdAt,...r}=d.data();return {id:d.id,...r,createdMs:(createdAt&&createdAt.toMillis)?createdAt.toMillis():0};});
    if(isFirst){const lm=snap.docs.at(-1)?.data()?.createdAt;writeCache(items,lm&&lm.toMillis?lm.toMillis():null,hasMoreListings);}
    if(window.__mgRenderedListingCache){grid?.replaceChildren();document.getElementById('mgShortsTrack')?.replaceChildren();const shortsSection=document.getElementById('mgShortsSection');if(shortsSection)shortsSection.hidden=true;window.__mgRenderedListingCache=false;}
    renderLiveProperties(items);
  } catch(e) {
    console.error('Maru Ghar listing page load failed:',e);
    setStatus('લિસ્ટિંગ લોડ ન થઈ. ઇન્ટરનેટ તપાસી ફરી પ્રયાસ કરો.',true);
  } finally {
    loadingMore=false;
    if(more){more.disabled=false;more.textContent='વધુ પ્રોપર્ટી જુઓ';more.hidden=!hasMoreListings;}
    window.dispatchEvent(new CustomEvent('mg-city-listings-loaded',{detail:{city:currentCity}}));
  }
}

// ======== Scheme poster, details sheet, share, favourites, reports ========
const itemsById=new Map();
window.mgGetPropertyById=id=>itemsById.get(String(id))||null;
let siteUrlSetting='';
async function loadSettings(){try{const s=await getDoc(doc(db,'settings','site'));if(s.exists())siteUrlSetting=String(s.data().url||'')}catch(e){console.warn('settings load failed:',e)}}
function siteUrl(){if(/^https:\/\//i.test(siteUrlSetting))return siteUrlSetting;
  if(/^https?:$/.test(location.protocol)&&!['localhost','127.0.0.1'].includes(location.hostname))return location.origin+location.pathname.replace(/[^/]*$/,'');return '';}
const getFavs=()=>{try{return JSON.parse(localStorage.getItem('mg_favs')||'[]')}catch(_){return[]}};
const isFav=id=>getFavs().includes(id);
function toggleFav(id){let f=getFavs();f=f.includes(id)?f.filter(x=>x!==id):[...f,id];try{localStorage.setItem('mg_favs',JSON.stringify(f))}catch(_){}const on=f.includes(id);if(typeof window.mgSyncFavorite==='function')window.mgSyncFavorite(id,on);return on;}
function timeAgo(ms){
  if(!ms)return '';
  const m=Math.max(0,Math.floor((Date.now()-ms)/60000));
  if(m<1)return 'હમણાં જ';
  if(m<60)return m+' મિનિટ પહેલાં';
  const h=Math.floor(m/60);
  if(h<24)return h+' કલાક પહેલાં';
  const d=Math.floor(h/24);
  if(d<30)return d+' દિવસ પહેલાં';
  const months=Math.floor(d/30);
  if(months<12)return months+' મહિના પહેલાં';
  return Math.floor(months/12)+' વર્ષ પહેલાં';
}
function uploadDateTime(ms){
  if(!ms)return '';
  return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(ms));
}
function refreshListingTimes(){
  document.querySelectorAll('[data-mg-created-ms]').forEach(el=>{
    const ms=Number(el.dataset.mgCreatedMs||0);
    if(ms)el.textContent='🕒 '+timeAgo(ms)+' · '+uploadDateTime(ms);
  });
}
function badgesHtml(p){const a=[];
  if(p.closed)a.push(`<span class="mg-b sold">🔴 ${p.purpose==='ભાડે'?'ભાડે અપાઈ ગયું':'વેચાઈ ગયું'}</span>`);
  if(p.verified)a.push('<span class="mg-b ver">✔ વેરિફાઇડ</span>');
  if(p.featured)a.push('<span class="mg-b feat">⭐ ફીચર્ડ</span>');
  if(p.offerTitle)a.push(`<span class="mg-b off">🎉 ${esc(p.offerTitle)}</span>`);
  if(p.createdMs)a.push(`<span class="mg-b" data-mg-created-ms="${Number(p.createdMs)||0}">🕒 ${timeAgo(p.createdMs)} · ${uploadDateTime(p.createdMs)}</span>`);
  return `<div class="mg-badges">${a.join('')}</div>`;}
function specsHtml(p){const a=[p.type||'પ્રોપર્ટી'];if(p.bhk)a.push(p.bhk);if(p.areaSqft)a.push(p.areaSqft+' ચો.ફૂટ');if(p.floor)a.push('માળ '+p.floor);if(p.furnishing)a.push(p.furnishing);if(p.parking)a.push(p.parking);return a.map(x=>`<span>${esc(x)}</span>`).join('');}
function shareText(p){return `${p.type||'પ્રોપર્ટી'} (${p.purpose||''}) — ${p.city||'ગાંધીનગર'}, ${p.location||''}\n${p.price?'💰 '+p.price+'\n':''}${p.offerTitle?'🎉 '+p.offerTitle+(p.offerText?': '+p.offerText:'')+'\n':''}${siteUrl()?'🔗 '+siteUrl()+'\n':''}— મારું ઘર`;}
async function shareListing(p){const text=shareText(p);try{if(navigator.share){await navigator.share({title:'મારું ઘર',text});return}}catch(e){if(e&&e.name==='AbortError')return}
  window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');}
async function reportListing(p){const reason=(prompt('આ લિસ્ટિંગમાં શું ખોટું છે? ટૂંકમાં લખો (ખોટો ફોન, વેચાઈ ગયું, ખોટી માહિતી…):')||'').trim();
  if(reason.length<2)return;
  try{if(!auth.currentUser)await signInAnonymously(auth);await addDoc(collection(db,'reports'),{listingId:String(p.id).slice(0,40),reason:reason.slice(0,300),createdAt:serverTimestamp(),uid:auth.currentUser.uid});alert('આભાર! તમારી ફરિયાદ એડમિનને મોકલાઈ.');}
  catch(e){console.error(e);alert('ફરિયાદ મોકલી શકાઈ નથી. થોડી વાર પછી ફરી પ્રયાસ કરો.');}}
function closeSheets(){document.querySelectorAll('.mgm').forEach(x=>x.remove());document.body.style.overflow='';}
function sheet(inner){closeSheets();const m=document.createElement('div');m.className='mgm';m.innerHTML=`<div class="mgm-box"><button type="button" class="mgm-x" aria-label="બંધ કરો">✕</button>${inner}</div>`;
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('.mgm-x'))closeSheets()});document.body.appendChild(m);document.body.style.overflow='hidden';return m;}
async function getPrivateOwnerPhone(listingId){
  const u=auth?.currentUser;
  if(!u||u.isAnonymous){alert('માલિકનો સંપર્ક નંબર જોવા માટે પહેલાં ગ્રાહક એકાઉન્ટમાં Login કરો.');document.getElementById('customerAccount')?.scrollIntoView({behavior:'smooth'});return '';}
  try{const snap=await getDoc(doc(db,'listingContacts',String(listingId)));if(!snap.exists())throw new Error('આ લિસ્ટિંગનો સંપર્ક નંબર હજી ખાનગી રેકોર્ડમાં ખસેડાયો નથી. Adminને સંપર્ક કરો.');return String(snap.data().ownerPhone||'');}
  catch(e){console.error('private owner contact read failed',e);alert(e.code==='permission-denied'?'નંબર જોવા માટે ગ્રાહક Login જરૂરી છે.':(e.message||'સંપર્ક નંબર લોડ ન થયો.'));return '';}
}
function phoneDigits(phone){let d=String(phone||'').replace(/\D/g,'');if(d.length===11&&d.startsWith('0'))d=d.slice(1);if(d.length===12&&d.startsWith('91'))d=d.slice(2);return /^[6-9]\d{9}$/.test(d)?'91'+d:'';}
async function revealOwnerContact(p){const phone=await getPrivateOwnerPhone(p.id);if(!phone)return;const digits=phoneDigits(phone);if(!digits){alert('માલિકનો મોબાઇલ નંબર યોગ્ય ફોર્મેટમાં ઉપલબ્ધ નથી. Admin દ્વારા તપાસ કરાવો.');return;}const choice=confirm('માલિકનો નંબર: '+phone+'\nOK દબાવો તો ફોન કોલ થશે. Cancel દબાવો તો WhatsApp ખૂલશે.');if(choice){location.href='tel:+'+digits;}else{window.open('https://wa.me/'+digits+'?text='+encodeURIComponent('નમસ્તે, મારું ઘર પર તમારી પ્રોપર્ટી જોઈ. વધુ માહિતી આપશો?'),'_blank','noopener,noreferrer');}}
window.mgRevealOwnerContact=revealOwnerContact;
function rememberRecentlyViewed(p){
  if(!p||!p.id)return;
  try{const ids=JSON.parse(localStorage.getItem('mg_recently_viewed')||'[]').filter(id=>id!==String(p.id));ids.unshift(String(p.id));localStorage.setItem('mg_recently_viewed',JSON.stringify(ids.slice(0,8)));}catch(_){}
  renderRecentlyViewed();
}
async function renderRecentlyViewed(){
  const host=document.getElementById('mgRecentlyViewedList');if(!host||!db)return;
  let ids=[];try{ids=JSON.parse(localStorage.getItem('mg_recently_viewed')||'[]').filter(x=>typeof x==='string').slice(0,8)}catch(_){}
  if(!ids.length){host.replaceChildren();const section=document.getElementById('mgRecentlyViewed');if(section)section.hidden=true;return;}
  const section=document.getElementById('mgRecentlyViewed');if(section)section.hidden=false;
  const found=await Promise.all(ids.map(async id=>{try{if(itemsById.has(id))return itemsById.get(id);const snap=await getDoc(doc(db,'listings',id));if(!snap.exists()||snap.data().status!=='approved')return null;const data=snap.data();const {createdAt,...rest}=data;const item={id:snap.id,...rest,createdMs:createdAt&&createdAt.toMillis?createdAt.toMillis():0};itemsById.set(id,item);return item;}catch(_){return null;}}));
  host.replaceChildren();
  found.filter(Boolean).forEach(p=>{const btn=document.createElement('button');btn.type='button';btn.className='mg-recent-item';const title=document.createElement('strong');title.textContent=p.title||p.type||'પ્રોપર્ટી';const meta=document.createElement('span');meta.textContent=[p.city||'ગાંધીનગર',p.location||'',p.price||''].filter(Boolean).join(' · ');btn.append(title,meta);btn.addEventListener('click',()=>openDetails(p));host.appendChild(btn);});
  if(section)section.hidden=!host.childElementCount;
}
function openPanorama(url,title){
  if(!isHttps(url))return;
  const old=document.getElementById('mgPanoramaViewer');old?.remove();
  const root=document.createElement('section');root.id='mgPanoramaViewer';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','360 degree property tour');
  root.style.cssText='position:fixed;inset:0;z-index:10050;background:#071b17;color:#fff;display:flex;flex-direction:column';
  root.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#102e27"><strong>🌐 360° વર્ચ્યુઅલ ટૂર · '+esc(title||'પ્રોપર્ટી')+'</strong><button type="button" data-close style="border:0;border-radius:50%;width:40px;height:40px;font-size:22px">✕</button></div><canvas aria-label="360 degree panorama. Drag to look around." style="display:block;flex:1;width:100%;height:100%;touch-action:none"></canvas><div style="padding:10px;text-align:center;color:#d7e7df;font-size:13px">આંગળીથી અથવા માઉસથી ખેંચીને 360° જુઓ · સ્ક્રોલથી ઝૂમ કરો</div>';
  document.body.appendChild(root);document.body.style.overflow='hidden';
  const close=()=>{root.remove();document.body.style.overflow='';};
  root.querySelector('[data-close]').addEventListener('click',close);
  const canvas=root.querySelector('canvas'),gl=canvas.getContext('webgl',{antialias:true});
  if(!gl){const img=new Image();img.src=url;img.alt='360 panorama';img.style.cssText='max-width:100%;max-height:100%;object-fit:contain;margin:auto';canvas.replaceWith(img);return;}
  const vs='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs='precision highp float;varying vec2 v;uniform sampler2D tex;uniform float yaw;uniform float pitch;uniform float zoom;uniform float aspect;void main(){float x=(v.x-.5)*2.0*aspect/zoom;float y=(.5-v.y)*2.0/zoom;vec3 d=normalize(vec3(x,y,1.0));float cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw);d=vec3(d.x, d.y*cp-d.z*sp, d.y*sp+d.z*cp);d=vec3(d.x*cy+d.z*sy,d.y,-d.x*sy+d.z*cy);vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159265);gl_FragColor=texture2D(tex,uv);}';
  const shader=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;};
  try{
    const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('WebGL link failed');gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const uniforms={yaw:gl.getUniformLocation(program,'yaw'),pitch:gl.getUniformLocation(program,'pitch'),zoom:gl.getUniformLocation(program,'zoom'),aspect:gl.getUniformLocation(program,'aspect')};
    let yaw=0,pitch=0,zoom=1,drag=null;
    const draw=()=>{const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),dpr=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(uniforms.yaw,yaw);gl.uniform1f(uniforms.pitch,pitch);gl.uniform1f(uniforms.zoom,zoom);gl.uniform1f(uniforms.aspect,w/h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
    const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);draw();};img.onerror=()=>{canvas.insertAdjacentHTML('afterend','<p style="padding:16px">360° ફોટો લોડ થઈ શક્યો નથી.</p>');};img.src=url;
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*.005;pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-drag.y)*.005));drag={x:e.clientX,y:e.clientY};draw();});
    canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
    canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(2.5,zoom*(e.deltaY>0?.92:1.08)));draw();},{passive:false});
    window.addEventListener('resize',draw);root.addEventListener('remove',()=>window.removeEventListener('resize',draw),{once:true});
  }catch(err){console.error('360 viewer:',err);const img=new Image();img.src=url;img.alt='360 panorama';img.style.cssText='max-width:100%;max-height:100%;object-fit:contain;margin:auto';canvas.replaceWith(img);}
}
function openDetails(p){
  rememberRecentlyViewed(p);
  const imgs=(Array.isArray(p.photos)?p.photos:[]).filter(x=>x&&isHttps(x.url)).map(x=>cld(x.url,'f_auto,q_auto,w_1000'));
  const spec=[['લિસ્ટિંગ આપનાર',({owner:'માલિક',broker:'બ્રોકર',builder:'બિલ્ડર'})[p.ownerType]||'માલિક'],['પ્રકાર',p.type],['હેતુ',p.purpose],['BHK',p.bhk],['ક્ષેત્રફળ',p.areaSqft?p.areaSqft+' ચો.ફૂટ':''],['માળ',p.floor],['ફર્નિચર',p.furnishing],['પાર્કિંગ',p.parking],['ડિપોઝિટ',p.deposit]].filter(x=>x[1]);
  const m=sheet(`${imgs.length?`<div class="mgm-gal">${imgs.map(u=>`<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>`:''}${badgesHtml(p)}<h3>${esc(p.title||p.type||'પ્રોપર્ટી')}</h3><div class="loc">📍 ${esc(p.city||'ગાંધીનગર')} · ${esc(p.location||'')}</div><div class="mgm-price">${esc(p.price||'કિંમત માટે સંપર્ક')}</div>${p.panoramaUrl&&isHttps(p.panoramaUrl)?`<button type="button" class="btn" data-s="panorama" style="width:100%;margin:10px 0">🌐 360° વર્ચ્યુઅલ ટૂર જુઓ</button>`:''}${p.offerTitle?`<div class="mg-offer" style="cursor:default">🎉 ${esc(p.offerTitle)}${p.offerText?' — '+esc(p.offerText):''}${p.offerUntil?' (📅 '+esc(p.offerUntil)+' સુધી)':''}</div>`:''}<div class="mgm-spec">${spec.map(([k,v])=>`<div><b>${esc(k)}</b>${esc(v)}</div>`).join('')}</div><div style="margin:14px 0;border-radius:12px;overflow:hidden;border:1px solid #d8dce2"><iframe title="પ્રોપર્ટીનું Google Maps સ્થાન" loading="lazy" referrerpolicy="no-referrer-when-downgrade" width="100%" height="220" style="border:0;display:block" src="https://www.google.com/maps?q=${encodeURIComponent([p.location,p.city||'ગાંધીનગર','ગુજરાત'].filter(Boolean).join(', '))}&output=embed"></iframe></div>${p.description?`<p style="line-height:1.6;white-space:pre-line">${esc(p.description)}</p>`:''}<div class="mgm-act"><button type="button" data-s="contact">📞 માલિકનો સંપર્ક નંબર જુઓ</button><a class="alt" target="_blank" rel="noopener noreferrer" href="${esc(mapHref(p))}">🗺️ નકશો</a><button type="button" class="alt" data-s="enquiry">✉️ પૂછપરછ</button><button type="button" class="alt" data-s="offer">💰 તમારી ઓફર આપો</button><button type="button" class="alt" data-s="visit">📅 મુલાકાત બુક કરો</button><button type="button" class="alt" data-s="share">↗ શેર કરો</button><button type="button" class="alt" data-s="poster">🖼️ પોસ્ટર</button><button type="button" class="alt" data-s="report">🚩 ફરિયાદ</button></div>`);
  m.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;if(b.dataset.s==='panorama')openPanorama(p.panoramaUrl,p.title||p.type);else if(b.dataset.s==='share')shareListing(p);else if(b.dataset.s==='poster')openPoster(p);else if(b.dataset.s==='contact')revealOwnerContact(p);else if(b.dataset.s==='enquiry'){if(window.mgCreateEnquiry)window.mgCreateEnquiry(p);else alert('ગ્રાહક એકાઉન્ટ મોડ્યુલ લોડ થઈ રહ્યું છે. ફરી પ્રયાસ કરો.')}else if(b.dataset.s==='visit'){if(window.mgCreateSiteVisit)window.mgCreateSiteVisit(p);else alert('મુલાકાત બુકિંગ મોડ્યુલ લોડ થઈ રહ્યું છે. ફરી પ્રયાસ કરો.')}else if(b.dataset.s==='offer'){if(window.mgCreateOffer)window.mgCreateOffer(p);else alert('ઓફર મોડ્યુલ લોડ થઈ રહ્યું છે. ફરી પ્રયાસ કરો.')}else reportListing(p);});
}
function wrapText(ctx,text,x,y,maxW,lh,maxLines){const words=String(text).split(/\s+/);let line='',lines=[];for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);
  lines=lines.slice(0,maxLines);lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lh));return y+lines.length*lh;}
function loadImg(url){return new Promise(res=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>res(null);i.src=url;});}
async function drawPoster(p,withPhoto){
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const F="'Noto Sans Gujarati','Shruti','Nirmala UI','Segoe UI',Arial,sans-serif";
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#071f1b');g.addColorStop(1,'#12493c');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.strokeStyle='#e7bd63';x.lineWidth=8;x.strokeRect(24,24,W-48,H-48);x.lineWidth=2;x.strokeRect(40,40,W-80,H-80);
  x.textAlign='center';x.fillStyle='#ffdd00';x.font=`800 64px ${F}`;x.fillText('🏠 મારું ઘર',W/2,125);x.fillStyle='#b8cfc5';x.font=`600 26px ${F}`;x.fillText('TRUST • HOME • PROPERTY',W/2,168);
  // photo
  const url=(Array.isArray(p.photos)?p.photos:[]).find(a=>a&&isHttps(a.url));let img=null;if(withPhoto&&url)img=await loadImg(cld(url.url,'f_auto,q_auto,w_1100'));
  x.save();x.beginPath();x.roundRect?x.roundRect(70,200,940,470,28):x.rect(70,200,940,470);x.clip();
  if(img){const s=Math.max(940/img.width,470/img.height),w=img.width*s,h=img.height*s;x.drawImage(img,70+(940-w)/2,200+(470-h)/2,w,h)}else{x.fillStyle='#0e3a32';x.fillRect(70,200,940,470);x.font='200px serif';x.fillStyle='#e7bd63';x.fillText('🏠',W/2,480)}
  x.restore();x.strokeStyle='#e7bd63';x.lineWidth=4;x.beginPath();x.roundRect?x.roundRect(70,200,940,470,28):x.rect(70,200,940,470);x.stroke();
  // offer ribbon
  const title=p.offerTitle||'નવી પ્રોપર્ટી ઉપલબ્ધ';
  const rg=x.createLinearGradient(70,0,1010,0);rg.addColorStop(0,'#ffdd00');rg.addColorStop(1,'#d9a400');x.fillStyle=rg;x.beginPath();x.roundRect?x.roundRect(70,700,940,120,24):x.rect(70,700,940,120);x.fill();
  x.fillStyle='#1b2a1d';x.font=`900 ${title.length>16?54:68}px ${F}`;x.fillText('🎉 '+title,W/2,780);
  let y=868;x.fillStyle='#ffffff';x.font=`700 44px ${F}`;
  if(p.offerText)y=wrapText(x,p.offerText,W/2,y,900,58,2);
  if(p.offerUntil){x.fillStyle='#ffd3df';x.font=`700 36px ${F}`;x.fillText('📅 '+p.offerUntil+' સુધી',W/2,y+10);y+=56}
  y=Math.max(y+30,990);
  x.fillStyle='#f3d37b';x.font=`800 46px ${F}`;x.fillText([p.type,p.bhk,p.purpose].filter(Boolean).join(' · '),W/2,y);
  x.fillStyle='#e9f3ee';x.font=`600 38px ${F}`;x.fillText('📍 '+[p.city,p.location].filter(Boolean).join(', '),W/2,y+60);
  x.fillStyle='#ffdd00';x.font=`900 64px ${F}`;x.fillText(p.price||'કિંમત માટે સંપર્ક',W/2,y+142);
  if(siteUrl()){x.fillStyle='#b8cfc5';x.font=`500 28px ${F}`;x.fillText(siteUrl().replace(/^https:\/\//,''),W/2,H-70)}
  return c;}
async function openPoster(p){
  const m=sheet('<h3>🖼️ ડિજિટલ પોસ્ટર</h3><p class="loc">પોસ્ટર તૈયાર થઈ રહ્યું છે…</p>');
  let c;try{c=await drawPoster(p,true);c.toDataURL('image/jpeg',0.9)}catch(_){c=await drawPoster(p,false)}
  const url=c.toDataURL('image/jpeg',0.92);
  m.querySelector('.mgm-box').innerHTML=`<button type="button" class="mgm-x" aria-label="બંધ કરો">✕</button><h3>🖼️ ડિજિટલ પોસ્ટર</h3><img class="mgm-poster" src="${url}" alt="પોસ્ટર"><div class="mgm-act"><button type="button" data-s="sharepic">↗ પોસ્ટર શેર કરો</button><a class="alt" href="${url}" download="maru-ghar-poster.jpg">⬇ સેવ કરો</a></div><p class="loc">સેવ ન થાય તો પોસ્ટર પર લાંબો સમય દબાવી "ઇમેજ સેવ" કરો.</p>`;
  m.querySelector('[data-s="sharepic"]').addEventListener('click',async()=>{try{const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.92));const f=new File([blob],'maru-ghar-poster.jpg',{type:'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:shareText(p)});return}}catch(e){if(e&&e.name==='AbortError')return}
    shareListing(p);});
}
// one click handler for all card buttons
grid&&grid.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const card=el.closest('.property');const p=card&&itemsById.get(card.dataset.id);if(!p)return;
  const a=el.dataset.act;
  if(a==='details')openDetails(p);else if(a==='poster')openPoster(p);else if(a==='share')shareListing(p);else if(a==='report')reportListing(p);else if(a==='compare')window.dispatchEvent(new CustomEvent('mg-compare-select',{detail:{id:p.id}}));
  else if(a==='contact')revealOwnerContact(p);
  else if(a==='fav'){const on=toggleFav(p.id);el.classList.toggle('on',on);el.textContent=on?'❤️':'🤍';if(typeof window.filterProps==='function'&&window.__favOnly)window.filterProps();}});

async function init() {
  if (!isFirebaseConfigured()) {
    if(count) count.textContent='ડેમો લિસ્ટિંગ';
    setStatus('',true);
    return;
  }
  try {
    const app=initializeApp(firebaseConfig);
    // Keep previously read listings available offline and queue Firestore writes until reconnection.
    // If IndexedDB persistence is unavailable (private mode / restricted browser), fall back safely.
    try {
      db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
      window.__mgOfflineCache='persistent';
    } catch(cacheError) {
      console.warn('Persistent Firestore cache unavailable; using memory cache:',cacheError);
      db=getFirestore(app);
      window.__mgOfflineCache='memory-fallback';
    }
    auth=getAuth(app);
    const aiFunctions=getFunctions(app);
    const aiAssistant=httpsCallable(aiFunctions,'maruGharAiAssistant',{timeout:30000});
    window.mgAskAi=async question=>{
      const text=String(question||'').trim().slice(0,1200);
      if(text.length<3)throw new Error('તમારો પ્રશ્ન થોડો વિગતવાર લખો.');
      if(!auth.currentUser)await signInAnonymously(auth);
      const result=await aiAssistant({question:text});
      return String(result?.data?.answer||'');
    };
    liveMode=true;
    // Visible connectivity state; does not interrupt the page or clear cached listings.
    let networkNotice=document.getElementById('mgNetworkStatus');
    if(!networkNotice){
      networkNotice=document.createElement('div');
      networkNotice.id='mgNetworkStatus';
      networkNotice.setAttribute('role','status');
      networkNotice.setAttribute('aria-live','polite');
      networkNotice.style.cssText='position:sticky;top:0;z-index:1200;display:none;padding:8px 12px;text-align:center;font-size:13px;font-weight:700;background:#fff1d6;color:#704500;border:1px solid #e0bd70;border-radius:10px;margin:6px 0';
      const host=document.getElementById('listings')||grid?.parentElement||document.body;
      host.insertBefore(networkNotice,host.firstChild);
    }
    const refreshNetworkNotice=()=>{
      const offline=!navigator.onLine;
      networkNotice.textContent=offline?'ઇન્ટરનેટ બંધ છે — અગાઉ લોડ થયેલી મિલકતો દેખાઈ શકે છે. નવી મિલકત મોકલવા માટે ઇન્ટરનેટ જરૂરી છે.':'';
      networkNotice.style.display=offline?'block':'none';
    };
    window.addEventListener('offline',refreshNetworkNotice);
    window.addEventListener('online',refreshNetworkNotice);
    refreshNetworkNotice();
    // Admin shortcut buttons exist in the page but stay hidden for everyone except the signed-in admin.
    onAuthStateChanged(auth,u=>{const ok=!!u&&!u.isAnonymous&&u.uid===ADMIN_UID;['adminNavLink','adminQuick'].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.toggle('hidden',!ok)})});
    // Do not block the first property render on secondary settings/city metadata reads.
    loadCities();
    loadSettings();
    const cityEl=document.getElementById('cityFilter');
    const restoreSearchViewport=(y,gridAnchor,listAnchor)=>{
      const root=document.documentElement,body=document.body;
      const oldBehavior=root.style.scrollBehavior;
      root.style.scrollBehavior='auto';
      if(grid)grid.style.overflowAnchor='none';
      const listingHost=document.getElementById('listings');
      if(listingHost)listingHost.style.overflowAnchor='none';
      if(body)body.style.overflowAnchor='none';
      const restore=()=>window.scrollTo(0,y);
      restore();
      requestAnimationFrame(()=>{restore();requestAnimationFrame(restore);});
      [120,320,700].forEach(ms=>setTimeout(()=>{
        restore();
        if(ms===700){
          root.style.scrollBehavior=oldBehavior;
          if(grid)grid.style.overflowAnchor=gridAnchor;
          if(listingHost)listingHost.style.overflowAnchor=listAnchor;
          if(body)body.style.overflowAnchor='';
        }
      },ms));
    };
    window.mgSelectCity=async(nextCity)=>{
      const savedY=window.scrollY||window.pageYOffset||0;
      const gridAnchor=grid?grid.style.overflowAnchor:'';
      const listingHost=document.getElementById('listings');
      const listAnchor=listingHost?listingHost.style.overflowAnchor:'';
      currentCity=LAUNCH_CITY;
      if(cityEl)cityEl.value=LAUNCH_CITY;
      populateAreaFilter(currentCity);
      let wait=0;
      while(loadingMore&&wait++<50)await new Promise(r=>setTimeout(r,100));
      if(loadingMore)throw new Error('પહેલાની લિસ્ટિંગ લોડ થવામાં વિલંબ છે. ફરી પ્રયાસ કરો.');
      try{await loadApproved(true);}
      finally{restoreSearchViewport(savedY,gridAnchor,listAnchor);}
      return true;
    };
    if(cityEl)cityEl.addEventListener('change',()=>{window.mgSelectCity(cityEl.value||'all').catch(e=>console.error('city listing refresh failed',e));});
    populateAreaFilter(currentCity);
    const areaEl=document.getElementById('areaFilter');
    if(areaEl)areaEl.addEventListener('change',async()=>{
      const savedY=window.scrollY||window.pageYOffset||0;
      const root=document.documentElement,oldBehavior=root.style.scrollBehavior;
      root.style.scrollBehavior='auto';
      const host=document.getElementById('listings'),oldAnchor=host?host.style.overflowAnchor:'';
      if(host)host.style.overflowAnchor='none';
      try{
        let wait=0;while(loadingMore&&wait++<50)await new Promise(r=>setTimeout(r,100));
        if(typeof window.filterProps==='function')window.filterProps();
      }finally{
        const restore=()=>window.scrollTo(0,savedY);
        restore();requestAnimationFrame(()=>{restore();requestAnimationFrame(restore);});
        [120,320,700].forEach(ms=>setTimeout(()=>{restore();if(ms===700){root.style.scrollBehavior=oldBehavior;if(host)host.style.overflowAnchor=oldAnchor;}},ms));
      }
    });
    window.addEventListener('mg-language-changed',()=>populateAreaFilter(currentCity));
    await loadApproved(true);
    renderRecentlyViewed();
    setStatus('',false);
  } catch (e) {
    console.error('Maru Ghar Firebase init/read failed:',e);
    setStatus('લિસ્ટિંગ લોડ ન થઈ. ઇન્ટરનેટ તપાસી ફરી પ્રયાસ કરો.',true);
  }
}


window.mgSearchProperties=async function(){
  const input=document.getElementById('query');
  const button=document.querySelector('.searchbox button[onclick*="mgSearchProperties"]');
  const grid=document.getElementById('properties');
  const list=document.getElementById('listings');
  const savedY=window.scrollY||window.pageYOffset||0;
  const oldAnchor=grid?grid.style.overflowAnchor:'';
  const oldListAnchor=list?list.style.overflowAnchor:'';
  let restoreTimers=[];
  const restorePagePosition=()=>{
    if(grid)grid.style.overflowAnchor='none';
    if(list)list.style.overflowAnchor='none';
    window.scrollTo({top:savedY,left:0,behavior:'auto'});
  };
  if(grid)grid.style.overflowAnchor='none';
  if(list)list.style.overflowAnchor='none';
  if(button){button.disabled=true;button.dataset.oldLabel=button.textContent;button.textContent='શોધી રહ્યું છે…';}
  try{
    // Keep the user's current position while result pages are appended.
    // Do not blur the search input: mobile keyboards can otherwise force a viewport jump.
    let safety=0,waitCycles=0;
    while(liveMode&&hasMoreListings&&safety<30){
      if(loadingMore){
        // A concurrent page load must not trap Search in an endless wait.
        if(waitCycles++>=50)break;
        await new Promise(resolve=>setTimeout(resolve,100));
        continue;
      }
      waitCycles=0;
      await loadApproved(false);
      safety++;
      restorePagePosition();
    }
    if(typeof window.filterProps==='function')window.filterProps();
    const countEl=document.getElementById('count');
    if(countEl&&countEl.textContent.includes('0 '))countEl.textContent='આ શોધ માટે કોઈ પ્રોપર્ટી મળી નથી. શહેર અથવા વિસ્તારનું નામ તપાસો.';
    // After Search is pressed, take the user directly to the matching results.
    // Keep the viewport at the search controls; results remain directly below them.
  }catch(error){console.error('property search failed',error);if(typeof window.filterProps==='function')window.filterProps();}
  finally{
    if(grid)grid.style.overflowAnchor=oldAnchor;
    if(list)list.style.overflowAnchor=oldListAnchor;
    if(button){button.disabled=false;button.textContent=button.dataset.oldLabel||'શોધો';}
  }
};

if(form) form.addEventListener('submit', async ev=>{
  ev.preventDefault();
  if(!isFirebaseConfigured() || !db || !auth) { setStatus('લિસ્ટિંગ હમણાં મોકલી શકાતી નથી. થોડી વાર પછી ફરી પ્રયાસ કરો.',true); return; }
  const files=[...(document.getElementById('propertyPhotos')?.files||[])];
  submitBtn.disabled=true; submitBtn.textContent='માહિતી અને ફોટા મોકલાઈ રહ્યા છે…'; setStatus('કૃપા કરીને રાહ જુઓ…');
  try {
    // Anonymous sign-in lets the Firestore rule require an authenticated request without exposing private keys.
    if(!auth.currentUser) await signInAnonymously(auth);
    const uploaded=[];
    for(let i=0;i<files.length;i++){setStatus(`ફોટો ${i+1}/${files.length} અપલોડ થઈ રહ્યો છે…`);uploaded.push(await uploadPhoto(files[i]));}
    const panoFile=document.getElementById('propertyPanorama')?.files?.[0];
    let panoramaUrl='';if(panoFile){if(!['image/jpeg','image/png','image/webp'].includes(panoFile.type)||panoFile.size>8*1024*1024)throw new Error('360° ફોટો JPG/PNG/WEBP અને 8 MB સુધી હોવો જોઈએ.');let ratio=0;if(typeof createImageBitmap==='function'){const bmp=await createImageBitmap(panoFile);ratio=bmp.width/bmp.height;bmp.close();}else{ratio=await new Promise((resolve,reject)=>{const im=new Image(),u=URL.createObjectURL(panoFile);im.onload=()=>{resolve(im.width/im.height);URL.revokeObjectURL(u);};im.onerror=()=>{URL.revokeObjectURL(u);reject(new Error('360° ફોટો વાંચી શકાતો નથી.'));};im.src=u;});}if(ratio<1.8||ratio>2.2)throw new Error('360° ટૂર માટે 2:1 equirectangular પેનોરમા ફોટો જરૂરી છે.');const pano=await uploadPhoto(panoFile);panoramaUrl=pano.url;}
    const vfiles=[...(document.getElementById('propertyVideos')?.files||[])];
    const uploadedVideos=[];
    for(let i=0;i<vfiles.length;i++){
      setStatus(`વિડિયો ${i+1}/${vfiles.length} અપલોડ થઈ રહ્યો છે…`);
      const v=await uploadVideo(vfiles[i],pct=>{ if(pct>=0) setStatus(`વિડિયો ${i+1}/${vfiles.length} અપલોડ: ${pct}%`); else setStatus(`નેટવર્ક સમસ્યા. ફરી પ્રયાસ ${-pct+1}/3…`,true); });
      uploadedVideos.push({url:v.url,publicId:v.publicId,format:v.format,bytes:v.bytes});
    }
    const fd=new FormData(form); const payload={
      ownerName:String(fd.get('ownerName')||'').trim(), ownerType:String(fd.get('ownerType')||'owner'),
      type:String(fd.get('type')||''), purpose:String(fd.get('purpose')||''), location:String(fd.get('location')||'').trim(),
      city:LAUNCH_CITY, price:String(fd.get('price')||'').trim(), description:String(fd.get('description')||'').trim(), ownerConsent:fd.get('ownerConsent')==='on', photos:uploaded, videos:uploadedVideos, ...(panoramaUrl?{panoramaUrl}:{}),
      status:'pending', expiresOn:new Date(Date.now()+90*86400000).toISOString().slice(0,10), createdAt:serverTimestamp(), submitterUid:auth.currentUser.uid
    };
    ['bhk','areaSqft','floor','furnishing','parking','deposit','offerTitle','offerText','offerUntil'].forEach(k=>{const v=String(fd.get(k)||'').trim();if(v)payload[k]=v;});
    { const pn=Number(String(fd.get('priceNum')||'').replace(/,/g,'')); if(isFinite(pn)&&pn>0) payload.priceNum=Math.round(pn); }
    { const ml=String(fd.get('mapLink')||'').trim(); if(ml){ if(!/^https:\/\//i.test(ml)) throw new Error('નકશાની લિંક https:// થી શરૂ થવી જોઈએ.'); payload.mapLink=ml; } }
    if(payload.ownerName.length<2 || payload.location.length<2) throw new Error('નામ અને વિસ્તાર યોગ્ય રીતે ભરો.');
    const listingRef=doc(collection(db,'listings'));
    await setDoc(listingRef,payload);
    await setDoc(doc(db,'listingContacts',listingRef.id),{ownerName:payload.ownerName,ownerPhone:String(fd.get('ownerPhone')||'').trim(),ownerUid:auth.currentUser.uid,listingId:listingRef.id,createdAt:serverTimestamp()});
    form.reset(); setStatus('લિસ્ટિંગ સફળતાપૂર્વક મોકલાઈ. એડમિન મંજૂરી મળે પછી જ વેબસાઇટ અને APKમાં જાહેર થશે.');
  } catch(e) {
    console.error('Maru Ghar listing submission failed:',e);
    setStatus('લિસ્ટિંગ મોકલી શકાઈ નથી. ઇન્ટરનેટ તપાસી ફરી પ્રયાસ કરો.',true);
  } finally {submitBtn.disabled=false;submitBtn.textContent='પ્રોપર્ટી મંજૂરી માટે મોકલો';}
});

function mgShowUploadPreview(input,previewId,kind){
  const box=document.getElementById(previewId); if(!box)return;
  (box._mgUrls||[]).forEach(u=>URL.revokeObjectURL(u)); box._mgUrls=[]; box.replaceChildren();
  const files=[...(input?.files||[])];
  files.forEach(file=>{
    const url=URL.createObjectURL(file); box._mgUrls.push(url);
    const figure=document.createElement('figure');
    const media=document.createElement(kind==='video'?'video':'img');
    if(kind==='video'){media.src=url;media.controls=true;media.preload='metadata';media.playsInline=true;}
    else {media.src=url;media.alt=file.name;}
    const caption=document.createElement('figcaption'); caption.textContent=file.name;
    figure.append(media,caption); box.appendChild(figure);
  });
}
const panoramaInput=document.getElementById('propertyPanorama');
if(panoramaInput){panoramaInput.addEventListener('change',()=>{const f=panoramaInput.files?.[0],st=document.getElementById('panoramaSelectionStatus');if(f&&(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024)){if(st)st.textContent='ભૂલ: 360° ફોટો JPG/PNG/WEBP અને 8 MB સુધી હોવો જોઈએ.';panoramaInput.value='';}else if(st)st.textContent=f?'360° ફોટો પસંદ થયો. સંપૂર્ણ 360° અનુભવ માટે 2:1 equirectangular ફોટો વાપરો.':'વૈકલ્પિક 360° ફોટો પસંદ કરો.';mgShowUploadPreview(panoramaInput,'panoramaPreview','image');});}
const videoInput=document.getElementById('propertyVideos');
if(videoInput){videoInput.addEventListener('change',()=>{const st=document.getElementById('videoSelectionStatus');const fs=[...(videoInput.files||[])];const bad=fs.find(f=>!VIDEO_TYPES.includes(f.type)||f.size>VIDEO_MAX);if(st)st.textContent=bad?'ભૂલ: વિડિયો MP4/WEBM/MOV અને 25 MB સુધી જ હોવો જોઈએ.':(fs.length?`${fs.length} વિડિયો પસંદ કર્યા.`:'વૈકલ્પિક: MP4/WEBM/MOV, દરેક વિડિયો 25 MB સુધી.');if(bad)videoInput.value='';mgShowUploadPreview(videoInput,'propertyVideoPreview','video');});}
const photoInput=document.getElementById('propertyPhotos');
if(photoInput){photoInput.addEventListener('change',()=>{const status=document.getElementById('photoSelectionStatus');const files=[...(photoInput.files||[])];const bad=files.find(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024);if(bad){if(status)status.textContent='ભૂલ: JPG/PNG/WEBP ફોટો અને દરેક 8 MB સુધી હોવો જોઈએ.';photoInput.value='';}else if(status)status.textContent=files.length?`${files.length} ફોટા પસંદ કર્યા. દરેક ફોટો 8 MB સુધી; ફોટાની સંખ્યા પર કોઈ નક્કી મર્યાદા નથી.`:'એક સાથે અનેક ફોટા પસંદ કરી શકો છો. ફોટાની સંખ્યા પર કોઈ નક્કી મર્યાદા નથી.';mgShowUploadPreview(photoInput,'propertyPhotoPreview','image');});}

init();

const moreButton=document.getElementById('loadMoreListings'); if(moreButton) moreButton.addEventListener('click',()=>loadApproved(false));

// Keep relative upload labels current while preserving the original Firestore upload timestamp.
if(!window.__mgListingTimeRefresh){window.__mgListingTimeRefresh=true;setInterval(refreshListingTimes,60000);}
