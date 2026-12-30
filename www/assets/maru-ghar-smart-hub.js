/* MARU GHAR: Gujarati smart property assistant + buyer/investor tools.
   Uses only public listing-card data already rendered by the app; no external AI/API or private data. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=n=>'₹'+Math.round(Number(n)||0).toLocaleString('en-IN');
 const root=document.createElement('section');root.id='mgSmartHub';root.className='mg-smart-hub';
 const applyVisibility=()=>{root.hidden=localStorage.getItem('mg_smart_tools_visible')==='off'};
 window.addEventListener('mg-smart-tools-visibility',applyVisibility);
 root.innerHTML=`<div class="mg-smart-head"><div><span>MARU GHAR SMART TOOLS</span><h2>તમારું ઘર શોધો — બોલીને કે લખીને</h2><p>ગુજરાતીમાં તમારી જરૂરિયાત લખો અથવા માઇક દબાવીને બોલો. પરિણામ હાલ ઉપલબ્ધ જાહેર લિસ્ટિંગ પરથી જ આવશે.</p></div></div>
 <div class="mg-smart-search"><input id="mgSmartQuery" type="search" placeholder="ઉદાહરણ: 50 લાખ સુધી 2 BHK ઘર કુડાસણમાં" aria-label="ગુજરાતીમાં પ્રોપર્ટી શોધો"><button id="mgSmartVoice" type="button">🎙️ બોલીને શોધો</button><button id="mgSmartFind" type="button">શોધો</button></div><div class="mg-ai-actions"><button id="mgAiToggle" type="button">✨ AI મદદ</button></div><section id="mgAiPanel" class="mg-ai-panel" hidden><textarea id="mgAiQuestion" rows="2" maxlength="1200" placeholder="તમને કેવું ઘર જોઈએ છે? વિસ્તાર, બજેટ અથવા ભાવ વિશે પૂછો."></textarea><div class="mg-ai-shortcuts"><button type="button" data-mg-ai-kind="search">પ્રોપર્ટી શોધો</button><button type="button" data-mg-ai-kind="recommend">ભલામણ મેળવો</button><button type="button" data-mg-ai-kind="price">ભાવની માહિતી</button></div><button id="mgAiAsk" type="button">AIને પૂછો</button><p id="mgAiStatus" role="status" aria-live="polite"></p><div id="mgAiAnswer" aria-live="polite"></div></section><p id="mgSmartStatus" role="status" aria-live="polite"></p><div id="mgSmartResults" class="mg-smart-results"></div>
 <details class="mg-invest-tool"><summary>📊 ઘર ખરીદો કે ભાડે આપો? રોકાણ ગણતરી</summary><div class="mg-invest-grid">
 <label>પ્રોપર્ટીની કિંમત (₹)<input id="mgInvCost" type="number" min="0" value="5000000"></label><label>ડાઉન પેમેન્ટ (%)<input id="mgInvDown" type="number" min="0" max="100" value="20"></label><label>વાર્ષિક વ્યાજ (%)<input id="mgInvRate" type="number" min="0" max="40" step=".1" value="8.5"></label><label>લોન સમય (વર્ષ)<input id="mgInvYears" type="number" min="1" max="40" value="20"></label><label>માસિક સંભવિત ભાડું (₹)<input id="mgInvRent" type="number" min="0" value="18000"></label></div><div class="mg-invest-output" id="mgInvestOutput" aria-live="polite"></div><small>આ માત્ર અંદાજ છે. કર, જાળવણી, ખાલી રહેવાનો સમય, સ્ટેમ્પ ડ્યૂટી અને બેંકની શરતો સામેલ નથી; બેંકની મંજૂરી કે રોકાણની ખાતરી નથી.</small></details>
 <p class="mg-smart-note">🔒 માલિકનો ફોન નંબર જાહેર કાર્ડમાં દેખાડાતો નથી. સંપર્ક માટે લોગિન જરૂરી છે. “વેરિફાઇડ” નિશાની માત્ર એડમિન દ્વારા ચકાસેલી લિસ્ટિંગ સ્થિતિ દર્શાવે છે; તે કાનૂની ટાઇટલ સર્ટિફિકેટ નથી.</p>`;
 const style=document.createElement('style');style.textContent=`
 .mg-smart-hub{margin:20px 0 24px;padding:clamp(16px,2.5vw,24px);border:1px solid #c9aa5e;border-radius:20px;background:linear-gradient(145deg,#0c302b,#102d32);color:#f7f4e9;box-shadow:0 12px 28px #0002}
 .mg-smart-head span{font-size:10px;letter-spacing:2px;color:#e9c76f;font-weight:900}.mg-smart-head h2{margin:6px 0;color:#ffedba;font-size:clamp(21px,3vw,29px)}.mg-smart-head p,.mg-smart-note{color:#c4d4ca;font-size:13px;line-height:1.65}
 .mg-smart-search{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;margin-top:14px}.mg-smart-search input,.mg-invest-grid input{min-width:0;padding:12px;border:1px solid #8da99a;border-radius:10px;background:#f8f7ef;color:#17352c;font:inherit}
 .mg-smart-search button{border:1px solid #f1d58b;border-radius:10px;padding:10px 14px;background:linear-gradient(145deg,#fff0b8,#d1a64d);color:#18372d;font-weight:900;cursor:pointer}
 .mg-ai-actions{margin-top:10px}.mg-ai-actions button,.mg-ai-panel button{border:1px solid #f1d58b;border-radius:10px;padding:10px 16px;background:linear-gradient(145deg,#fff0b8,#d1a64d);color:#18372d;font-weight:900;cursor:pointer}
 .mg-ai-panel{margin-top:10px;padding:12px;border:1px solid #c9aa5e;border-radius:13px;background:#f8f6ec;color:#17352c}
 .mg-ai-panel textarea{display:block;width:100%;min-height:68px;resize:vertical;padding:11px;border:1px solid #9eb3a5;border-radius:9px;background:#fff;color:#17352c;font:inherit}
 .mg-ai-shortcuts{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}.mg-ai-shortcuts button{padding:7px 10px;font-size:12px}.mg-ai-panel>button{margin-top:8px}.mg-ai-panel #mgAiStatus{font-size:12px;color:#6b5a2c;min-height:18px}.mg-ai-panel #mgAiAnswer{white-space:pre-wrap;line-height:1.65;color:#203a31;font-size:14px}
 .mg-ai-panel[hidden]{display:none!important}
 #mgSmartStatus{min-height:18px;color:#ffe7a1;font-size:13px}.mg-smart-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px}.mg-smart-result{display:block;padding:12px;border:1px solid #718f7f;border-radius:12px;background:#f7f5e9;color:#19372e;text-align:left}.mg-smart-result strong{display:block}.mg-smart-result small{display:block;margin-top:5px;color:#56675d}
 .mg-invest-tool{margin-top:17px;padding:14px;border:1px solid #8b9f8c;border-radius:13px;background:#f5f4e9;color:#17352c}.mg-invest-tool summary{font-weight:900;cursor:pointer}.mg-invest-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin:14px 0}.mg-invest-grid label{font-size:12px;font-weight:800}.mg-invest-grid input{display:block;width:100%;margin-top:5px}.mg-invest-output{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:10px 0}.mg-invest-output div{padding:10px;border-radius:10px;background:#e6eddf}.mg-invest-output b{display:block;color:#17513b;font-size:18px}.mg-invest-tool>small{display:block;color:#5b675f;line-height:1.6}
 @media(max-width:620px){.mg-smart-search{grid-template-columns:1fr 1fr}.mg-smart-search input{grid-column:1/-1}.mg-smart-search button{width:100%}}
 `;
 document.head.append(style);
 const listings=$('listings');if(listings)listings.insertBefore(root,listings.querySelector('.cats')||listings.firstChild);
 const cards=()=>[...document.querySelectorAll('#properties .property')];
 function search(){
  const q=($('mgSmartQuery').value||'').trim().toLowerCase();const nums=q.match(/(?:₹\s*)?([\d,.]+)\s*(કરોડ|કરોડ|લાખ|લાખ|લેક|crore|cr|lakh|lac)?/i);
  let budget=0;if(nums){let v=Number(nums[1].replace(/,/g,''));const unit=(nums[2]||'').toLowerCase();budget=v*(/કરોડ|crore|cr/.test(unit)?1e7:/લાખ|lakh|lac|લેક/.test(unit)?1e5:1);}
  const areaMatch=q.match(/(કુડાસણ|રાંદેસણ|રાયસણ|સરગાસણ|વાવોલ|પેથાપુર|કોબા|અડાલજ|ઇન્ફોસિટી|સેક્ટર\s*\d+)/i);
  const bhk=q.match(/([1-4]\s*(?:bhk|બીએચકે)|[1-4]\s*બીએચકે)/i);
  const tokens=q.split(/\s+/).filter(x=>x.length>2&&!/સુધી|માટે|માં|ઘર|ફ્લેટ|બતાવો|શોધો|જોઈએ|લાખ|કરોડ|bhk|બીએચકે/.test(x));
  const found=cards().map(c=>{const text=(c.innerText||'').toLowerCase(),price=Number(c.dataset.pricenum)||0;let score=0;
   if(budget&&price&&price<=budget)score+=4;else if(budget&&price>budget)score-=3;
   if(areaMatch&&text.includes(areaMatch[1].toLowerCase()))score+=5;
   if(bhk&&text.replace(/\s+/g,'').includes(bhk[1].toLowerCase().replace(/\s/g,'')))score+=3;
   tokens.forEach(t=>{if(text.includes(t))score+=1});
   return {c,score,price};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,6);
  const out=$('mgSmartResults');out.replaceChildren();if(!found.length){$('mgSmartStatus').textContent='હાલના જાહેર લિસ્ટિંગમાં મેળ ખાતી પ્રોપર્ટી મળી નથી. સામાન્ય ફિલ્ટરથી પણ શોધી શકો છો.';return;}
  $('mgSmartStatus').textContent=found.length+' મેળ ખાતી પ્રોપર્ટી મળી.';
  found.forEach(({c,score})=>{const b=document.createElement('button');b.type='button';b.className='mg-smart-result';const title=c.querySelector('h3')?.textContent||'પ્રોપર્ટી';const loc=c.querySelector('.loc')?.textContent||'';const price=c.querySelector('.price')?.textContent||'ભાવ માટે સંપર્ક';b.innerHTML='<strong>'+esc(title)+'</strong><small>'+esc(loc)+' · '+esc(price)+'</small>';b.addEventListener('click',()=>{c.scrollIntoView({behavior:'smooth',block:'center'});c.style.outline='3px solid #e7bd63';setTimeout(()=>c.style.outline='',1800)});out.append(b)});
 }
 $('mgSmartFind').addEventListener('click',search);$('mgSmartQuery').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
 const aiPanel=$('mgAiPanel'),aiQuestion=$('mgAiQuestion'),aiAsk=$('mgAiAsk'),aiStatus=$('mgAiStatus'),aiAnswer=$('mgAiAnswer');
 const aiWords={
  gu:{toggle:'✨ AI મદદ',ask:'AIને પૂછો',busy:'AI જવાબ તૈયાર કરી રહ્યું છે…',empty:'તમારો પ્રશ્ન લખો.',unavailable:'AI સેવા હજી સક્રિય નથી.',failed:'AI જવાબ મેળવી શકાયો નથી. થોડી વાર પછી ફરી પ્રયાસ કરો.',placeholder:'તમને કેવું ઘર જોઈએ છે? વિસ્તાર, બજેટ અથવા ભાવ વિશે પૂછો.',shortcuts:{search:'પ્રોપર્ટી શોધો',recommend:'ભલામણ મેળવો',price:'ભાવની માહિતી'},prompts:{search:'ગાંધીનગરમાં મારા બજેટ અને જરૂરિયાત પ્રમાણે પ્રોપર્ટી શોધી આપો.',recommend:'ગાંધીનગરની ઉપલબ્ધ પ્રોપર્ટીમાંથી મારી જરૂરિયાત પ્રમાણે શ્રેષ્ઠ વિકલ્પોની ભલામણ કરો.',price:'ગાંધીનગરમાં સમાન પ્રોપર્ટીના ઉપલબ્ધ ભાવની સરખામણી કરીને ભાવની માહિતી આપો.'}},
  hi:{toggle:'✨ AI सहायता',ask:'AI से पूछें',busy:'AI जवाब तैयार कर रहा है…',empty:'अपना प्रश्न लिखें।',unavailable:'AI सेवा अभी सक्रिय नहीं है.',failed:'AI जवाब नहीं मिल सका। थोड़ी देर बाद फिर प्रयास करें.',placeholder:'आपको कैसा घर चाहिए? क्षेत्र, बजट या कीमत के बारे में पूछें।',shortcuts:{search:'प्रॉपर्टी खोजें',recommend:'सिफारिश पाएं',price:'कीमत की जानकारी'},prompts:{search:'गांधीनगर में मेरे बजट और जरूरत के अनुसार प्रॉपर्टी खोजें।',recommend:'गांधीनगर की उपलब्ध प्रॉपर्टी में से मेरी जरूरत के अनुसार अच्छे विकल्प सुझाएं।',price:'गांधीनगर में समान प्रॉपर्टी की उपलब्ध कीमतों की तुलना करके जानकारी दें।'}},
  en:{toggle:'✨ AI Help',ask:'Ask AI',busy:'AI is preparing an answer…',empty:'Enter your question.',unavailable:'AI service is not active yet.',failed:'Could not get an AI answer. Please try again shortly.',placeholder:'What kind of home do you need? Ask about an area, budget or price.',shortcuts:{search:'Find properties',recommend:'Get recommendations',price:'Price insights'},prompts:{search:'Find Gandhinagar properties that match my budget and requirements.',recommend:'Recommend the best matching available properties in Gandhinagar for my needs.',price:'Compare available asking prices for similar Gandhinagar properties and explain the price range.'}}
 };
 const aiLang=()=>{try{return localStorage.getItem('mg_language')||'gu'}catch(_){return 'gu'}};
 function applyAiLanguage(){const w=aiWords[aiLang()]||aiWords.gu;$('mgAiToggle').textContent=w.toggle;aiAsk.textContent=w.ask;aiQuestion.placeholder=w.placeholder;root.querySelectorAll('[data-mg-ai-kind]').forEach(button=>{const kind=button.dataset.mgAiKind;button.textContent=w.shortcuts[kind];button.dataset.mgAiPrompt=w.prompts[kind];});}
 $('mgAiToggle').addEventListener('click',()=>{aiPanel.hidden=!aiPanel.hidden;if(!aiPanel.hidden)aiQuestion.focus()});
 async function askAi(){
  const w=aiWords[aiLang()]||aiWords.gu,question=aiQuestion.value.trim();
  if(question.length<3){aiStatus.textContent=w.empty;return;}
  if(typeof window.mgAskAi!=='function'){aiStatus.textContent=w.unavailable;return;}
  aiAsk.disabled=true;aiStatus.textContent=w.busy;aiAnswer.textContent='';
  try{const answer=await window.mgAskAi(question);aiAnswer.textContent=answer||w.failed;aiStatus.textContent='';}
  catch(error){console.error('Maru Ghar AI assistant failed:',error);aiStatus.textContent=String(error?.message||w.failed).slice(0,220);}
  finally{aiAsk.disabled=false;}
 }
 root.querySelectorAll('[data-mg-ai-prompt]').forEach(button=>button.addEventListener('click',()=>{aiQuestion.value=button.dataset.mgAiPrompt||'';askAi();}));
 aiAsk.addEventListener('click',askAi);
 aiQuestion.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();askAi();}});
 window.addEventListener('mg-language-changed',applyAiLanguage);applyAiLanguage();
 $('mgSmartVoice').addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('mgSmartStatus').textContent='આ બ્રાઉઝરમાં વોઇસ શોધ ઉપલબ્ધ નથી. ઉપર લખીને શોધો.';return;}const rec=new SR();rec.lang='gu-IN';rec.interimResults=false;rec.maxAlternatives=1;rec.onresult=e=>{$('mgSmartQuery').value=e.results?.[0]?.[0]?.transcript||'';search()};rec.onerror=()=>{$('mgSmartStatus').textContent='માઇક્રોફોન પરવાનગી અથવા નેટવર્ક તપાસો; લખીને પણ શોધી શકો છો.'};rec.start();});
 function calc(){const cost=Math.max(0,Number($('mgInvCost').value)||0),down=Math.min(100,Math.max(0,Number($('mgInvDown').value)||0)),rate=Math.max(0,Number($('mgInvRate').value)||0),years=Math.min(40,Math.max(1,Number($('mgInvYears').value)||20)),rent=Math.max(0,Number($('mgInvRent').value)||0);const principal=cost*(1-down/100),r=rate/1200,n=years*12;const emi=r?principal*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):principal/n;const yieldPct=cost?rent*12/cost*100:0;const net=rent-emi; $('mgInvestOutput').innerHTML='<div><small>અંદાજિત EMI / મહિનો</small><b>'+money(emi)+'</b></div><div><small>લોન રકમ</small><b>'+money(principal)+'</b></div><div><small>ગ્રોસ રેન્ટલ યીલ્ડ</small><b>'+yieldPct.toFixed(2)+'%</b></div><div><small>ભાડું − EMI</small><b>'+money(net)+'</b></div>';}
 ['mgInvCost','mgInvDown','mgInvRate','mgInvYears','mgInvRent'].forEach(id=>$(id).addEventListener('input',calc));calc();applyVisibility();
})();