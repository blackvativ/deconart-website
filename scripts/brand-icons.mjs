import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
globalThis.window={};
await import('../assets/brand/icons.js');
const {icon,keys}=window.DeconIcons;
const out=process.argv[2];
if(!out)throw Error('Pass the brand book output directory');
await mkdir(path.join(out,'icons'),{recursive:true});
const labels={light:'ღია ტონი',rough:'ხორკლიანი',cart:'კალათა',card:'ბარათი',split:'ნაწილ-ნაწილ',calendar:'განვადება',phone:'ზარი',vertical:'კედელი',ceiling:'ჭერი',tv:'ტელევიზორი',shower:'საშხაპე',bath:'აბაზანა',bed:'საძინებელი',floor:'იატაკის ფართობი',plaster:'კედლის გასწორება',level:'თვითსწორება',door:'კარი',hidden:'ფარული კარი',area:'ფართობი',palette:'ფერი',wall:'სამუშაო',globe:'საიტი',home:'სახლი',material:'მასალა',work:'ხელოსნის სამუშაო',shield:'დამცავი ფენა',bank:'ბანკი',layers:'ფენები'};
let cards='';
for(const k of keys){
 const svg=icon(k).replace('class="art" aria-hidden="true"','xmlns="http://www.w3.org/2000/svg" width="36" height="36"').replace('currentColor','#3e5748').replace('class="clay"','stroke="#c56548"');
 if(!labels[k]||svg.includes('undefined'))throw Error(k);
 await writeFile(path.join(out,'icons',k+'.svg'),svg);
 cards+='<a download href="icons/'+k+'.svg">'+svg+'<b>'+labels[k]+'</b><small>'+k+'.svg ↓</small></a>';
}
await writeFile(path.join(out,'Brandbook.html'),`<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DECON ART · ხატულები</title>
<style>body{margin:0 auto;max-width:1080px;padding:4%;background:#f7f6f0;color:#2a4035;font:15px/1.6 system-ui}header{background:#243e34;border-radius:22px;padding:26px 32px;color:#fff}header small{letter-spacing:3px;color:#ffb99a}h1{margin:6px 0;font-size:clamp(22px,4vw,36px)}p{max-width:920px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:10px}a{display:grid;justify-items:center;gap:6px;text-decoration:none;color:inherit;background:#fff;border:1px solid #e2dfd6;border-radius:14px;padding:17px 3px;break-inside:avoid}a:hover{border-color:#c56548}a small{color:#984831}a b{font-size:13px}svg{width:44px;height:44px}div{display:flex;overflow:hidden;border-radius:12px;margin-top:18px}span{flex:4;background:#3e5748;padding:9px 14px;color:white;font-size:13px}span+span{flex:1;background:#c56548;color:#201912} @media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact;padding:0;font-size:12px}main{grid-template-columns:repeat(6,1fr)}a{padding:6px 1px}a b{font-size:11px}svg{width:30px;height:30px}header{padding:12px 20px}}</style>
<header><small>DECON ART &nbsp; / &nbsp; 01</small><h1>ხატულების ბრენდბუქი</h1>ერთიანი სტილი საიტისთვის, მენიუსთვის, ხარჯთაღრიცხვისა და კატალოგისთვის.</header>
<div><span>80% · #3E5748</span><span>20% · #C56548</span></div>
<p>გამოიყენეთ ეს ნაკრები Decon Art-ის ყველა მასალაში. ახალი სიმბოლო დახაზეთ 36 × 36 ბადეზე, მომრგვალებული ბოლოებითა და კუთხეებით. ძირითადი ხაზის სისქეა 1.75, აქცენტის — 2.4. მუქ ფონზე გამოიყენეთ #FFFAF0 და #FFAD89. ფერთა თანაფარდობა საორიენტაციოა.</p>
<p>ხატულაზე დაჭერით ჩამოიტვირთება SVG ფაილი. ტექსტის გარეშე გამოყენებისას ღილაკს დაუმატეთ მოქმედების სახელი.</p><main>${cards}</main></html>`);
console.log(keys.length+' SVG');
