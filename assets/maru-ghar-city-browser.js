/* One-button hierarchy: City -> Area -> Property type -> matching approved listings. */
(()=>{
 const $=id=>document.getElementById(id);
 const lang=()=>{try{return localStorage.getItem('mg_language')||'gu'}catch(_){return 'gu'}};
 const dict={
 gu:{city:'શહેર',chooseCity:'શહેર પસંદ કરો',area:'વિસ્તાર પસંદ કરો',type:'મિલકતનો પ્રકાર પસંદ કરો',allCities:'શહેર',allAreas:'બધા વિસ્તાર',allProps:'બધી પ્રોપર્ટી',rent:'ભાડે',sale:'વેચાણ',allPurposes:'ભાડે અને વેચાણ',house:'મકાન',flat:'ફ્લેટ',shop:'દુકાન',res:'રહેણાંક પ્લોટ',com:'કોમર્શિયલ પ્લોટ',office:'ઓફિસ',warehouse:'ગોડાઉન',pg:'PG',back:'પાછળ',close:'બંધ કરો',emptyArea:'આ વિસ્તારમાં હજી કોઈ મંજૂર મિલકત ઉમેરાઈ નથી.',emptyType:'આ પ્રકારની મિલકત હજી ઉમેરાઈ નથી.',loading:'મિલકતો લોડ થઈ રહી છે…'},
 hi:{city:'शहर',chooseCity:'शहर चुनें',area:'इलाका चुनें',type:'प्रॉपर्टी का प्रकार चुनें',allCities:'शहर',allAreas:'सभी इलाके',allProps:'सभी प्रॉपर्टी',rent:'किराया',sale:'बिक्री',allPurposes:'किराया और बिक्री',house:'मकान',flat:'फ्लैट',shop:'दुकान',res:'आवासीय प्लॉट',com:'कमर्शियल प्लॉट',office:'ऑफिस',warehouse:'गोदाम',pg:'PG',back:'वापस',close:'बंद करें',emptyArea:'इस इलाके में अभी कोई मंजूर प्रॉपर्टी नहीं जोड़ी गई है।',emptyType:'इस प्रकार की प्रॉपर्टी अभी नहीं जोड़ी गई है।',loading:'प्रॉपर्टी लोड हो रही है…'},
 en:{city:'City',chooseCity:'Choose City',area:'Choose Area',type:'Choose Property Type',allCities:'City',allAreas:'All Areas',allProps:'All Properties',rent:'Rent',sale:'Sale',allPurposes:'Rent and Sale',house:'House',flat:'Flat',shop:'Shop',res:'Residential Plot',com:'Commercial Plot',office:'Office',warehouse:'Warehouse',pg:'PG',back:'Back',close:'Close',emptyArea:'No approved properties have been added in this area yet.',emptyType:'No properties of this type have been added yet.',loading:'Loading properties…'}
 };
 const t=k=>(dict[lang()]||dict.gu)[k]||dict.gu[k]||k;
 function init(){
  const city=$('cityFilter'),area=$('areaFilter'),purpose=$('purpose'),type=$('type'),row=city?.parentElement;
  if(!city||!area||!purpose||!type||!row||$('mgCityBrowser'))return;
  city.hidden=true;area.hidden=true;
  const trigger=document.createElement('button');trigger.type='button';trigger.id='mgCityBrowserOpen';trigger.className='mg-city-browser-open';trigger.textContent=t('city');row.insertBefore(trigger,city);
  const modal=document.createElement('div');modal.id='mgCityBrowser';modal.className='mg-city-browser';modal.hidden=true;
  modal.innerHTML='<div class="mg-city-browser-backdrop" data-close="1"></div><section class="mg-city-browser-dialog" role="dialog" aria-modal="true" aria-labelledby="mgCityBrowserTitle"><header class="mg-city-browser-head"><div><small>MARU GHAR</small><h2 id="mgCityBrowserTitle"></h2></div><button type="button" class="mg-city-browser-close" data-close="1" aria-label="Close">×</button></header><div class="mg-city-browser-progress"><span data-step="1"></span><span data-step="2"></span><span data-step="3"></span></div><div class="mg-city-browser-content" id="mgCityBrowserContent"></div><footer class="mg-city-browser-foot"><button type="button" id="mgCityBrowserBack"></button><button type="button" id="mgCityBrowserCloseFoot"></button></footer></section>';
  document.body.appendChild(modal);
  const content=$('mgCityBrowserContent'),title=$('mgCityBrowserTitle'),back=$('mgCityBrowserBack');
  // Show the active city on the button so the visitor always sees the current filter.
  const cityLabel=()=>city.value&&city.value!=='all'?city.value+' ▾':t('city');
  let step=1,chosenCity=city.value||'all',chosenArea='all',chosenPurpose='all',busy=false;
  let cityLoadPromise=Promise.resolve();
  const types=[['all','allProps'],['ઘર','house'],['ફ્લેટ','flat'],['દુકાન','shop'],['રેસિડેન્શિયલ પ્લોટ','res'],['કોમર્શિયલ પ્લોટ','com'],['ઓફિસ','office'],['વેરહાઉસ','warehouse'],['પી.જી. (PG)','pg']];
  function updateTriggerLabel(){const selected=city.options[city.selectedIndex];const cityLabel=selected&&selected.value&&selected.value!=='all'?selected.textContent:t('city');const areaLabel=chosenArea==='all'?t('allAreas'):(area.options[area.selectedIndex]?.textContent||chosenArea);trigger.textContent=chosenArea==='all'&&(!selected||selected.value==='all')?cityLabel:cityLabel+' • '+areaLabel;}
  function close(){modal.hidden=true;document.body.style.overflow='';updateTriggerLabel();}
  function button(label,selected,fn,extra=''){const b=document.createElement('button');b.type='button';b.className='mg-city-choice'+(extra?' '+extra:'');b.textContent=label;b.classList.toggle('selected',!!selected);b.addEventListener('click',fn);return b;}
  function setProgress(){modal.querySelectorAll('[data-step]').forEach(x=>x.classList.toggle('active',Number(x.dataset.step)<=step));back.hidden=step===1;back.textContent='‹ '+t('back');$('mgCityBrowserTitle').textContent=step===1?t('chooseCity'):t('area');}
  function listLiveAreas(){
   const opts=[...area.options].filter(o=>o.value!=='all');
   const seen=new Set(opts.map(o=>o.value.toLowerCase()));
   document.querySelectorAll('#properties .property').forEach(card=>{
    if(chosenCity!=='all'&&card.dataset.city!==chosenCity)return;
    const raw=String(card.dataset.location||'').trim();if(!raw||seen.has(raw.toLowerCase()))return;
    seen.add(raw.toLowerCase());
    const option=new Option(raw,raw);option.dataset.match=raw;opts.push(option);
    // Keep dynamically discovered, real listing areas selectable by the filter itself.
    area.add(option.cloneNode(true));
   });
   if(opts.length)area.disabled=false;
   return opts;
  }
  function showCities(){
   const wrap=document.createElement('div');wrap.className='mg-city-browser-grid';
   [...city.options].filter(o=>{const norm=v=>String(v||'').trim().toLowerCase();const blocked=['all','આખું ગુજરાત','સમગ્ર ગુજરાત','ગુજરાત','all gujarat','across gujarat','whole gujarat','पूरा गुजरात','सम्पूर्ण गुजरात'];return !!o.value&&!blocked.some(x=>norm(o.value)===x||norm(o.textContent)===x||norm(o.textContent).startsWith(x+' '));}).forEach(o=>wrap.append(button(o.textContent,o.value===chosenCity,()=>{
    if(busy)return;
    chosenCity=o.value;city.value=chosenCity;chosenArea='all';step=2;busy=false;
    let request;
    try{
     // Start the city change first so its area options are populated synchronously.
     if(typeof window.mgSelectCity==='function') request=window.mgSelectCity(chosenCity);
     else {city.dispatchEvent(new Event('change',{bubbles:true}));request=Promise.resolve();}
    }catch(err){console.error('City listing load failed:',err);return;}
    // Move to the area step immediately; the listing query continues in the background.
    show();
    cityLoadPromise=Promise.resolve(request);
    cityLoadPromise.then(()=>{
     if(!modal.hidden&&step===2&&chosenCity===o.value)show();
    }).catch(err=>console.error('City listing load failed:',err));
   })));
   content.replaceChildren(wrap);
  }
  function showAreas(){
   const wrap=document.createElement('div');wrap.className='mg-city-browser-grid';
   wrap.append(button(t('allAreas'),chosenArea==='all',()=>{chosenArea='all';apply(type.value||'all')}));
   const opts=listLiveAreas();
   opts.forEach(o=>wrap.append(button(o.textContent,chosenArea===o.value,()=>{chosenArea=o.value;apply(type.value||'all')})));
   if(!opts.length){const note=document.createElement('p');note.className='mg-city-browser-note';note.textContent=t('emptyArea');content.append(note);}
   content.append(wrap);
  }
  function showTypes(){
   const purposes=document.createElement('div');purposes.className='mg-city-browser-group';
   [['all','allPurposes'],['rent','rent'],['sale','sale']].forEach(([v,k])=>purposes.append(button(t(k),chosenPurpose===v,()=>{chosenPurpose=v;show();})));
   const wrap=document.createElement('div');wrap.className='mg-city-browser-grid';
   types.forEach(([v,k])=>wrap.append(button(t(k),false,()=>apply(v),v==='પી.જી. (PG)'?'mg-city-pg':'')));
   content.append(purposes,wrap);
  }
  function show(){
   content.replaceChildren();setProgress();
   if(step===1)showCities();else showAreas();
  }
<<<<<<< HEAD
  function apply(typeValue){
   city.value=chosenCity;area.value=chosenArea;purpose.value=chosenPurpose;type.value=typeValue;
   const run=()=>{if(typeof window.filterProps==='function')window.filterProps();const cat=[...document.querySelectorAll('#listings .cat')].find(b=>b.dataset.cat===(typeValue==='all'?'all':typeValue));if(cat)cat.click();close();$('listings')?.scrollIntoView({behavior:'smooth',block:'start'});};
   if(city.value!==(window.__mgAppliedCity||city.value)){city.dispatchEvent(new Event('change',{bubbles:true}));}
   trigger.textContent=cityLabel();
   run();
  }
  trigger.addEventListener('click',()=>{chosenCity=city.value||'all';chosenArea='all';chosenPurpose='all';step=1;modal.hidden=false;document.body.style.overflow='hidden';show();
   // Pull the latest admin-managed city/area catalog every time the picker opens.
   if(typeof window.mgReloadCities==='function')Promise.resolve(window.mgReloadCities()).then(()=>{if(!modal.hidden&&step===1){chosenCity=city.value||chosenCity;show();}}).catch(()=>{});});
  city.addEventListener('change',()=>{trigger.textContent=cityLabel();});
=======
  async function apply(typeValue){
   try{
    if(city.value!==chosenCity){
     city.value=chosenCity;
     cityLoadPromise=typeof window.mgSelectCity==='function'?window.mgSelectCity(chosenCity):Promise.resolve(city.dispatchEvent(new Event('change',{bubbles:true})));
    }
    await cityLoadPromise;
    city.value=chosenCity;area.value=chosenArea;purpose.value=chosenPurpose;type.value=typeValue;
    if(typeof window.filterProps==='function')window.filterProps();
    updateTriggerLabel();
    close();
    // Keep the user at the search controls; results navigation happens only after pressing Search.
   }catch(err){console.error('City/area filter apply failed:',err);}
  }
  trigger.addEventListener('click',()=>{chosenCity=city.value||'all';chosenArea=area.value||'all';chosenPurpose=purpose.value||'all';step=1;modal.hidden=false;document.body.style.overflow='hidden';show();});
>>>>>>> origin/main
  back.addEventListener('click',()=>{if(step>1){step--;show();}});
  $('mgCityBrowserCloseFoot').addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close();});
  $('mgListingTitleButton')?.addEventListener('click',()=>$('listings')?.scrollIntoView({behavior:'smooth',block:'start'}));
<<<<<<< HEAD
  window.addEventListener('mg-language-changed',()=>{trigger.textContent=cityLabel();if(!modal.hidden)show();});
  trigger.textContent=cityLabel();
=======
  window.addEventListener('mg-language-changed',()=>{updateTriggerLabel();if(!modal.hidden)show();});
  updateTriggerLabel();
>>>>>>> origin/main
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();