(function(){
'use strict';
var T={
ar:{brand:'إلكتريك تاكسي',navRider:'طلب رحلة',navTrips:'رحلاتي',navAdmin:'الإدارة',whereTo:'إلى أين تريد الذهاب؟',pickup:'نقطة الانطلاق',dropoff:'الوجهة',carType:'نوع السيارة',payment:'طريقة الدفع',cash:'نقداً',wallet:'محفظة التطبيق',request:'اطلب الآن',drivers:'السائقون',allTrips:'كل الرحلات',reset:'مسح البيانات',km:'كم',min:'دقيقة',sp:'ل.س',dist:'المسافة',eta:'المدة',fare:'الأجرة',same:'اختر وجهة مختلفة عن نقطة الانطلاق',searching:'جارٍ البحث عن سائق...',accepted:'تم قبول طلبك',arriving:'السائق في الطريق إليك',ontrip:'أنت في الرحلة',done:'وصلت بالسلامة',cancelled:'ملغاة',cancel:'إلغاء',noTrips:'لا توجد رحلات بعد',total:'إجمالي الرحلات',revenue:'الإيرادات',online:'متاح',busy:'مشغول',battery:'البطارية',co2:'توفير CO2',kg:'كغ',driver:'السائق',confirmReset:'هل تريد مسح كل البيانات؟',econ:'اقتصادي',comfort:'مريح',family:'عائلي (6 ركاب)',seats:'مقاعد',promo:'كود الخصم',promoPh:'أدخل الكود',apply:'تطبيق',promoOk:'تم تطبيق الخصم',promoBad:'الكود غير صحيح',discount:'الخصم',rate:'قيّم السائق',thanks:'شكراً لتقييمك',rated:'التقييم',mapFail:'تعذر تحميل الخريطة، تحقق من الإنترنت. الطلب ما زال يعمل.',avgRating:'متوسط التقييم',newTrip:'رحلة جديدة'},
en:{brand:'Electric Taxi',navRider:'Book a ride',navTrips:'My trips',navAdmin:'Admin',whereTo:'Where to?',pickup:'Pickup',dropoff:'Destination',carType:'Car type',payment:'Payment',cash:'Cash',wallet:'App wallet',request:'Request now',drivers:'Drivers',allTrips:'All trips',reset:'Reset data',km:'km',min:'min',sp:'SYP',dist:'Distance',eta:'Duration',fare:'Fare',same:'Pick a destination different from pickup',searching:'Looking for a driver...',accepted:'Your request was accepted',arriving:'Driver is on the way',ontrip:'You are on your trip',done:'You have arrived safely',cancelled:'Cancelled',cancel:'Cancel',noTrips:'No trips yet',total:'Total trips',revenue:'Revenue',online:'Available',busy:'Busy',battery:'Battery',co2:'CO2 saved',kg:'kg',driver:'Driver',confirmReset:'Clear all data?',econ:'Economy',comfort:'Comfort',family:'Family (6 seats)',seats:'seats',promo:'Promo code',promoPh:'Enter code',apply:'Apply',promoOk:'Discount applied',promoBad:'Invalid code',discount:'Discount',rate:'Rate the driver',thanks:'Thanks for rating',rated:'Rating',mapFail:'Map failed to load, check your internet. Booking still works.',avgRating:'Average rating',newTrip:'New trip'}
};
var PLACES=[
{id:'citadel',ar:'قلعة حلب',en:'Aleppo Citadel',ll:[36.1993,37.1637]},
{id:'aziziyah',ar:'العزيزية',en:'Al-Aziziyah',ll:[36.2035,37.1370]},
{id:'shahba',ar:'الشهباء',en:'Al-Shahba',ll:[36.2150,37.1380]},
{id:'university',ar:'جامعة حلب',en:'University of Aleppo',ll:[36.2140,37.1210]},
{id:'station',ar:'محطة بغداد',en:'Baghdad Station',ll:[36.2085,37.1405]},
{id:'airport',ar:'مطار حلب الدولي',en:'Aleppo Airport',ll:[36.1807,37.2244]},
{id:'sulaymaniyah',ar:'السليمانية',en:'Al-Sulaymaniyah',ll:[36.2060,37.1480]},
{id:'hamdaniyah',ar:'الحمدانية',en:'Al-Hamdaniyah',ll:[36.1830,37.1050]}
];
var CARS=[
{id:'econ',base:8000,perKm:3500,seats:4},
{id:'comfort',base:12000,perKm:4800,seats:4},
{id:'family',base:15000,perKm:6000,seats:6}
];
var PROMOS={ALEPPO20:0.2,ELECTRIC10:0.1};
var DRIVERS=[
{id:1,name:'أحمد الحلبي',nameEn:'Ahmad Al-Halabi',car:'BYD E2',plate:'حلب 482913',bat:88,st:'online',rs:0,rn:0},
{id:2,name:'محمد العمر',nameEn:'Mohammad Al-Omar',car:'Nissan Leaf',plate:'حلب 731204',bat:72,st:'online',rs:0,rn:0},
{id:3,name:'علي ديب',nameEn:'Ali Deeb',car:'Tesla Model 3',plate:'حلب 905561',bat:95,st:'online',rs:0,rn:0},
{id:4,name:'يوسف ناصر',nameEn:'Yousef Nasser',car:'Hyundai Kona EV',plate:'حلب 118847',bat:64,st:'online',rs:0,rn:0}
];
var KEY='electrictaxi_v2';
var lang=localStorage.getItem('et_lang')||'ar';
var state=load();
var map=null,mPick=null,mDrop=null,line=null,timer=null,selCar='econ',promoCode=null;
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.trips&&s.drivers)return s}catch(e){}return{trips:[],drivers:JSON.parse(JSON.stringify(DRIVERS))}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function t(k){return (T[lang]&&T[lang][k])||k}
function $(id){return document.getElementById(id)}
function place(id){return PLACES.filter(function(p){return p.id===id})[0]}
function pname(p){return p[lang]}
function dname(d){return lang==='ar'?d.name:d.nameEn}
function fmt(n){return Math.round(n).toLocaleString(lang==='ar'?'ar-SY':'en-US')}
function kmDist(a,b){var R=6371,r=Math.PI/180,dLat=(b[0]-a[0])*r,dLon=(b[1]-a[1])*r;var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLon/2)*Math.sin(dLon/2);return 2*R*Math.asin(Math.sqrt(h))*1.3}
function fareFor(car,d){var c=CARS.filter(function(x){return x.id===car})[0];var f=Math.round((c.base+c.perKm*d)/500)*500;if(promoCode&&PROMOS[promoCode])f=Math.round(f*(1-PROMOS[promoCode])/500)*500;return f}
function calc(){var a=place($('pickup').value),b=place($('dropoff').value);if(!a||!b||a.id===b.id)return null;var d=kmDist(a.ll,b.ll);return{d:d,mins:Math.max(4,Math.round(d/0.45)),fare:fareFor(selCar,d),full:(function(){var s=promoCode;promoCode=null;var f=fareFor(selCar,d);promoCode=s;return f})(),a:a,b:b}}
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';$('langBtn').textContent=lang==='ar'?'EN':'ع';document.querySelectorAll('[data-i18n]').forEach(function(e){e.textContent=t(e.getAttribute('data-i18n'))});var pi=$('promoInput');if(pi)pi.placeholder=t('promoPh');fillPlaces();drawCars();estimate();renderTrips();renderAdmin();renderStatus()}
function fillPlaces(){['pickup','dropoff'].forEach(function(id,i){var s=$(id),v=s.value||PLACES[i===0?0:1].id;s.innerHTML=PLACES.map(function(p){return '<option value="'+p.id+'">'+pname(p)+'</option>'}).join('');s.value=v})}
function drawCars(){var a=place($('pickup').value),b=place($('dropoff').value);var ok=a&&b&&a.id!==b.id;var d=ok?kmDist(a.ll,b.ll):0;$('cars').innerHTML=CARS.map(function(x){return '<div class="car '+(x.id===selCar?'sel':'')+'" data-id="'+x.id+'"><div><b>'+t(x.id)+'</b><small>'+x.seats+' '+t('seats')+'</small></div><div class="p">'+(ok?fmt(fareFor(x.id,d))+' '+t('sp'):'')+'</div></div>'}).join('');document.querySelectorAll('.car').forEach(function(e){e.onclick=function(){selCar=e.getAttribute('data-id');drawCars();estimate()}})}
function estimate(){var c=calc(),b=$('requestBtn');if(!c){$('estimate').textContent=t('same');b.disabled=true;clearRoute();return}b.disabled=!!timer;var disc=promoCode?'<br>'+t('discount')+': <b>-'+fmt(c.full-c.fare)+' '+t('sp')+'</b>':'';$('estimate').innerHTML=t('dist')+': <b>'+c.d.toFixed(1)+' '+t('km')+'</b><br>'+t('eta')+': <b>'+c.mins+' '+t('min')+'</b>'+disc+'<br>'+t('fare')+': <b>'+fmt(c.fare)+' '+t('sp')+'</b>';drawRoute(c)}
function icon(emoji){return L.divIcon({html:'<div class="pin">'+emoji+'</div>',className:'',iconSize:[30,30],iconAnchor:[15,28]})}
function clearRoute(){if(!map)return;if(line){map.removeLayer(line);line=null}if(mPick){map.removeLayer(mPick);mPick=null}if(mDrop){map.removeLayer(mDrop);mDrop=null}}
function drawRoute(c){if(!map)return;clearRoute();mPick=L.marker(c.a.ll,{icon:icon('📍')}).addTo(map).bindTooltip(pname(c.a));mDrop=L.marker(c.b.ll,{icon:icon('🏁')}).addTo(map).bindTooltip(pname(c.b));line=L.polyline([c.a.ll,c.b.ll],{color:'#0b8f5a',weight:5,dashArray:'8 8'}).addTo(map);map.fitBounds(line.getBounds(),{padding:[60,60]})}
function initMap(){if(typeof L==='undefined'){$('map').innerHTML='<div class="empty" style="padding:40px">'+t('mapFail')+'</div>';return}try{map=L.map('map').setView([36.2021,37.1343],13);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map)}catch(e){map=null}}
function pickDriver(){var f=state.drivers.filter(function(d){return d.st==='online'});return f.length?f[Math.floor(Math.random()*f.length)]:null}
function tripById(id){return state.trips.filter(function(x){return x.id===id})[0]}
function driverById(id){return state.drivers.filter(function(x){return x.id===id})[0]}
function activeTrip(){return state.trips.filter(function(x){return ['searching','accepted','arriving','ontrip'].indexOf(x.status)>-1})[0]}
var PCT={searching:10,accepted:35,arriving:55,ontrip:80,done:100,cancelled:0};
function renderStatus(){var s=$('status'),tr=state.trips[0];if(!tr||(tr.status==='cancelled'&&!tr.showCancel)&&false){s.hidden=true;return}
if(!tr){s.hidden=true;return}
var d=driverById(tr.driver),h='';
if(tr.status==='cancelled'){h=t('cancelled')}
else if(tr.status==='done'){h='✅ '+t('done')+' - '+fmt(tr.fare)+' '+t('sp');if(!tr.rating){h+='<div class="stars"><div>'+t('rate')+'</div>'+[1,2,3,4,5].map(function(n){return '<span class="star" data-r="'+n+'">☆</span>'}).join('')+'</div>'}else{h+='<div class="stars">'+t('thanks')+' '+'★'.repeat(tr.rating)+'</div>'}h+='<button class="cta" id="newTripBtn" style="margin-top:10px">'+t('newTrip')+'</button>'}
else{h=t(tr.status);if(d&&tr.status!=='searching')h+='<br>'+t('driver')+': '+dname(d)+' - '+d.car+' ('+d.plate+')'}
s.hidden=false;s.innerHTML=h+'<div class="bar"><i style="width:'+PCT[tr.status]+'%"></i></div>';
document.querySelectorAll('.star').forEach(function(e){e.onclick=function(){rate(tr.id,+e.getAttribute('data-r'))}});
var nb=$('newTripBtn');if(nb)nb.onclick=function(){s.hidden=true;state.trips[0].dismissed=true;save();$('requestBtn').disabled=!calc()}}
function rate(id,n){var tr=tripById(id),d=tr&&driverById(tr.driver);if(!tr||tr.rating)return;tr.rating=n;if(d){d.rs=(d.rs||0)+n;d.rn=(d.rn||0)+1}save();renderStatus();renderTrips();renderAdmin()}
function request(){var c=calc();if(!c||timer||activeTrip())return;var trip={id:Date.now(),from:c.a.id,to:c.b.id,car:selCar,pay:$('pay').value,d:c.d,fare:c.fare,mins:c.mins,promo:promoCode,status:'searching',driver:null,rating:0,step:0,time:new Date().toISOString()};state.trips.unshift(trip);save();$('requestBtn').disabled=true;renderStatus();renderTrips();renderAdmin();runTrip(trip.id)}
function runTrip(id){if(timer)clearInterval(timer);$('requestBtn').disabled=true;timer=setInterval(function(){var tr=tripById(id);if(!tr||tr.status==='cancelled'||tr.status==='done'){stopTimer();return}
tr.step=(tr.step||0)+1;
if(tr.step===2){var d=pickDriver();if(!d){tr.status='cancelled';save();stopTimer();renderStatus();renderTrips();renderAdmin();return}d.st='busy';tr.driver=d.id;tr.status='accepted'}
if(tr.step===4)tr.status='arriving';
if(tr.step===6)tr.status='ontrip';
if(tr.step>=9){tr.status='done';var dr=driverById(tr.driver);if(dr){dr.st='online';dr.bat=Math.max(10,dr.bat-Math.round(tr.d*1.5))}stopTimer()}
save();renderStatus();renderTrips();renderAdmin()},1500)}
function stopTimer(){if(timer){clearInterval(timer);timer=null}var b=$('requestBtn');if(b)b.disabled=!calc()}
function statusBadge(s){var cls=s==='cancelled'?'cancel':(s==='done'?'done':'');return '<span class="badge '+cls+'">'+t(s)+'</span>'}
function stars(n){return n?' <span class="badge">'+'★'.repeat(n)+'</span>':''}
function tripRow(x,admin){var a=place(x.from),b=place(x.to),d=driverById(x.driver);var canCancel=!admin&&(x.status==='searching'||x.status==='accepted'||x.status==='arriving');return '<div class="row"><div><b>'+pname(a)+' → '+pname(b)+'</b><br><small>'+new Date(x.time).toLocaleString(lang==='ar'?'ar-SY':'en-GB')+(d?' | '+dname(d):'')+(x.promo?' | '+x.promo:'')+'</small></div><div>'+fmt(x.fare)+' '+t('sp')+' '+statusBadge(x.status)+stars(x.rating)+(canCancel?' <button class="ghost" style="margin:0 6px;padding:4px 10px" data-cancel="'+x.id+'">'+t('cancel')+'</button>':'')+'</div></div>'}
function renderTrips(){$('tripList').innerHTML=state.trips.length?state.trips.map(function(x){return tripRow(x,false)}).join(''):'<div class="empty">'+t('noTrips')+'</div>';document.querySelectorAll('[data-cancel]').forEach(function(b){b.onclick=function(){var tr=tripById(+b.getAttribute('data-cancel'));if(tr){tr.status='cancelled';var d=driverById(tr.driver);if(d)d.st='online';save();stopTimer();renderStatus();renderTrips();renderAdmin()}}})}
function renderAdmin(){var done=state.trips.filter(function(x){return x.status==='done'});var rev=done.reduce(function(s,x){return s+x.fare},0);var dist=done.reduce(function(s,x){return s+x.d},0);var rated=done.filter(function(x){return x.rating});var avg=rated.length?(rated.reduce(function(s,x){return s+x.rating},0)/rated.length).toFixed(1):'-';$('stats').innerHTML='<div class="stat"><b>'+state.trips.length+'</b>'+t('total')+'</div><div class="stat"><b>'+fmt(rev)+'</b>'+t('revenue')+' ('+t('sp')+')</div><div class="stat"><b>'+(dist*0.12).toFixed(1)+'</b>'+t('co2')+' ('+t('kg')+')</div><div class="stat"><b>'+avg+'</b>'+t('avgRating')+'</div>';$('driverList').innerHTML=state.drivers.map(function(d){var r=d.rn?(d.rs/d.rn).toFixed(1)+' ★':'-';return '<div class="row"><div><b>'+dname(d)+'</b><br><small>'+d.car+' | '+d.plate+' | '+t('rated')+': '+r+'</small></div><div>'+t('battery')+': '+d.bat+'% <span class="badge '+(d.st==='busy'?'done':'')+'">'+t(d.st)+'</span></div></div>'}).join('');$('adminTrips').innerHTML=state.trips.length?state.trips.map(function(x){return tripRow(x,true)}).join(''):'<div class="empty">'+t('noTrips')+'</div>'}
function applyPromo(){var code=($('promoInput').value||'').trim().toUpperCase(),m=$('promoMsg');if(!code){promoCode=null;m.textContent='';drawCars();estimate();return}if(PROMOS[code]){promoCode=code;m.textContent='✅ '+t('promoOk')+' ('+Math.round(PROMOS[code]*100)+'%)'}else{promoCode=null;m.textContent='❌ '+t('promoBad')}drawCars();estimate()}
document.querySelectorAll('.tab').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active')});document.querySelectorAll('.view').forEach(function(x){x.classList.remove('active')});b.classList.add('active');$(b.getAttribute('data-view')).classList.add('active');if(b.getAttribute('data-view')==='rider'&&map)setTimeout(function(){map.invalidateSize()},100);renderTrips();renderAdmin()}});
$('langBtn').onclick=function(){lang=lang==='ar'?'en':'ar';localStorage.setItem('et_lang',lang);applyLang()};
$('pickup').onchange=$('dropoff').onchange=function(){drawCars();estimate()};
$('requestBtn').onclick=request;
$('promoBtn').onclick=applyPromo;
$('resetBtn').onclick=function(){if(confirm(t('confirmReset'))){if(timer)stopTimer();localStorage.removeItem(KEY);state=load();promoCode=null;renderStatus();renderTrips();renderAdmin();estimate()}};
initMap();fillPlaces();$('dropoff').value='airport';applyLang();
var at=activeTrip();if(at){runTrip(at.id)}
})();