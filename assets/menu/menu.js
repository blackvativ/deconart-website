const $=id=>document.getElementById(id), money=n=>n.toLocaleString('en-US')+' ₾';
const asset=k=>'assets/menu/'+k+'.jpg';
const cardAsset=k=>'assets/menu/card-'+k+'.webp';
const names=['საშხაპე','აბაზანა','საძინებელი','ფართობი','კარები'], finishes=['Warm Stone','Linen','Sand Veil','Silver Mist','Chalk Linen','Forest Sage'];
const palettes=[['თბილი','Palazzo 90','Palazzo 115','Siena 45','Siena 70'],['ნეიტრალური','Granit 55','Palazzo 15','Granit 30','Granit 5'],['მწვანე','Agave 55','Agave 80','Agave 105','Agave 5']];
const rooms=[[[3,14],[5,21],[6,24],[8,27]],[[10,30],[14,36],[18,42],[22,48]]];
const prep=['მზადაა გასაფორმებლად','სატენი და კუთხის პროფილების მონტაჟი','ძირითადი ლესვა · მასალით','გასწორება · სატენი, მასალა და კუთხის პროფილების მონტაჟი'],rates=[0,25,30,40];
const terms='მიკროცემენტის ფასში შედის მასალა, სამუშაო, გრუნტი, საბაზო და ფინალური ფენები და დამცავი საფარი. გათვლილია სწორ, მყარ და მშრალ საფუძველზე, 2.7 მ-მდე სიმაღლის ოთახში. ღიობები და დაფარული ადგილები გათვალისწინებულია. დემონტაჟს არ ვასრულებთ. ბზარების შეკეთება და ლიმიტს მიღმა ფართობი ცალკე შეთანხმდება.';
const finishImage=file=>'assets/finishes/'+file+'.jpg';
const img=f=>'<img alt="'+f+'" src="assets/finishes/'+f.toLowerCase().replaceAll(' ','-')+'.jpg">';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><span class="num">'+b+'</span></div>';
const bands=room=>rooms[room].map(([floor,wall],i)=>({
 floor,wall,area:i?rooms[room][i-1][0]+'–'+floor+' მ²':floor+' მ²-მდე',
 price:Math.max(2500,Math.ceil((room?wall*100:wall*140+floor*160)/50)*50)
}));
const sageTitles=['ღია ტონი','მიკროცემენტი','ხორკლიანი'];
const sageImages=['sage-light','forest-sage','sage-rough'];
let sage=1;
$('sageCustom').onchange=render;
let room=3,size=1,finish=0,tone='Palazzo 115',saved=[],current;
function choices(id,items,active,select){
 const el=$(id);el.innerHTML=items.map((v,i)=>'<button aria-pressed="'+(active===i)+'">'+v+'</button>').join('');
 Array.from(el.children).forEach((button,i)=>button.onclick=()=>{select(i);render();$(id).children[i].focus({preventScroll:true})})
}
$('terms').textContent=terms;
const prepNames=[...prep,'ლესვა, სატენი და კუთხის პროფილების მონტაჟი'];
const prepRates=[...rates,rates[1]+rates[2]];
for(const id of ['prep','ceilingPrep']){
 const shortNames=['მომზადებულია','სატენი და კუთხეები','ძირითადი ლესვა','სრული გასწორება','ლესვა და სატენი'];
 $(id).innerHTML=shortNames.map((n,i)=>'<option value="'+i+'">'+n+(i?' · '+prepRates[i]+' ₾/მ²':'')+'</option>').join('');
}
function preparationLines(label,selection,area){
 return (selection===4?[2,1]:selection?[selection]:[]).map(i=>[label+' · '+prepNames[i]+' · '+area+' მ²',Math.round(area*prepRates[i])]);
}
const colors={"Granit 5":"#3e3d3d","Granit 30":"#8e8a8a","Granit 55":"#d1cdcb","Siena 45":"#c1ac9e","Siena 70":"#9d795a","Palazzo 15":"#bbb7b1","Palazzo 90":"#f6ecdf","Palazzo 115":"#d8cdc1","Agave 5":"#72716d","Agave 55":"#e8eae3","Agave 80":"#c2dbc1","Agave 105":"#a2dbab"};
const {icon}=window.DeconIcons;
for(const [selector,key] of [['label[for=prep]','plaster'],['label[for=ceilingPrep]','plaster'],['#tileRow span','floor']]){
 const label=document.querySelector(selector);
 label.classList.add('prepHeading');
 label.insertAdjacentHTML('afterbegin',icon(key));
}
const planIcons=[['vertical','plaster','shield','rough','layers'],['floor','level','level','layers'],['ceiling','plaster']];
const keys=['shower','bath','bed','area','door'],photos=['shower-v3','bath-stone8','bed-v3','floor-v3','doors-smoked'];
const doorNames=['ფარული კარი · თითო მხარე','რკინის კარი · ერთი მხარე','რკინის კარი · ორივე მხარე'],doorRates=[320,950,1450];
const tubPrice=6400;
const bathLooks=[
 {name:'ქვიშა',scene:'bath-sand8',finish:2,tone:'Palazzo 90'},
 {name:'ქვა',scene:'bath-stone8',finish:0,tone:'Palazzo 115'},
 {name:'სეიჯი',scene:'bath-sage8',finish:5,tone:'Agave 55'}
];
$('askShelves').onchange=render;
let accentView=0,previewCeramic=false;
const accentNames=['ხის ლარტყები','ხის ეფექტის კერამიკა'];
$('askAccent').onchange=render;
const tubNote='ფასში შედის მხოლოდ აბაზანის დამზადება, მონტაჟი, ჰიდროიზოლაცია და მიკროცემენტით მოპირკეთება. ოთახის კედლები და იატაკი ცალკე ითვლება.';
$('tubTerms').textContent=tubNote;
$('addTub').onchange=render;
let mode=0,counts=[0,0,0],pending=false;
const mobileFigure=document.querySelector('figure').cloneNode(true);
mobileFigure.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
$('mobileImage').append(mobileFigure);
$('colors').innerHTML=palettes.map(([n],i)=>'<div>'+n+'<div class="tone" id="tone'+i+'"></div></div>').join('');
$('designTitle').innerHTML=icon('palette')+'ფაქტურა და ფერი';
$('doorRows').innerHTML=doorNames.map((name,i)=>'<div class="row"><div>'+icon(i?'door':'hidden')+' '+name+'<small>'+money(doorRates[i])+(i?' / კარი':' / მხარე')+'</small></div><div class="counter"><button aria-label="'+name+' შემცირება">−</button><b>0</b><button aria-label="'+name+' დამატება">+</button></div></div>').join('');
document.querySelectorAll('.counter').forEach((c,i)=>c.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{counts[i]+=j?1:-1;render()}));
const order=[3,0,1,2,4], surfaces=['კედელი','იატაკი','ჭერი'];
const tile=['მიკროცემენტი ფილაზე','არსებული ფილა რჩება · შემოწმების შემდეგ',165];
const plans=[
 [['მიკროცემენტი','მომზადებულ კედელზე',100],['გასწორებით','სატენი, მასალა და კუთხის პროფილების მონტაჟი',140],['სველი ზონა','ჰიდროიზოლაცია ცალკეა',140],['ბეტონის ეფექტი','დეკორატიული ფინიში',70],tile,['დეკორი ფოტოს მიხედვით','',null]],
 [['მიკროცემენტი','მომზადებულ იატაკზე',160],['თვითსწორებით','160 ₾ + 60 ₾ · მასალით',220],['მხოლოდ თვითსწორება','მასალით, მიკროცემენტის გარეშე',60],tile],
 [['მიკროცემენტი','მომზადებული ჭერი · სიმაღლე დასაზუსტებელია',140],['გასწორებით','სატენი, მასალა და კუთხის პროფილების მონტაჟი',180]]
];
const waterRate=60,waterDefault=i=>rooms[0][i][0]+4;
const waterLine=n=>['ნაწილობრივი ჰიდროიზოლაცია · აკრილ-ცემენტოვანი სისტემა · '+n+' მ² × '+waterRate+' ₾',Math.round(n*waterRate)];
let waterBand=-1;
$('waterArea').oninput=render;
for(const [id,delta] of [['waterLess',-1],['waterMore',1]]){
 $(id).onclick=()=>{
  const el=$('waterArea');
  el.value=Math.min(+el.max,Math.max(.1,Math.round(((el.valueAsNumber||waterDefault(size))+delta)*10)/10));
  render();
 };
}
const extras=[['სატენი და კუთხის პროფილების მონტაჟი',25],['ჰიდროიზოლაცია მასალით',waterRate],['ძირითადი ლესვა მასალით',30],['შპალერის მოხსნა · საწყისი ფასი',10]];
const groups=[[[0,1,2],[3,4],[5]],[[0,1,2,3]],[[0,1]]];
let group=0;
const custom=[['ბზარების შეკეთება','კიბე და რთული დეტალები'],['იატაკის მოჭიმვა (სტიაჟკა)','კიბე და რთული დეტალები'],['ხარაჩო და სიმაღლეზე მუშაობა']];
let surface=0,plan=0,photoURL='',shown=24,quotes=[];
const areaValues=[30,20,20];
const colorList=JSON.parse(document.getElementById('colorData').textContent);
const swatches=Object.fromEntries(colorList.map(c=>[c.name,c.css]));
$('toneCount').textContent=colorList.length.toLocaleString('en-US');
function catalog(){
 const list=colorList.filter(c=>c.name.toLowerCase().includes($('search').value.trim().toLowerCase()));
 $('catalog').replaceChildren();
 for(const c of list.slice(0,shown)){
  const b=document.createElement('button'),dot=document.createElement('i');
  dot.style.background=c.css;b.append(dot,c.name);b.setAttribute('aria-pressed',tone===c.name);
  b.onclick=()=>{tone=c.name;$('allTones').open=false;render();$('allTones').querySelector('summary').focus({preventScroll:true})};
  $('catalog').append(b);
 }
 if(!list.length)$('catalog').textContent='ფერი ვერ მოიძებნა';
 $('more').hidden=shown>=list.length;
}
$('allTones').ontoggle=()=>{if($('allTones').open)catalog()};
$('search').oninput=()=>{shown=24;catalog()};
$('more').onclick=()=>{shown+=24;catalog()};
$('webLink').insertAdjacentHTML('afterbegin',icon('globe'));
document.querySelectorAll('a[href^="tel:"]').forEach(a=>a.insertAdjacentHTML('afterbegin',icon('phone')));
$('featureRows').innerHTML=['ტელევიზორის კედელი','საწოლის თავთან კედელი'].map((n,i)=>'<div class="feature"><input type="checkbox" id="feature'+i+'"><label for="feature'+i+'">'+icon(i?'bed':'tv')+' '+n+'</label><input id="sqm'+i+'" type="number" inputmode="decimal" aria-label="'+n+' მ²" min="0.1" step="0.1" value="'+(i?12:16)+'"> მ²</div>').join('');
$('options').innerHTML=extras.map(([n,v],i)=>'<label><input id="extra'+i+'" type="checkbox">'+n+'<b>+'+v+' ₾/მ²</b></label>').join('');
function clearPhoto(){
 if(photoURL)URL.revokeObjectURL(photoURL);
 photoURL='';$('photo').value='';$('preview').hidden=true;$('preview').firstChild.removeAttribute('src');
}
$('clearPhoto').onclick=clearPhoto;
$('photo').onchange=()=>{
 const f=$('photo').files[0];if(!f)return;
 clearPhoto();
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024){alert('აირჩიეთ JPG, PNG ან WebP ფაილი 8 მბ-მდე.');return}
 photoURL=URL.createObjectURL(f);$('preview').firstChild.src=photoURL;$('preview').hidden=false;
};
function setSurface(i){
 $('tilePrep').checked=false;surface=i;plan=0;group=0;$('area').value=areaValues[i];
 for(const id of ['feature0','feature1','extra0','extra1','extra2','extra3'])$(id).checked=false;
 $('trim').value=0;$('accents').open=false;
 $('manual').innerHTML=custom[i].map(n=>'<label><input type="checkbox">'+n+'<small>შეფასებით</small></label>').join('');
}
$('ceilingIcon').innerHTML=icon('ceiling');
let ceilingDefault=null;
function changeRoom(i){
 waterBand=-1;$('layoutPanel').open=false;
 previewCeramic=false;accentView=0;$('askShelves').checked=false;$('askAccent').checked=false;
 $('ceiling').checked=false;$('ceilingPrep').value=0;ceilingDefault=null;
 $('addTub').checked=i===1;room=i;size=1;mode=0;counts=[0,0,0];$('water').checked=$('visual').checked=false;$('prep').value=0;
 $('doorPanel').open=i===4;$('extraPanel').open=false;clearPhoto();setSurface(0);
}
function areaQuote(lines,notes){
 choices('surfaces',surfaces.map((n,i)=>icon(['vertical','floor','ceiling'][i])+n),surface,i=>{if(i!==surface)go(["wall","floor","ceiling"][i])});
 $('wallFinish').hidden=surface!==0;
 const reference=surface===0&&plan===5;
 $('reference').hidden=!reference;
 $('areaPlans').hidden=reference;
 $('areaHint').hidden=reference;
 const indices=groups[surface][group];
 choices('kinds',['მიკროცემენტი','სხვა ვარიანტები',icon('palette')+'დეკორი ფოტოს მიხედვით'].slice(0,groups[surface].length),group,i=>{group=i;plan=groups[surface][i][0]});
 if(!reference)choices('areaPlans',indices.map(i=>plans[surface][i]).map(([n,h,v],j)=>icon(planIcons[surface][indices[j]])+'<span>'+n+'<small>'+h+'</small></span><b>'+v+' ₾/მ²</b>'),indices.indexOf(plan),i=>plan=indices[i]);
 const [title,,rate]=plans[surface][plan],pair=surface===0&&[0,1,3].includes(plan);
 $('accents').hidden=!pair;
 const selected=[0,1].filter(i=>pair&&$('feature'+i).checked);
 const fields=selected.length?selected.map(i=>$('sqm'+i)):[$('area')];
 if($('area').disabled&&!selected.length)$('area').value=areaValues[surface];
 $('area').disabled=!!selected.length;
 $('roomMeasure').hidden=$('dimensions').hidden=!!selected.length;measureRoom();
 $('axis').textContent=surface?'სიგრძე, მ':'სიმაღლე, მ';
 $('less').disabled=!!selected.length||$('area').valueAsNumber<=.1;
 $('moreArea').disabled=!!selected.length;
 $('areaLabel').textContent=['კედლის','იატაკის','ჭერის'][surface]+' ფართობი';
 const valid=fields.every(e=>e.checkValidity()&&e.valueAsNumber>0);
 const sqm=valid?+fields.reduce((s,e)=>s+e.valueAsNumber,0).toFixed(1):0;
 if(selected.length)$('area').value=sqm;
 else if($('area').value!==String(areaValues[surface]))$('area').value=areaValues[surface];
 if(reference){
  lines.push([title+' · '+sqm+' მ²',0]);
  notes.push('მასალას და ფასს ფოტოს მიხედვით შევათანხმებთ.');
  return valid;
 }
 const gross=Math.round(sqm*rate);
 const discount=selected.length===2?Math.max(0,Math.min(Math.round(gross*.05),gross-2500)):0;
 $('offer').textContent=discount?money(gross)+' − '+money(discount)+' = '+money(gross-discount):'ორივე კედელზე ერთად 5% ფასდაკლება, მინიმუმ 2,500 ₾-მდე.';
 $('areaHint').textContent=valid?sqm+' მ² × '+rate+' ₾ = '+money(gross)+(gross<2500?' · მინიმუმი 2,500 ₾':''):'შეიყვანეთ ფართობი 0.1 მ² სიზუსტით.';
 if(selected.length)selected.forEach(i=>lines.push([['ტელევიზორის კედელი','საწოლის კედელი'][i]+' · '+$('sqm'+i).value+' მ² · '+title,Math.round($('sqm'+i).valueAsNumber*rate)]));
 else lines.push([surfaces[surface]+' · '+(plan===1&&surface!==1?'მიკროცემენტი · '+prepNames[3]:title)+' · '+sqm+' მ² × '+rate+' ₾',gross]);
 if(discount)lines.push(['ორი კედლის ფასდაკლება',-discount]);
 const wall=surface===0,overTile=plans[surface][plan]===tile;
 const prepAllowed=(surface===2||wall&&!overTile)&&plan!==1;
 const allowed=[prepAllowed,(surface===1&&plan!==2)||(wall&&(plan===2||overTile)),prepAllowed,wall&&!overTile];
 extras.forEach(([n,v],i)=>{
  const e=$('extra'+i);e.parentElement.hidden=!allowed[i];
  if(!allowed[i])e.checked=false;
  if(allowed[i]&&e.checked)lines.push([surfaces[surface]+' · '+n+' · '+sqm+' მ²',Math.round(sqm*v)]);
 });
 $('trimRow').hidden=surface!==1;
 if(surface===1&&+$('trim').value>0)lines.push(['პლინტუსი · '+$('trim').valueAsNumber+' გრძ. მ',Math.round($('trim').valueAsNumber*30)]);
 document.querySelectorAll('#manual input:checked').forEach(e=>notes.push(e.nextSibling.textContent+' · ცალკე შეფასებით'));
 return valid&&(surface!==1||$('trim').checkValidity());
}
const photoQuote=q=>q.finish==='დეკორი ფოტოს მიხედვით';
const itemAmount=q=>photoQuote(q)&&!q.total?'შესაფასებელია':money(q.total);
const lineAmount=(q,n)=>photoQuote(q)&&n===0?'შესაფასებელია':money(n);
const estimateOnly=items=>items.length>0&&items.every(q=>photoQuote(q)&&!q.total);
const totalAmount=items=>estimateOnly(items)?'შესაფასებელია':money(cartTotal(items).total);
function detail(q){return q.lines.map(([label,n])=>row(label,lineAmount(q,n))).join('')+'<small>'+q.desc+'</small>'}
let original=false,previousScene='';
document.querySelectorAll('.compare').forEach(b=>b.onclick=()=>{original=!original;render()});
for(const [id,amount] of [['less',-1],['moreArea',1]]){
 $(id).onclick=()=>{
  const input=$('area');
  if(input.disabled)return;
  input.value=Math.max(.1,Math.round(((input.valueAsNumber||0)+amount)*10)/10);
  input.dispatchEvent(new Event('input',{bubbles:true}));
 };
}
const routes=['shower','bath','bedroom','wall','doors','floor','ceiling'];
const pages=[3,5,6,0,1,2,4];
const titles=names.slice(0,3).concat(['კედელი','კარები','იატაკი','ჭერი','ჭკვიანი სახლი']);
const symbols=[...keys,'floor','ceiling'];symbols[3]='vertical';
let page=3,payment=-1;
const payNames=['ერთიანად','ნაწილ-ნაწილ','განვადება','კრედიტი'];
const payText=()=>payment<0?'':'გადახდის სურვილი · '+(payment?'საქართველოს ბანკი · ':'')+payNames[payment];
const cardImages=['shower-v3','bath-stone8','bed-v3','hall-v3','door','floor-v3','ceiling'];
const starting=[
 money(bands(0)[0].price)+'-დან','+'+money(tubPrice)+' · საშხაპეს ემატება',
 money(bands(1)[0].price)+'-დან',money(plans[0][0][2])+'/მ²',
 money(doorRates[0])+' / მხარე',money(plans[1][0][2])+'/მ²',money(plans[2][0][2])+'/მ²'
];
$('directory').innerHTML=pages.map(i=>'<a href="#'+routes[i]+'"><img alt="" src="'+cardAsset(cardImages[i])+'"><span>'+icon(symbols[i])+titles[i]+'<small>'+starting[i]+'</small></span></a>').join('')+
 '<button id="showRates">'+icon('area')+'ყველა ფასი <small>პაკეტები და სამუშაოები ↓</small></button>'+
 '<button id="showPosts">'+icon('palette')+'გზამკვლევი <small>სამი პრაქტიკული რჩევა ↓</small></button>';
function jumpTo(id){
 const target=$(id).querySelector('h2');
 target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
}
$('quickRates').onclick=$('showRates').onclick=()=>jumpTo('priceGuide');
$('showPosts').onclick=()=>jumpTo('stories');
$('backTop').onclick=()=>{window.scrollTo(0,0);$('basket').focus({preventScroll:true})};
const perMeter=n=>money(n)+'/მ²';
const packageRows=i=>bands(i).map(b=>row(b.area,money(b.price))).join('');
const rateGroups=[
 ...surfaces.map((name,i)=>[name,plans[i].map(([n,h,r])=>row(n+'<small>'+h+'</small>',r==null?"შესაფასებელია":perMeter(r))).join('')]),
 ['საშხაპე და აბაზანა','<p>საშხაპე · იატაკის ფართობის მიხედვით</p>'+packageRows(0)+row('ჩაშენებული აბაზანა · დამატება','+'+money(tubPrice))+'<p>საშხაპის პაკეტში შედის კედლები და იატაკი. ნაწილობრივი ჰიდროიზოლაცია · '+waterRate+' ₾/მ² მასალით. აბაზანა · '+tubNote+'</p>'],
 ['საძინებელი','<p>პაკეტი აირჩიეთ იატაკის ფართობის მიხედვით.</p>'+packageRows(1)+'<p>ფასი მოიცავს კედლებს. იატაკი და ჭერი სურვილისამებრ ემატება.</p>'],
 ['კარები',doorNames.map((n,i)=>row(n,money(doorRates[i]))).join('')],
 ['მომზადება და დამატებითი სამუშაოები',prepNames.slice(1).map((n,i)=>row(n,perMeter(prepRates[i+1]))).join('')+
 row('ფილაზე იატაკის მომზადება',perMeter(35))+row('თვითსწორება მასალით',perMeter(60))+
 [extras[1],extras[3]].map(([n,r])=>row(n,perMeter(r))).join('')+
 row('პლინტუსი','30 ₾/გრძ. მ')+row('ვიზუალიზაცია · ერთი სივრცე',money(350))+
 '<p>ცალკე შეფასდება — '+[...new Set(custom.flat())].join(', ')+'.</p>'],
 ['ფაქტურები და პირობები','<p>'+finishes.join(' · ')+'</p><p>ფერი დასტურდება ნიმუშზე. ნიმუშის 150 ₾ დადასტურებული შეკვეთის თანხას აკლდება.</p><p>'+terms+'</p>']
];
$('rateGroups').innerHTML=rateGroups.map(([name,body],i)=>'<details><summary>'+icon(['vertical','floor','ceiling','shower','bed','door','plaster','palette'][i])+name+'</summary>'+body+'</details>').join('');
const stories=[
 ['hall-v3','როგორ გავზომოთ კედელი?','სიგანე გაამრავლეთ სიმაღლეზე.','4 მ სიგანისა და 2.5 მ სიმაღლის კედელი 10 მ²-ია. თუ რამდენიმე კედელია, თითოეული ცალ-ცალკე გაზომეთ და ფართობები შეკრიბეთ. კარებისა და ფანჯრების ზომები ცალკე ჩაინიშნეთ, რომ საბოლოო ფართობი ერთად დავაზუსტოთ.'],
 ['shower-v3','შეიძლება ძველ ფილაზე მუშაობა?','პირველ რიგში საფუძველს ვამოწმებთ.','გადაიღეთ იატაკი, კუთხეები და სანიაღვრე ახლოდან. თუ იატაკის მომზადება დაგჭირდათ, 5 მ²-ზე ის 175 ₾ ღირს. ფილაზე მიკროცემენტის 165 ₾/მ² ტარიფის არჩევისას ეს თანხა მეორედ არ ემატება. ჰიდროიზოლაცია ცალკე სამუშაოა.'],
 ['bed-v3','როგორ შევარჩიოთ ფერი?','შეადარეთ ნიმუში დღის და საღამოს შუქზე.','ნიმუში მიადეთ იმ კედელს, რომლის მოპირკეთებასაც გეგმავთ. შეადარეთ იატაკს, კარსა და ქსოვილებს. საღამოს ისევ შეხედეთ ოთახის განათების ქვეშ. ეკრანზე ნაჩვენები ტონი მიახლოებითია.']
];
$('posts').innerHTML=stories.map(([photo,title,intro,body])=>'<details><summary><img alt="" src="'+cardAsset(photo)+'"><strong>'+title+'</strong><small>'+intro+'</small></summary><p>'+body+'</p></details>').join('');
let editing=-1,nextEdit=-1,undoItem=null,undoCart=null;
const fieldsToSave=['area','prep','ceilingPrep','ceilingArea','trim','sqm0','sqm1'];
const checksToSave=['water','tilePrep','ceiling','visual','feature0','feature1','extra0','extra1','extra2','extra3'];
function choiceState(){
 return {page,waterArea:room<=1&&$('water').checked?+$('waterArea').value:null,addTub:$('addTub').checked,size,mode,finish,tone,sage,sageCustom:$('sageCustom').checked,accentView,previewCeramic,askShelves:$('askShelves').checked,askAccent:$('askAccent').checked,counts:[...counts],group,plan,
  values:fieldsToSave.map(id=>$(id).value),checked:checksToSave.map(id=>$(id).checked),
  manual:Array.from(document.querySelectorAll('#manual input'),el=>el.checked)};
}
function restoreChoice(c){
 if(room<=1){waterBand=c.size;$('waterArea').value=c.waterArea??waterDefault(c.size)}
 $('addTub').checked=c.addTub===true;
 $('askShelves').checked=c.askShelves===true;accentView=c.accentView===1?1:0;previewCeramic=accentView===1&&c.previewCeramic!==false;$('askAccent').checked=c.askAccent===true;

 $('sageCustom').checked=c.sageCustom===true;
 sage=[0,1,2].includes(c.sage)?c.sage:1;size=c.size;mode=c.mode;finish=c.finish;tone=c.tone;counts=[...c.counts];group=c.group;plan=c.plan;
 fieldsToSave.forEach((id,i)=>$(id).value=c.values[i]);
 checksToSave.forEach((id,i)=>$(id).checked=c.checked[i]);
 document.querySelectorAll('#manual input').forEach((el,i)=>el.checked=c.manual[i]);
 if(room===3)areaValues[surface]=$('area').value;
 $('area').disabled=false;
 ceilingDefault=bands(room===2?1:0)[size].floor;
 $('accents').open=$('feature0').checked||$('feature1').checked;
 $('extraPanel').open=c.manual.some(Boolean)||c.checked.slice(6).some(Boolean)||+$('trim').value>0;
 $('doorPanel').open=room===4||counts.some(Boolean);
}
function validChoice(c){
 const index=(n,len)=>Number.isInteger(n)&&n>=0&&n<len;
 const s=c.page===5?1:c.page===6?2:0;
 return index(c.page,7)&&index(c.size,4)&&
  (c.waterArea==null||(c.page<=1&&Number.isFinite(c.waterArea)&&c.waterArea>0&&Number.isInteger(c.waterArea*10)&&c.waterArea<=rooms[0][c.size][0]+rooms[0][c.size][1]))&&index(c.mode,c.page===2?3:2)&&index(c.finish,finishes.length)&&
  typeof c.tone==='string'&&Object.hasOwn(swatches,c.tone)&&index(c.group,groups[s].length)&&groups[s][c.group].includes(c.plan)&&
  Array.isArray(c.counts)&&c.counts.length===3&&c.counts.every(n=>index(n,100))&&
  Array.isArray(c.values)&&c.values.length===fieldsToSave.length&&c.values.every(v=>typeof v==='string'&&Number.isFinite(Number(v)))&&
  Array.isArray(c.checked)&&c.checked.length===checksToSave.length&&Array.isArray(c.manual)&&
  [...c.checked,...c.manual].every(v=>typeof v==='boolean');
}
function updateDimensions(){
 const result=Math.round($('dimA').valueAsNumber*$('dimB').valueAsNumber*10)/10;
 const valid=Number.isFinite(result)&&result>0&&$('dimA').valueAsNumber>0&&$('dimB').valueAsNumber>0;
 $('applyDims').disabled=!valid;
 $('applyDims').textContent=valid?'გამოიყენე '+result+' მ²':'მიუთითეთ ორივე ზომა';
 return result;
}
$('dimA').oninput=$('dimB').oninput=updateDimensions;
$('applyDims').onclick=()=>{
 $('area').value=updateDimensions();$('area').dispatchEvent(new Event('input',{bubbles:true}));
 $('dimensions').open=false;$('area').focus({preventScroll:true});
};
function route(){
 let [key,options]=(location.hash.slice(1)||'menu').split('?');
 const incoming=key.startsWith('quote=')?key.slice(6):null;
 if(incoming!==null){
  key='menu';
  try{history.replaceState(null,'','#menu')}catch{}
 }
 const legacyLink=key==='smart';
 if(legacyLink)key='menu';
 const requestedSage=new URLSearchParams(options).get('sage');
 if(['wall','floor'].includes(key)&&/^[012]$/.test(requestedSage)){
  sage=Number(requestedSage);finish=5;$('sageCustom').checked=false;
 }
 page=key==='cart'?-2:key==='menu'?-1:Math.max(0,routes.includes(key)?routes.indexOf(key):3);
 pending=page<0;

 changeRoom(page===5||page===6||pending?3:page);
 if(page===5||page===6)setSurface(page-4);
 $('designPanel').open=$('packageDetails').open=$('dimensions').open=false;
 $('dimA').value=$('dimB').value='';updateDimensions();
 editing=nextEdit;nextEdit=-1;
 if(editing>=0)restoreChoice(saved[editing].choice);
 render();window.scrollTo(0,0);if(legacyLink)$('smartLink').scrollIntoView({block:'center'});
 if(incoming!==null)previewCart(incoming);
 if(key==='catalog')exportPaper();
}
function go(key){
 if(location.hash==='#'+key)route();else location.hash=key;
}
function render(){
 const cart=page===-2,menu=page===-1;
 document.body.classList.toggle('review',pending);
 document.body.classList.toggle('directory',menu);
 document.body.classList.toggle('emptyMenu',menu&&!saved.length);
 document.querySelector('article nav a').textContent=menu?'DECON ART':'← მენიუ';
 $('explore').hidden=cart;$('otherRooms').hidden=menu;
 $('quickRates').hidden=pending;
 const host=menu?$('menuHome'):$('otherRooms');
 if($('directory').parentElement!==host)host.append($('directory'));
 $('checkout').hidden=!cart;
 $('heading').textContent=cart?'კალათა':menu?'აირჩიეთ სივრცე':titles[page];
 document.title=$('heading').textContent+' · DECON ART';
 $('basket').innerHTML=icon('cart')+'კალათა · '+saved.length;
 $('types').hidden=pending;
 $('smartLink').hidden=!menu;
 $('receive').hidden=!pending;
 $('transfer').hidden=!saved.length;
 if(cart&&$('transfer').open)showTransfer();
 $('undoPanel').hidden=!undoItem&&(!undoCart||!pending);
 $('undoText').textContent=undoCart?'წინა კალათის აღდგენა':'სივრცე წაიშალა';
 if(undoCart||undoItem)(cart?$('cartItems'):menu?$('heading'):$('lines')).after($('undoPanel'));
 $('quickRates').hidden=pending;
 $('cartItems').innerHTML=cart?saved.map((q,i)=>'<div class="cartItem"><div class="row"><strong>'+q.quantities[0]+'</strong><div>'+(q.choice?'<button data-edit="'+i+'">შეცვლა</button><button data-duplicate="'+i+'">გამეორება</button>':'')+'<button data-index="'+i+'">წაშლა ×</button></div></div>'+detail(q)+row('ჯამი',itemAmount(q))+'</div>').join('')||'<p>კალათა ცარიელია.</p>':'';
 choices('payments',payNames.map((n,i)=>icon(['card','split','calendar','bank'][i])+n),payment,i=>{payment=i===payment?-1:i;rememberCart()});

 $('shareNote').replaceChildren();$('shareQuote').hidden=!saved.length;
 $('payments').hidden=$('payments').previousElementSibling.hidden=$('payments').nextElementSibling.hidden=!saved.length;

 const withTub=room<=1&&$('addTub').checked;
 const wet=room<=1,bed=room===2,byArea=room===3,doorOnly=room===4;
 choices('types',order.map(i=>icon(keys[i])+names[i]),pending?-1:order.indexOf(room),j=>{if(order[j]!==room||pending)go(routes[order[j]])});
 if(wet){
  document.title=($('heading').textContent=withTub?'საშხაპე და აბაზანა':'საშხაპე')+' · DECON ART';
 }
 $('bathAccent').hidden=!withTub;
 if(withTub)choices('accentViews',accentNames,accentView,i=>{accentView=i;previewCeramic=i===1});
 $('bathSamples').hidden=$('shelfRow').hidden=!withTub;
 const look=bathLooks.findIndex(b=>b.finish===finish&&(finish===5?sage===1&&!$('sageCustom').checked:tone===b.tone));
 if(withTub)choices('bathLooks',bathLooks.map(b=>'<img alt="" src="'+cardAsset(b.scene)+'">'+b.name),previewCeramic?-1:look,i=>{
  const b=bathLooks[i];finish=b.finish;tone=b.tone;sage=1;$('sageCustom').checked=false;previewCeramic=false;
 });
 const scene=withTub?(previewCeramic?'bath-ceramic-v7':bathLooks[look<0?1:look].scene):byArea?['hall-v3','floor-v3','ceiling'][surface]:photos[room];
 if(scene!==previousScene){original=false;previousScene=scene}
 const imageKey=original?'0900':scene;
 document.querySelectorAll('figure').forEach(fig=>{
  const pic=fig.querySelector('img'),compare=fig.querySelector('.compare');
  compare.hidden=!['hall-v3','floor-v3','doors-smoked'].includes(scene);
  compare.textContent=original?'ვიზუალიზაცია':'ორიგინალი';
  compare.setAttribute('aria-pressed',original);
  if(pic.dataset.key!==imageKey){pic.src=asset(imageKey);pic.dataset.key=imageKey}
  const label=original?'ფარული კარი · ობიექტის ფოტო':(byArea?surfaces[surface]:(wet?(withTub?'საშხაპე და აბაზანა':'საშხაპე'):names[room]))+' · ვიზუალიზაცია';
  pic.alt=fig.querySelector('figcaption').textContent=withTub&&previewCeramic?'კერამიკის მაგალითი · ფერი პირობითია':label;
 });
 $('byArea').hidden=!byArea;$('measure').hidden=$('work').hidden=doorOnly||byArea;$('sizes').hidden=false;
 $('waterBox').hidden=$('waterLabel').hidden=!wet;const customWall=byArea&&surface===0&&plan===5;const canVisualize=bed||byArea&&!customWall&&!(surface===1&&plan===2);
 $('extras').hidden=doorOnly||wet;
 $('visualRow').hidden=!canVisualize;
 if(!canVisualize)$('visual').checked=false;$('extraPanel').hidden=!byArea||customWall;
 $('doorTitle').innerHTML=icon('hidden')+(doorOnly?'აირჩიეთ კარი':'კარის დამატება');
 $('measureTitle').innerHTML=icon('floor')+'იატაკის ფართობი';
 $('workTitle').innerHTML=icon('floor')+'იატაკი და ჭერი';
 const list=bands(bed?1:0),band=list[size],wall=band.wall,floor=band.floor;
 choices('sizes',list.map(b=>b.area+'<b>'+money(b.price)+'</b>'),size,i=>size=i);
 $('tubOption').hidden=!wet;
 $('layoutPanel').hidden=!withTub;
 $('tubBreakdown').innerHTML=withTub?row('საშხაპე · '+band.area,money(band.price))+row('ჩაშენებული აბაზანა',money(tubPrice))+row('ჯამი დანამატებამდე',money(band.price+tubPrice)):'';
 $('bathPrice').textContent='+'+money(tubPrice);
 const included=withTub?[['bath','აბაზანა'],['work','მონტაჟი'],['shield','აბაზანის ჰიდროიზოლაცია'],['layers','მოპირკეთება'],['vertical','კედლები'],['floor','იატაკი']]:[['vertical','კედლები'],...(wet?[['floor','იატაკი']]:[]),['material','მასალა'],['work','სამუშაო'],['shield','დამცავი ფენა']];
 $('included').innerHTML=included.map(([k,n])=>'<span>'+icon(k)+n+'</span>').join('');
 $('packageDetails').querySelector('summary').textContent=withTub?'აბაზანის პირობები':'პაკეტის პირობები';
 $('scope').textContent=withTub?tubNote+' საშხაპე მოიცავს კედლებს '+wall+' მ²-მდე და იატაკს '+floor+' მ²-მდე. ნაწილობრივი ჰიდროიზოლაცია და ჭერი ცალკეა.':'კედლები '+wall+' მ²-მდე. '+(wet?'იატაკი '+floor+' მ²-მდე. ჰიდროიზოლაცია და ჭერი ცალკე ემატება.':'იატაკი და ჭერი სურვილისამებრ ემატება.')+(!withTub?' ზღვარზე აირჩიეთ მცირე პაკეტი, თუ კედლების ფართობი მის ლიმიტშია.':'');
 const options=wet?['მზადაა<b>შედის ფასში</b>','თვითსწორება<b>+60 ₾/მ²</b>']:['კედლები<b>იატაკის გარეშე</b>','მიკროცემენტი<b>160 ₾/მ²</b>','თვითსწორებით<b>220 ₾/მ²</b>'];

 $('floorOptions').style.gridTemplateColumns=bed?'repeat(3,1fr)':'repeat(2,1fr)';
 choices('floorOptions',options.map((text,i)=>icon(i===options.length-1?'level':bed&&i===0?'vertical':'floor')+text),mode,i=>mode=i);
 $('floorText').textContent=(wet?mode===1:mode===2)?'160 ₾ მოპირკეთება + 60 ₾ თვითსწორება · მასალით. '+(wet?'საშხაპის დაქანებას ცალკე ვამოწმებთ.':''):wet?'იატაკი უკვე შედის პაკეტში.':mode?floor+' მ² × 160 ₾ · მასალით':'მხოლოდ კედლების მოპირკეთება.';
 const p=+$('prep').value;
 const prepHint=i=>[1,3,4].includes(i)?'ფასში შედის სატენის დატანა და კუთხის პროფილების მონტაჟი.':i===2?'ძირითადი ლესვა მასალით. სატენი ცალკე ირჩევა.':'სატენი და კუთხის პროფილების მონტაჟი შეგიძლიათ აირჩიოთ მომზადების მენიუში.';
 $('prepText').textContent=(p?wall+' მ² × '+prepRates[p]+' ₾ = '+money(wall*prepRates[p])+'. ':'')+prepHint(p);
 const waterOn=wet&&$('water').checked,wa=$('waterArea');
 if(wet&&waterBand!==size){waterBand=size;wa.value=waterDefault(size)}
 wa.max=wall+floor;wa.disabled=!waterOn;
 const nWater=wa.valueAsNumber,waterOK=!waterOn||wa.checkValidity();
 $('waterDetails').hidden=!waterOn;
 $('waterHint').textContent='საწყისი შეფასება · იატაკი '+floor+' მ² + კედლების ქვედა ნაწილი დაახლოებით 4 მ².'+(withTub?' თავად აბაზანის ჰიდროიზოლაცია მის ფასშია.':'');
 $('waterPrice').textContent=waterOn?(waterOK?'+'+money(Math.round(nWater*waterRate)):'—'):waterRate+' ₾/მ²';
 $('waterText').textContent=waterOK&&waterOn?nWater+' მ² × '+waterRate+' ₾ = '+money(Math.round(nWater*waterRate)):'მიუთითეთ 0.1–'+wa.max+' მ²';
 $('waterLess').disabled=nWater<=.1;$('waterMore').disabled=nWater>=+wa.max;
 if($('designPanel').open&&!$('finishes').children.length)choices('finishes',finishes.map(f=>img(f)+f),finish,i=>finish=i);
 Array.from($('finishes').children).forEach((button,i)=>button.setAttribute('aria-pressed',i===finish));
 const showSage=finish===5&&!(byArea&&surface===0&&plan===3);
 $('sageOptions').hidden=!showSage;
 if(showSage&&$('designPanel').open)choices('sageChoices',sageImages.map((file,i)=>'<img alt="" src="'+finishImage(file)+'">'+sageTitles[i]),sage,i=>sage=i);
 const nativeSage=showSage&&!$('sageCustom').checked;
 $('chosen').parentElement.hidden=$('colors').hidden=$('allTones').hidden=nativeSage;
 const finishLabel=finishes[finish]+(showSage?' · '+sageTitles[sage]:'');
 $('chosen').textContent=tone;
 $('designTitle').innerHTML='<i style="background:'+swatches[tone]+'"></i>ფერი · '+finishLabel+' · '+tone;
 $('designTitle').setAttribute('aria-label','ფაქტურა და ფერი · '+tone);
 if(nativeSage){
  $('designTitle').innerHTML=icon('palette')+' '+finishLabel;
  $('designTitle').setAttribute('aria-label',finishLabel);
 }
 const plain=byArea&&surface===0&&plan===3;
 $('finishes').hidden=plain;
 if(plain)$('designTitle').innerHTML='<i style="background:'+swatches[tone]+'"></i>ფერი · '+tone;
 $('design').hidden=customWall||byArea&&surface===1&&plan===2;
 palettes.forEach(([name,...list],i)=>{
  choices('tone'+i,list.map(t=>'<i style="background:'+colors[t]+'"></i>'),list.indexOf(tone),j=>tone=list[j]);
  Array.from($('tone'+i).children).forEach((el,j)=>{el.title=list[j];el.setAttribute('aria-label',list[j])});
 });
 const lines=[],notes=[];
 const includeCeiling=(bed||wet)&&$('ceiling').checked;
 const ceilingArea=$('ceilingArea');
 if(ceilingDefault!==floor){ceilingDefault=floor;ceilingArea.value=floor}
 const [, ,ceilingRate]=plans[2][0];
 const ceilingOK=!includeCeiling||ceilingArea.checkValidity();
 const ceilingWork=includeCeiling&&ceilingOK?preparationLines('ჭერი',+$('ceilingPrep').value,ceilingArea.valueAsNumber):[];
 const finishCost=ceilingOK?Math.round(ceilingArea.valueAsNumber*ceilingRate):0;
 const ceilingCost=finishCost+ceilingWork.reduce((s,line)=>s+line[1],0);
 $('ceilingDetails').hidden=!includeCeiling;
 $('ceilingPrice').textContent=includeCeiling?(ceilingOK?'+'+money(ceilingCost):'—'):'სურვილისამებრ';
 $('ceilingInfo').textContent=ceilingOK?'მიკროცემენტი '+money(finishCost)+(ceilingWork.length?' · მომზადება '+money(ceilingCost-finishCost):'')+'. '+prepHint(+$('ceilingPrep').value):'მიუთითეთ ჭერის ფართობი 0.1 მ² სიზუსტით.';
 const valid=pending||((!byArea||areaQuote(lines,notes))&&ceilingOK&&waterOK);
 const canTile=!pending&&(wet||(bed&&mode>0)||(byArea&&surface===1&&plans[1][plan]!==tile));
 const tileArea=byArea?Number($('area').value):floor;
 $('tileRow').hidden=!canTile;
 if(!canTile)$('tilePrep').checked=false;
 (byArea?$('byArea'):$('floorText')).after($('tileRow'));
 $('tileHint').textContent=tileArea+' მ² · '+money(Math.round(tileArea*35))+' · სურვილისამებრ';
 if(wet||bed)lines.push([(wet?'საშხაპე':names[room])+' · '+band.area,band.price]);
 if(withTub)lines.push(['ჩაშენებული აბაზანა · 1 ცალი',tubPrice]);
 if((wet||bed)&&mode){
  if(!wet)lines.push(['იატაკი · '+floor+' მ² × 160 ₾',Math.round(floor*160)]);
  if(wet||mode===2)lines.push(['თვითსწორება · '+floor+' მ² × 60 ₾',Math.round(floor*60)]);
 }
 if(canTile&&$('tilePrep').checked)lines.push(['ფილაზე იატაკის მომზადება · '+tileArea+' მ² × 35 ₾',Math.round(tileArea*35)]);
 if(includeCeiling&&ceilingOK)lines.push(['ჭერი · '+'მიკროცემენტი · '+ceilingRate+' ₾/მ²'+' × '+ceilingArea.value+' მ²',finishCost],...ceilingWork);
 if((wet||bed)&&p)lines.push(...preparationLines('კედელი',p,wall));
 if(waterOn&&waterOK)lines.push(waterLine(nWater));
 document.querySelectorAll('.counter').forEach((c,i)=>{
  c.querySelector('b').textContent=counts[i];c.firstChild.disabled=!counts[i];c.lastChild.disabled=counts[i]>=99;
  if(counts[i])lines.push([doorNames[i]+' × '+counts[i],counts[i]*doorRates[i]]);
 });
 if(canVisualize&&$('visual').checked)lines.push(['ვიზუალიზაცია · 1 სივრცე',350]);
 if(withTub&&$('askShelves').checked)notes.push('ჩაშენებული თაროები · 3 × 30 სმ · 6 სმ ტიხრები · ცალკე შეფასებით');
 if(withTub&&$('askAccent').checked)notes.push('დეკორის ფასის მოთხოვნა · '+accentNames[accentView]+' · ცალკე შეფასებით');

 current={lines,visual:canVisualize&&$('visual').checked,byArea,partial:notes.length>0,desc:($('design').hidden?'':(nativeSage?finishLabel:(plain?'':finishLabel+' · ')+tone)+((wet||bed)?' · კედლები ≤ '+wall+' მ²':''))+ (notes.length?' · '+notes.join(' · '):''),total:lines.reduce((s,l)=>s+l[1],0),tub:withTub,tubPricing:2};
 if(withTub)current.desc+=' · '+tubNote;

 current.scene=scene;
 current.coverage=byArea?Number($('area').value):doorOnly?0:wall+(wet||mode?floor:0)+(includeCeiling?ceilingArea.valueAsNumber:0);
 current.capped=wet||bed;
 current.finish=$('design').hidden?'':nativeSage?finishLabel:[plain?'':finishLabel,tone].filter(Boolean).join(' · ');
 if(customWall){current.finish=plans[0][5][0];current.desc=notes.join(' · ')}
 current.quantities=byArea?[surfaces[surface]+' '+$('area').value+' მ²']:doorOnly?[]:[(wet?'საშხაპე':names[room])+' '+band.area+(withTub?' + აბაზანა':''),'კედლები ≤ '+wall+' მ²'];
 if(wet||(bed&&mode))current.quantities.push('იატაკი ≤ '+floor+' მ²');
 if(includeCeiling)current.quantities.push('ჭერი '+ceilingArea.value+' მ²');
 counts.forEach((n,i)=>{if(n)current.quantities.push(doorNames[i]+' × '+n)});
 document.querySelectorAll('article section').forEach(el=>el.style.display=pending?'none':'');
 $('mobileImage').hidden=pending;
 if(pending)$('types').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
 const active=valid&&lines.length&&!pending&&(page!==4||counts.some(Boolean));
 quotes=saved.filter((_,i)=>i!==editing);
 if(active)quotes.splice(editing<0?quotes.length:editing,0,current);
 const {minimum}=cartTotal(quotes);
 if(minimum)quotes.push({lines:[['პროექტის მინიმუმამდე',minimum]],total:minimum,desc:''});
 $('lines').innerHTML=saved.map((q,i)=>i===editing?'':'<div class="saved">'+row(q.lines[0][0],itemAmount(q))+'<small>'+q.desc+'</small> '+'<button data-index="'+i+'">წაშლა ×</button></div>').join('')+(active?detail(current):'')+(minimum?row('პროექტის მინიმუმამდე',money(minimum)):'');
 const areaTotal=quotes.reduce((n,q)=>n+(q.coverage||0),0);
 $('coverage').textContent=areaTotal?'ზედაპირების ჯამი '+(quotes.some(q=>q.capped)?'≤ ':'')+Number(areaTotal.toFixed(1))+' მ²':'';
 const partial=quotes.some(q=>q.partial);
 $('totalTitle').textContent=partial?'შუალედური ჯამი':'სულ';
 $('mobileTitle').textContent=partial?'შუალედური ჯამი ↑':'შეფასება ↑';
 $('sum').textContent=$('mini').textContent=money(quotes.reduce((s,q)=>s+q.total,0));
 $('notice').textContent=pending?'დამატებულია. აირჩიეთ შემდეგი სივრცე ან შეინახეთ PDF.':!valid?'შეიყვანეთ ფართობი 0.1 მ² სიზუსტით.':!active?('აირჩიეთ კარის რაოდენობა.'):partial?'ცალკე შესაფასებელი სამუშაოები ჯამში არ შედის.':'საორიენტაციო ფასი. ცვლილებებს წინასწარ შეგითანხმებთ.';
 $('add').hidden=pending;$('nextSpace').hidden=pending;
 $('nextSpace').disabled=$('mobileAdd').disabled=!active;
 $('mobileAdd').textContent=$('add').textContent=editing<0?'კალათაში დამატება':'ცვლილების შენახვა';
 $('cancelEdit').hidden=editing<0;
 $('nextSpace').hidden=pending||editing>=0;
 $('mobileAdd').hidden=pending;
 document.querySelectorAll('[data-callback]').forEach(b=>b.textContent=menu?'კალათის ნახვა →':'შეკვეთის გაგზავნა ↗');
 $('notice').textContent=pending?(partial?'ცალკე შესაფასებელი სამუშაოები ჯამში არ შედის.':saved.length?'საორიენტაციო ჯამი ყველა სივრცისთვის.':'აირჩიეთ სივრცე მენიუდან.'):$('notice').textContent;
 $('mobileTitle').textContent=pending?'კალათა ↑':partial?'შუალედური ჯამი ↑':'სულ ↑';
 if(estimateOnly(quotes)){
  $('sum').textContent=$('mini').textContent='შესაფასებელია';
  $('mobileTitle').textContent=$('totalTitle').textContent='ფასი';
  $('notice').textContent='ზუსტ ფასს ფოტოს ნახვის შემდეგ გეტყვით.';
 }
 $('add').disabled=!active;$('print').disabled=!quotes.length||!valid;
 document.querySelectorAll('[data-callback]').forEach(button=>{button.hidden=!pending;button.disabled=!saved.length});
 $('print').onclick=()=>window.print();
}
$('lines').onclick=$('cartItems').onclick=e=>{
 const copy=e.target.dataset.duplicate;
 if(copy!=null){
  undoCart=null;
  saved.splice(+copy+1,0,structuredClone(saved[+copy]));
  undoItem=null;rememberCart();render();
  $('cartItems').children[+copy+1].scrollIntoView({block:'nearest'});return;
 }
 const edit=e.target.dataset.edit;
 if(edit!=null){nextEdit=Number(edit);go(routes[saved[nextEdit].choice.page]);return}
 const i=e.target.dataset.index;if(i==null)return;
 if(editing>Number(i))editing--;
 undoCart=null;undoItem={item:saved[+i],position:+i,payment};
 saved.splice(+i,1);rememberCart();if(!saved.length)payment=-1;render();$('undoRemove').focus();
};
$('undoRemove').onclick=()=>{
 if(undoCart){
  saved=undoCart.items;payment=undoCart.payment;undoCart=null;rememberCart();go('cart');return;
 }
 if(!undoItem)return;
 const {item,position,payment:oldPay}=undoItem;
 if(editing>=position)editing++;
 saved.splice(position,0,item);if(payment<0)payment=oldPay;
 undoItem=null;rememberCart();render();if(pending&&!location.hash.startsWith('#cart'))go('cart');
};
function addSpace(key){
 undoCart=null;undoItem=null;
 if($('add').disabled||pending)return;
 current.choice=choiceState();
 if(editing<0)saved.push(current);else saved[editing]=current;
 rememberCart();$('add').disabled=true;go(key);
}
$('add').onclick=$('mobileAdd').onclick=()=>addSpace('cart');
$('nextSpace').onclick=()=>addSpace('menu');
$('reset').onclick=()=>{undoCart=saved.length?{items:saved,payment}:null;undoItem=null;saved=[];rememberCart();payment=-1;areaValues.splice(0,3,30,20,20);finish=0;sage=1;$('sageCustom').checked=false;tone='Palazzo 115';$('sqm0').value=16;$('sqm1').value=12;go('menu')};
$('tilePrep').onchange=render;
$('byArea').oninput=e=>{if(e.target.type==='number'){if(e.target===$('area'))areaValues[surface]=e.target.value;render()}};
$('byArea').onchange=e=>{if(e.target.type==='checkbox'){if(!$('feature0').checked&&!$('feature1').checked)$('area').value=areaValues[surface];render()}};
$('extras').oninput=e=>{if(e.target.type!=='file')render()};
$('ceilingArea').oninput=render;
for(const id of ['prep','water','ceiling','ceilingPrep']) $(id).onchange=render;
// The portable preview prepares a local draft. Only the deployed site uses Netlify Forms.
const liveForm=location.protocol==='https:'&&['deconart.ge','www.deconart.ge'].includes(location.hostname);
const contact=$('contactBox'),phone=$('number');
function requestSummary(){
 return (payText()?payText()+'\n\n':'')+quotes.map(q=>[...q.lines.map(([text,price])=>text+' — '+lineAmount(q,price)),q.desc].filter(Boolean).join('\n')).join('\n\n')
   +($('coverage').textContent?'\n'+$('coverage').textContent:'')+(quotes.length?'\n'+$('totalTitle').textContent+' · '+$('sum').textContent:'');
}
$('shareQuote').onclick=async()=>{
 let text='DECON ART · საორიენტაციო გათვლა\n'+requestSummary();
 if(location.protocol!=='file:'){try{text+='\n\n'+transferValue()}catch{}}
 const status=$('shareNote');
 if(navigator.share){
  try{await navigator.share({title:'DECON ART',text});return}
  catch(error){if(error.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(text);
  status.textContent='გათვლა დაკოპირდა. შეგიძლიათ ჩასვათ შეტყობინებაში.';
 }catch{
  const box=document.createElement('textarea');
  box.value=text;box.readOnly=true;box.rows=7;box.style.width='100%';
  box.setAttribute('aria-label','გათვლა დასაკოპირებლად');
  status.replaceChildren('დააკოპირეთ მონიშნული ტექსტი',box);box.select();
 }
};
function draft(){
 return ['გამარჯობა, გთხოვთ დამირეკოთ.',phone.value.trim(),$('payload').value].filter(Boolean).join('\n');
}
document.querySelectorAll('[data-callback]').forEach(button=>button.onclick=()=>{
 if(page===-1){go('cart');return}
 $('sendReference').hidden=!quotes.some(photoQuote);
 $('selection').open=false;$('selection').hidden=!quotes.length;
 $('contactTotal').textContent=$('sum').textContent;
 $('sizesPayload').value=quotes.filter(q=>q.quantities).map(q=>q.quantities.join(', ')).join(' / ');
 $('finishPayload').value=quotes.map(q=>q.finish).filter(Boolean).join(' / ');
 $('totalPayload').value=quotes.length?$('totalTitle').textContent+' '+$('sum').textContent:'';
 $('message').textContent=$('payload').value=requestSummary();
 $('copyStatus').textContent='';
 $('channel').textContent=liveForm?'ნომერი და არჩევანი გადაეცემა Deconart-ს Netlify Forms-ის მეშვეობით.':'გაიხსნება SMS-ის მონახაზი. გაგზავნამდე შეგიძლიათ ტექსტის შეცვლა.';
 $('send').textContent=liveForm?'ნომრისა და გათვლის გაგზავნა ↗':'SMS-ის გახსნა ↗';
 $('copy').hidden=liveForm;
 $('send').disabled=false;
 contact.showModal();phone.focus();
});
$('dismiss').onclick=()=>contact.close();
contact.addEventListener('close',()=>{phone.value='';phone.setCustomValidity('');$('copyStatus').textContent=''});
phone.oninput=()=>phone.setCustomValidity('');
$('contactForm').onsubmit=async e=>{
 e.preventDefault();
 const normalized=phone.value.replace(/[\s()\-]/g,'');
 if(!/^(?:\+?995)?[345]\d{8}$/.test(normalized)&&!/^\+[1-9]\d{7,14}$/.test(normalized)){
  e.preventDefault();phone.setCustomValidity('შეიყვანეთ მოქმედი ტელეფონის ნომერი');phone.reportValidity();return;
 }
 if(!liveForm){
  e.preventDefault();
  const separator=/iPhone|iPad|iPod/.test(navigator.userAgent)?'&':'?';
  location.href='sms:+995577789990'+separator+'body='+encodeURIComponent(draft());
  return;
 }
 const send=$('send');
 if(send.disabled)return;
 send.disabled=true;
 const body=new URLSearchParams(new FormData($('contactForm')));
 $('copyStatus').textContent='იგზავნება…';
 try{
  const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString(),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Submission failed');
  $('copyStatus').textContent='მოთხოვნა გაიგზავნა. მადლობა!';
  send.textContent='გაგზავნილია ✓';
  phone.value='';
 }catch{
  $('copyStatus').textContent='გაგზავნა ვერ დადასტურდა. სცადეთ ხელახლა ან დაგვირეკეთ.';
  send.disabled=false;$('copy').hidden=false;
 }

};
$('copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(draft());
  $('copyStatus').textContent='ტექსტი დაკოპირდა';
 }catch{
  const el=document.createElement('textarea');el.readOnly=true;el.value=draft();
  $('copyStatus').replaceChildren(el);el.select();
 }
};

const foot='<footer><strong>DECON ART</strong><a href="tel:+995577789990">'+icon('phone')+'577 789 990</a><a href="https://deconart.ge/">'+icon('globe')+'deconart.ge ↗</a></footer>';
const shortcuts=ids=>'<div class="printNav">'+ids.map(i=>'<a href="'+(i===7?'https://smartdoor.ge/collections/smart-home-components':'https://deconart.ge/menu.html?from=pdf#'+routes[i])+'">'+icon(i===7?'home':symbols[i])+titles[i]+' ↗</a>').join('')+'</div>';
function masthead(label){
 return '<div class="mast"><div class="paperLogo" role="img" aria-label="DeconArt"></div><span>'+label+'</span></div>';
}
const banner=(a,b)=>'<div class="banner">'+[a,b].map(k=>'<a href="https://deconart.ge/menu.html?from=pdf#'+routes[cardImages.indexOf(k)]+'"><img src="'+asset(k)+'"></a>').join('')+'</div>';
function paper(menu=false,quotes=[]){
 $('paper').innerHTML=menu?'<div class="page">'+masthead('მომსახურების მენიუ &nbsp; / &nbsp; 01')+'<h1>ოთახის პაკეტები</h1>'+shortcuts([0,1,2,7])+banner('shower-v3','bath-stone8')+
 [names[0],names[2]].map((n,i)=>'<h2>'+n+(i?' · კედლები':' · კედლები და იატაკი')+'</h2>'+bands(i).map(b=>row(b.area+' &nbsp; / &nbsp; კედლები '+b.wall+' მ²-მდე'+(i?'':' + იატაკი '+b.floor+' მ²-მდე'),money(b.price))).join('')).join('')+
 '<p>აირჩიეთ ზომა იატაკის ფართობით. იატაკი 160 ₾/მ², თვითსწორებით 220 ₾/მ² მასალით. ჭერი ცალკე ემატება — მიკროცემენტი 140 ₾/მ². სურათები საილუსტრაციოა.</p><p><strong>საშხაპეზე აბაზანის დამატება · +'+money(tubPrice)+'</strong> · '+tubNote+'</p><p>'+terms+'</p>'+foot+'</div><div class="page">'+masthead('მომსახურების მენიუ &nbsp; / &nbsp; 02')+'<h1>ფინიშები და ფერები</h1><div class="finish">'+finishes.map(f=>'<div>'+img(f)+f+'</div>').join('')+'</div>'+
 palettes.map(([name,...list])=>'<div class="tone" style="margin-top:10px"><strong style="width:21%">'+name+'</strong>'+list.map(t=>'<div><i style="background:'+colors[t]+'"></i>'+t+'</div>').join('')+'</div>').join('')+
 '<p>Caparol · ტონი დასტურდება ნიმუშზე. 150 ₾ შეკვეთის თანხას აკლდება.</p><h2>'+icon('plaster')+'მომზადება</h2>'+prep.slice(1).map((v,i)=>row(v,rates[i+1]+' ₾/მ²')).join('')+row('ჰიდროიზოლაცია · აკრილ-ცემენტოვანი სისტემა',waterRate+' ₾/მ²')+'<h2>კარის მოპირკეთება</h2>'+banner('bed-v3','doors-smoked')+'<small>საძინებელი და ფარული კარი · ვიზუალიზაციები</small>'+row(doorNames[0],money(doorRates[0]))+row('რკინის კარი · ერთი / ორივე მხარე',money(doorRates[1])+' / '+money(doorRates[2]))+'<p>თვითსწორება · 60 ₾/მ² მასალით. სატენის ფასში შედის კუთხის პროფილების მონტაჟი.</p>'+foot+'</div><div class="page">'+masthead('მომსახურების მენიუ &nbsp; / &nbsp; 03')+'<h1>ფასი ფართობის მიხედვით</h1>'+shortcuts([3,5,6,4])+banner('hall-v3','floor-v3')+surfaces.map((v,i)=>'<h2>'+v+'</h2>'+plans[i].slice(0,i===2?2:3).map(([n,h,r])=>row(n+' · '+h,r+' ₾/მ²')).join('')).join('')+'<h2>დამატებითი მომსახურება</h2>'+row('ვიზუალიზაცია · ერთი სივრცე','350 ₾')+row('პლინტუსი','30 ₾/გრძ. მ')+row('სატენი და კუთხის პროფილების მონტაჟი · კედელი ან ჭერი','25 ₾/მ²')+'<p>მინიმალური პროექტი 2,500 ₾. ტელევიზორისა და საწოლის კედლებზე ერთად მოქმედებს 5% ფასდაკლება ამ მინიმუმის ფარგლებში. იატაკის მოჭიმვა, კიბე და რთული დეტალები ცალკე ფასდება.</p>'+foot+'</div><div class="page">'+masthead('მომსახურების მენიუ &nbsp; / &nbsp; 04')+'<h1>ფინიშები და მომზადება</h1>'+shortcuts([3,5,6,4])+banner('bed-v3','floor-v3')+'<h2>ალტერნატიული ფინიშები</h2>'+row('ბეტონის ეფექტი · კედელი','70 ₾/მ²')+row('მიკროცემენტი არსებულ ფილაზე · კედელი ან იატაკი','165 ₾/მ²')+'<p>ერთ ზედაპირზე აირჩიეთ ერთი ფინიში. ფილაზე მუშაობის წინ შევამოწმებთ საფუძველს.</p><h2>'+icon('plaster')+'მომზადება</h2>'+row('ფილაზე იატაკის მომზადება · სურვილისამებრ','35 ₾/მ²')+extras.map(([n,r])=>row(n,r+' ₾/მ²')).join('')+'<p>კედელსა და ჭერზე სატენის ფასი მოიცავს კუთხის პროფილების მონტაჟს. ძირითადი ლესვა ცალკეც შეგიძლიათ აირჩიოთ. მომზადებულ კედელზე ეს თანხები არ ემატება. ჰიდროიზოლაცია · მხოლოდ დამუშავებული ზონა. მაგალითი 9 მ² × '+waterRate+' ₾ = '+money(9*waterRate)+'.</p><p>დემონტაჟს არ ვასრულებთ. ჩვენი სამუშაოს ნარჩენები თავად გაგვაქვს.</p>'+foot+'</div>':
 masthead('ხარჯთაღრიცხვა &nbsp; / &nbsp; '+new Date().toLocaleDateString('en-GB'))+'<h1>თქვენი არჩევანი</h1>'+
 (quotes[0]?.scene?'<div class="quotePhoto"><span>ვიზუალიზაცია</span></div>':'')+
 quotes.map((q,i)=>'<div class="quote"><h2>'+(q.scene?String(i+1).padStart(2,'0')+' &nbsp; '+q.quantities.join(' · '):'პროექტის მინიმუმი')+'</h2>'+detail(q)+'</div>').join('')+
 '<div class="paperArea">'+$('coverage').textContent+'</div><div class="grand">'+$('totalTitle').textContent+'<b>'+$('sum').textContent+'</b></div><p>'+payText()+'</p><p>საორიენტაციო ფასი. ცვლილებებს წინასწარ შეგითანხმებთ.</p><p>'+terms+'</p>'+foot;
 const hero=$('paper').querySelector('.quotePhoto');
 if(hero)hero.style.backgroundImage='url("'+asset(quotes[0].scene)+'")';
}

function exportPaper(){
 if(location.hash==='#catalog'&&$('paper').querySelector('.page'))return;
 paper(location.hash==='#catalog',quotes);
}
window.onbeforeprint=exportPaper;
document.querySelector('.mobile a').onclick=e=>{e.preventDefault();$('total').scrollIntoView({block:'start'})};
// Save only priced items in this tab. Never store the customer's phone or images.
const cartKey='deconart-cart-v1';
function rememberCart(){
 try{sessionStorage.setItem(cartKey,JSON.stringify(saved));sessionStorage.setItem(cartKey+'-pay',String(saved.length?payment:-1))}catch{}
}
try{
 const pay=sessionStorage.getItem(cartKey+'-pay');if(/^[0-3]$/.test(pay))payment=Number(pay);
 const restored=JSON.parse(sessionStorage.getItem(cartKey)||'[]');
 for(const item of restored){
  const replacement={'bath-v7':'bath-stone8','bath-v6':'bath-stone8','bath-ceramic-v6':'bath-ceramic-v7','bath-v5':'bath-stone8','bath-ribbed':'bath-ceramic-v7','bath-v4':'bath-stone8','bath-ceramic':'bath-ceramic-v7','doors-oak':'doors-smoked'}[item.scene];
  if(typeof replacement==='string')item.scene=replacement;
 }
 const safe=v=>typeof v==='string'&&!/[<&"]/.test(v);
 if(Array.isArray(restored)&&restored.every(q=>(cardImages.includes(q.scene)||bathLooks.some(b=>b.scene===q.scene)||q.scene==='bath-ceramic-v7'||q.scene==='bath-v3')&&(q.deviceCost==null||Number.isFinite(q.deviceCost))&&safe(q.desc)&&safe(q.finish)&&
   Array.isArray(q.quantities)&&q.quantities.length&&q.quantities.every(safe)&&
   Number.isFinite(q.coverage)&&Number.isFinite(q.total)&&Array.isArray(q.lines)&&q.lines.length&&
   q.lines.every(l=>Array.isArray(l)&&safe(l[0])&&Number.isFinite(l[1]))&&
   q.total===q.lines.reduce((sum,l)=>sum+l[1],0))){
   // Keep renovation items, excluding old Smart Door quote lines and work notes.
   let waterChanged=false;
   for(const q of restored){
    const c=q.choice;
    if(!c||!validChoice(c))continue;
    const shower=c.page<=1&&c.checked[0];
    const surfaceWater=[3,5].includes(c.page)&&c.checked[7];
    if(shower||surfaceWater){
     const i=q.lines.findIndex(([name])=>shower?/^(ოთახის|ნაწილობრივი) ჰიდროიზოლაცია ·/.test(name):name.includes(' · ჰიდროიზოლაცია მასალით · '));
     if(i<0)continue;
     if(shower)c.waterArea??=waterDefault(c.size);
     const line=shower?waterLine(c.waterArea):[q.lines[i][0],Math.round(q.coverage*waterRate)];
     if(q.lines[i][0]===line[0]&&q.lines[i][1]===line[1])continue;
     q.lines[i]=line;
     q.total=q.lines.reduce((sum,l)=>sum+l[1],0);waterChanged=true;
    }
   }
   $('oldWater').hidden=!waterChanged;
   const legacy=restored.filter(q=>q.deviceCost||q.choice?.page===7);
   if(legacy.length){
    sessionStorage.setItem('deconart-before-separation',sessionStorage.getItem(cartKey));
    $('oldDevices').hidden=false;
    for(const q of legacy){
     if(q.choice?.page===7){q.lines=[];continue}
     q.lines=q.lines.filter(([label])=>!label.startsWith('Smart Door · '));
     q.total=q.lines.reduce((sum,l)=>sum+l[1],0);
     q.quantities=q.quantities.filter(n=>!n.startsWith('Smart Door · '));
     const start=q.desc.indexOf(q.finish, 'Smart Door · '.length);
     const original=start>=0?q.desc.slice(start):q.finish;
     q.desc=original.split(/ · (?:სავარაუდო ფასები|Zigbee ჰაბი|მოწყობილობების მონტაჟი|დამატებითი გაყვანილობა|კედლის გაჭრა|ლესვა და მიკროცემენტით)/)[0];
     q.partial=q.desc.includes('ცალკე შეფასებით');
     if(q.choice)delete q.choice.smart;
     delete q.deviceCost;
    }
   }
   for(const q of restored)if(q.choice&&!validChoice(q.choice))delete q.choice;
   saved=restored.filter(q=>q.lines.length&&q.choice?.page!==7&&q.scene!=='bath-v3'&&(!q.scene.startsWith('bath-')||q.tubPricing===2));
   if(saved.length!==restored.length)sessionStorage.setItem('deconart-before-tub-addon',sessionStorage.getItem(cartKey));
   if(restored.some(q=>!saved.includes(q)&&q.scene.startsWith('bath-')))$('legacyBath').hidden=false;
   if(waterChanged||legacy.length||saved.length!==restored.length)rememberCart();
 }
}catch{}
// Fetch finish photographs only after the palette is opened.
$('designPanel').addEventListener('toggle',()=>{
 if($('designPanel').open&&!$('finishes').children.length)render();
});
// Only selections travel. Never accept a price, HTML, photo or contact field.
const flags=['addTub','sageCustom','previewCeramic','askShelves','askAccent'];
const indices=['page','size','mode','finish','sage','accentView','group','plan'];
const base64url=text=>btoa(Array.from(new TextEncoder().encode(text),b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function encodeCart(){
 if(!saved.length||saved.length>32||saved.some(q=>!q.choice))throw Error();
 const data=saved.map(({choice:c})=>[
  indices.map(k=>c[k]??0),c.tone,c.counts,c.values,
  [...flags.map(k=>c[k]),...c.checked,...c.manual].map(v=>v?'1':'0').join(''),...(c.waterArea!=null?[c.waterArea]:[])
 ]);
 const code='DA1-'+base64url(JSON.stringify(data));
 decodeCart(code);
 return code;
}
function decodeCart(raw){
 const code=raw.trim().split('#quote=').pop();
 if(!/^DA1-[a-zA-Z0-9_-]{1,12000}$/.test(code))throw Error();
 const arr=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(code.slice(4).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
 if(!Array.isArray(arr)||!arr.length||arr.length>32)throw Error();
 return arr.map(item=>{
  if(!Array.isArray(item)||![5,6].includes(item.length))throw Error();
  const [numbers,tone,counts,values,bits,waterArea]=item;
  if(!Array.isArray(numbers)||numbers.length!==indices.length||!numbers.every(Number.isInteger)||
     typeof bits!=='string'||!/^[01]+$/.test(bits))throw Error();
  const c={tone,counts,values,waterArea};
  indices.forEach((k,i)=>c[k]=numbers[i]);
  flags.forEach((k,i)=>c[k]=bits[i]==='1');
  const rest=[...bits.slice(flags.length)].map(b=>b==='1');
  c.checked=rest.slice(0,checksToSave.length);c.manual=rest.slice(checksToSave.length);
  const axis=c.page===5?1:c.page===6?2:0;
  if(!validChoice(c)||c.manual.length!==custom[axis].length||c.sage<0||c.sage>2||
     ![0,1].includes(c.accentView)||!values.every(v=>/^([0-9]{1,6}([.][0-9]{1,5})?|[.][0-9]{1,5})?$/.test(v))||
     ![1,2].every(i=>/^[0-4]$/.test(values[i])))throw Error();
  return c;
 });
}
function transferValue(){
 const code=encodeCart();
 return location.protocol==='file:'?code:location.origin+location.pathname+'#quote='+code;
}
function showTransfer(){
 try{
  $('shareCode').value=transferValue();
  $('copyCode').disabled=false;
  $('transferInfo').textContent='გააზიარეთ მხოლოდ სანდო პირთან. კოდში არ შედის ნომერი, ფოტო ან გადახდის არჩევანი.';
 }catch{
  $('shareCode').value='';$('copyCode').disabled=true;
  $('transferInfo').textContent='ამ კალათისთვის გამოიყენეთ ტექსტით გაზიარება.';
 }
}
$('transferTitle').textContent=location.protocol==='file:'?'გათვლის კოდი სხვა მოწყობილობისთვის':'გათვლის ბმული';
$('transfer').ontoggle=()=>{if($('transfer').open)showTransfer()};
$('copyCode').onclick=async()=>{
 const field=$('shareCode');field.select();
 try{await navigator.clipboard.writeText(field.value);$('shareNote').textContent='დაკოპირდა.'}
 catch{$('shareNote').textContent='დააკოპირეთ მონიშნული ტექსტი.'}
};
let incomingItems=[];
function previewCart(raw){
 const keep={saved,finish,tone,sage,custom:$('sageCustom').checked,areas:[...areaValues],page};
 incomingItems=[];$('readError').textContent='';
 try{
  const choices=decodeCart(raw);
  saved=[];pending=false;editing=-1;
  for(const c of choices){
   page=c.page;changeRoom(page>=5?3:page);
   if(page>=5)setSurface(page-4);
   restoreChoice(c);render();
   if($('add').disabled||!Number.isSafeInteger(current.total)||current.total<=0)throw Error();
   incomingItems.push({...current,choice:choiceState()});
  }
 }catch{
  incomingItems=[];$('receive').open=true;
  $('readError').textContent='კოდი ვერ გაიხსნა. გადაამოწმეთ სრული კოდი. კალათა უცვლელია.';
 }finally{
  saved=keep.saved;finish=keep.finish;tone=keep.tone;sage=keep.sage;
  $('sageCustom').checked=keep.custom;areaValues.splice(0,3,...keep.areas);
  page=keep.page;pending=true;changeRoom(3);render();
 }
 if(!incomingItems.length){$('readError').scrollIntoView({block:'center'});return}
 $('incomingRows').innerHTML=incomingItems.map((q,i)=>'<details><summary>'+row((i+1)+'. '+q.quantities[0],itemAmount(q))+'</summary>'+detail(q)+'</details>').join('');
 const partial=incomingItems.some(q=>q.partial);
 const amount=cartTotal(incomingItems);
 $('incomingSum').innerHTML=(amount.minimum?row('მინიმუმამდე',money(amount.minimum)):'')+row(partial?'შუალედური ჯამი':'სულ',totalAmount(incomingItems));
 const same=incomingItems.some(q=>saved.some(old=>old.choice&&JSON.stringify(old.choice)===JSON.stringify(q.choice)));
 $('mergeHint').textContent=(same?'კალათაში უკვე არის მსგავსი სივრცე. დამატებისას ის განმეორდება. ':'')+(partial?'ცალკე შესაფასებელი სამუშაოები ჯამში არ შედის. ':'')+(saved.length?'თქვენი კალათა · '+totalAmount(saved)+' · გაერთიანებით '+totalAmount(saved.concat(incomingItems)):'');
 $('mergeQuote').hidden=!saved.length;
 $('useQuote').classList.toggle('secondary',!!saved.length);
 $('useQuote').textContent=saved.length?'ჩემი კალათის ჩანაცვლება':'კალათის გახსნა';
 $('quotePreview').showModal();
}
function importCart(merge){
 if(!incomingItems.length)return;
 undoCart=saved.length?{items:saved,payment}:null;undoItem=null;
 saved=merge?saved.concat(incomingItems):incomingItems;
 if(!merge)payment=-1;
 incomingItems=[];$('quotePreview').close();$('receive').open=false;$('incoming').value='';
 rememberCart();go('cart');
}
$('mergeQuote').onclick=()=>importCart(true);
$('useQuote').onclick=()=>importCart(false);
$('closeQuote').onclick=()=>$('quotePreview').close();
$('readCode').onclick=()=>previewCart($('incoming').value);
function cartTotal(items){
 const subtotal=items.reduce((s,q)=>s+q.total,0);
 const minimum=items.some(q=>q.byArea&&!photoQuote(q))?Math.max(0,2500-subtotal+items.filter(q=>q.visual).length*350):0;
 return {total:subtotal+minimum,minimum};
}
function measureRoom(){
 const [l,w,h,o]=['lengthM','widthM','heightM','openingsM'].map(id=>Number($(id).value));
 const round=n=>Math.round(n*10)/10;
 const areas=[round(2*(l+w)*h-o),round(l*w),round(l*w)];
 const ok=l>0&&w>0&&h>0&&o>=0&&areas.every(v=>v>0&&v<1e6);
 $('roomResult').innerHTML=ok?areas.map((n,i)=>row(surfaces[i],n+' მ²')).join(''):l&&w&&h?'გადაამოწმეთ ზომები და ღიობები.':'';
 $('useRoomArea').disabled=!ok;
 $('useRoomArea').textContent=ok?surfaces[surface]+' · '+areas[surface]+' მ² გამოყენება':'შეიყვანეთ ოთახის ზომები';
 return ok?areas[surface]:null;
}
$('roomMeasure').oninput=measureRoom;
$('useRoomArea').onclick=()=>{
 const n=measureRoom();if(!n)return;
 $('area').value=n;$('area').dispatchEvent(new Event('input',{bubbles:true}));
 $('roomMeasure').open=false;$('area').focus();
};

if(!saved.length)payment=-1;
window.addEventListener('hashchange',route);route();
