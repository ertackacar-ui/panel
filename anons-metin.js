// The announcement texts, in one place: Omnichannel's Anons Formu and the form a customer fills in (anons.html) read the same file, so what the
// customer approves is what is voiced. Templates: moduller/omnichannel/anons/. The publish copies this file next to anons.html.
const EK={1:"1'i",2:"2'yi",3:"3'ü",4:"4'ü"};
const TATIL=[['yilbasi','Yılbaşı','Yeni yılınızı kutlar; sağlık, mutluluk ve huzur dileriz.','Yılbaşı tatili'],
 ['23-nisan','23 Nisan','23 Nisan Ulusal Egemenlik ve Çocuk Bayramımız kutlu olsun.','Resmî tatil'],
 ['1-mayis','1 Mayıs','1 Mayıs Emek ve Dayanışma Gününüz kutlu olsun.','Resmî tatil'],
 ['19-mayis','19 Mayıs',"19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramımız kutlu olsun.",'Resmî tatil'],
 ['15-temmuz','15 Temmuz',"15 Temmuz Demokrasi ve Millî Birlik Günü'nde şehitlerimizi rahmetle, gazilerimizi minnetle anıyoruz.",'Resmî tatil'],
 ['30-agustos','30 Ağustos','30 Ağustos Zafer Bayramımız kutlu olsun.','Resmî tatil'],
 ['29-ekim','29 Ekim','29 Ekim Cumhuriyet Bayramımız kutlu olsun.','Resmî tatil'],
 ['ramazan-bayrami','Ramazan Bayramı','Ramazan Bayramınızı kutlar, sevdiklerinizle birlikte sağlıklı ve huzurlu bir bayram dileriz.','Bayram tatili'],
 ['kurban-bayrami','Kurban Bayramı','Kurban Bayramınızı kutlar, sevdiklerinizle birlikte sağlıklı ve huzurlu bir bayram dileriz.','Bayram tatili']];
// An e-mail address is written the way İrem reads it well (owner, 31 Dec 2026, decision 911): info@onerekspertiz.com -> "info et, oner ekspertiz, nokta kom".
const EP_RE=/[\p{L}0-9._%+-]+@[\p{L}0-9-]+(?:\.[\p{L}0-9-]+)+/gu, EP_UZ={com:'kom',tr:'te re'};
function epOku(e){ const [y,a]=trKucuk(e).replace(/[çğıöşü]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'}[c])).split('@'), L=a.split('.'), k=Math.max(1,L.findIndex((x,i)=>i&&['com','net','org','gov','edu','info','biz','web','gen','tr'].includes(x)));
  const ayir=s=>s.replace(/ex(?=pert)/g,'eks').replace(/(?<=[a-z0-9]{2})(eksper(?:tiz)?|sigorta|hizmet(?:leri)?|hasar|danismanlik|muhendislik|otomotiv|santral)/g,' $1').replace(/-+/g,' tire ').replace(/_+/g,' alt çizgi ');
  return `${ayir(y).replace(/\./g,' nokta ')} et, ${L.slice(0,k).map(ayir).join(' nokta ')}, ${L.slice(k).map(x=>'nokta '+(EP_UZ[x]||x)).join(', ')}`.replace(/\s+/g,' '); }
const sesli=t=>t.replace(EP_RE,epOku);
function anSablon(v){ // v: form values -> [{k,ad,dosya,metin}]
  const E=v.sek==='eksper', H=v.oku+' hoş geldiniz.';
  // v.ilt: which contact details are read: '' both, 'wa', 'mail', or 'yok' none (decision 955: an office did not want its own phone and address read, three times)
  const W=`${v.wa} numaralı WhatsApp hattımıza`, P=`${v.mail} e-posta adresimize`, kanal={yok:'',wa:W,mail:P}[v.ilt]??`${W} veya ${P}`;
  const il=v.il||(kanal&&`Talep ve belgelerinizi ${kanal} gönderebilirsiniz.`), bil=t=>il?`Bildirimleriniz ${t} en kısa sürede size dönüş yapılacaktır.`:'';
  const son='Anlayışınız için teşekkür eder, iyi günler dileriz.';
  const kap=E?`İlk iş günü sabah saat ${v.bas}${/[eiöü][^aıoueiöü]*$/i.test(v.bas)?'den':'dan'} itibaren bize telefonla ulaşabilirsiniz. ${il} ${bil('ilk iş gününde değerlendirilerek')} ${son}`:`Talepleriniz için mesai saatlerimiz dâhilinde bize ulaşabilirsiniz. ${son}`;
  const L=[['karsilama','Karşılama',E?`${H} ${v.kay||'Görüşmelerimiz hizmet kalitesinin artırılması amacıyla kayıt altına alınmaktadır.'} ${il} ${v.tus}Operatöre bağlanmak için lütfen bekleyiniz.`:`${H} Kalite standartlarımız gereği görüşmelerimiz kayıt altına alınmaktadır. Dahili numarayı biliyorsanız lütfen tuşlayınız. ${v.tus}Operatöre bağlanmak için lütfen bekleyiniz.`]];
  if(E) L.push(['ogle-arasi','Öğle Arası',`${H} Şu anda öğle arasındayız. Öğle aramız saat ${v.ogle} arasındadır. ${il} ${bil('öğle arası sonrasında değerlendirilerek')} ${son}`]);
  L.push(['mesai-disi','Mesai Dışı',E?`${H} Şu anda mesai saatlerimizin dışındayız. ${v.bit?`Hafta içi saat ${v.bas} ile ${v.bit} arasında`:`Hafta içi sabah saat ${v.bas}${/[eiöü][^aıoueiöü]*$/i.test(v.bas)?'den':'dan'} itibaren`} bize telefonla ulaşabilirsiniz. ${il} ${bil('bir sonraki mesai başlangıcında değerlendirmeye alınarak')} ${son}`:`${H} Şu anda mesai saatlerimizin dışındayız. Mesai saatlerimiz hafta içi ${v.hi} arasındadır. Hafta sonları hizmet verilememektedir. Talepleriniz için mesai saatlerimiz dâhilinde bize ulaşabilirsiniz. ${son}`]);
  L.push(['hafta-sonu','Hafta Sonu',E?`${H} Hafta sonu tatili nedeniyle şu anda mesai saatlerimizin dışındayız. ${il} ${bil('ilk iş gününde değerlendirilerek')} ${son}`:`${H} Hafta sonu tatili nedeniyle şu anda mesai saatlerimizin dışındayız. ${kap}`]);
  L.push(['yogunluk-veya-cevapsiz','Yoğunluk / Cevapsız',`Yoğunluk sebebiyle şu anda çağrınıza yanıt veremiyoruz. Aradığınız dahililerimiz meşguldür. ${E&&(v.il||kanal)?(v.il||`Talep ve belgelerinizi ${kanal} de gönderebilirsiniz.`)+' ':''}En kısa sürede size dönüş yapılacaktır. Anlayışınız için teşekkür ederiz.`]);
  for(const [k,a,c,n] of TATIL) L.push(['tatil-'+k,a,`${H} ${c} ${n} nedeniyle şu anda mesai saatlerimizin dışındayız. ${kap}`]);
  return L.map(([k,a,m])=>({k,ad:a,dosya:`${tire(v.dosya)}-${k}.wav`,metin:(v.ham?(x=>x):sesli)(m.replace(/\s+/g,' ').trim())}));
}
const trKucuk=s=>s.toLocaleLowerCase('tr'), trBuyuk1=s=>s.charAt(0).toLocaleUpperCase('tr')+s.slice(1);
const slug=s=>trKucuk(s).replace(/[çğıöşü]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'}[c])).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''), tire=s=>String(s||'').replace(/_/g,'-');   // tire: names saved before 18 Dec 2026 carried underscores
function yonelme(ad){ const w=ad.trim(); if(!w) return ''; const sesli=(w.match(/[aeıioöuü]/gi)||['e']).pop().toLocaleLowerCase('tr');
  const a='aıou'.includes(sesli)?'a':'e', son=w.slice(-1).toLocaleLowerCase('tr');
  if(/[aeıioöuü]/.test(son)) return w+"'"+(/(si|sı|su|sü|ri|rı|ti|tı|zi|ği|ğı|ğu|ğü|ni|nı)$/i.test(w)?'n':'y')+a;
  return w+"'"+a; }
// 09:30 -> "dokuz otuz", the way an hour is read in an announcement
const SAYI=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on','on bir','on iki','on üç','on dört','on beş','on altı','on yedi','on sekiz','on dokuz','yirmi','yirmi bir','yirmi iki','yirmi üç'];
const saatYazi=t=>{ const [h,d]=String(t||'').split(':').map(Number), on=['','on','yirmi','otuz','kırk','elli'][Math.floor((d||0)/10)]||'', b=(d||0)%10; return SAYI[h]===undefined?'':[SAYI[h],on,b?SAYI[b]:''].filter(Boolean).join(' '); };
const anOkunus=(sek,f)=>!f?'':sek==='eksper'?f+(/eksper/i.test(f)?' Hizmetlerine':' Sigorta Ekspertiz Hizmetlerine'):yonelme(f);
