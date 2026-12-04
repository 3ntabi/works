(function(){
'use strict';
var T={
ar:{brand:'إلكتريك تاكسي',navRider:'طلب رحلة',navTrips:'رحلاتي',navAdmin:'الإدارة',whereTo:'إلى أين تريد الذهاب؟',pickup:'نقطة الانطلاق',dropoff:'الوجهة',carType:'نوع السيارة',payment:'طريقة الدفع',cash:'نقداً',wallet:'محفظة التطبيق',request:'اطلب الآن',drivers:'السائقون',allTrips:'كل الرحلات',reset:'مسح البيانات',km:'كم',min:'دقية',sp:'ل.س',dist:'المسافة',eta:'المدة',fare:'الأجرة',same:'اختر وجهة مختلفة عن نقطة الانطلاق',searching:'جارٍ البحث عن سائق...',accepted:'تم قبول طلبك',arriving:'السائق في الطريق إليك',ontrip:'أنت في الرحلة',done:'وصلت بالسلامة',cancelled:'ملغاة',cancel:'إلغاء',noTrips:'لا توجد رحلات بعد',total:'إجمالي الرحلات',revenue:'الإيرادات',online:'متاح',busy:'مشغول',battery:'البطارية',co2:'توفير CO2',kg:'كغ',driver:'السائق',confirmReset:'هل تريد مسح كل البيانات؟',econ:'اقتصادي',comfort:'مريح',family:'عائلي (6 ركاب)',seats:'مقاعد'},
en:{brand:'Electric Taxi',navRider:'Book a ride',navTrips:'My trips',navAdmin:'Admin',whereTo:'Where to?',pickup:'Pickup',dropoff:'Destination',carType:'Car type',payment:'Payment',cash:'Cash',wallet:'App wallet',request:'Request now',drivers:'Drivers',allTrips:'All trips',reset:'Reset data',km:'km',min:'min',sp:'SYP',dist:'Distance',eta:'Duration',fare:'Fare',same:'Pick a destination different from pickup',searching:'Looking for a driver...',accepted:'Your request was accepted',arriving:'Driver is on the way',ontrip:'You are on your trip',done:'You have arrived safely',cancelled:'Cancelled',cancel:'Cancel',noTrips:'No trips yet',total:'Total trips',revenue:'Revenue',online:'Available',busy:'Busy',battery:'Battery',co2:'CO2 saved',kg:'kg',driver:'Driver',confirmReset:'Clear all data?',econ:'Economy',comfort:'Comfort',family:'Family (6 seats)',seats:'seats'}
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
{id:'econ',base:8000,perKm:3500,mult:1,seats:4},
{id:'comfort',base:12000,perKm:4800,mult:1.3,seats:4},
{id:'family',base:15000,perKm:6000,mult:1.6,seats:6}
];
var DRIVERS=[
{id:1,name:'أحمد الحلبي',nameEn:'Ahmad Al-Halabi',car:'BYD E2',plate:'حلب 482913',bat:88,st:'online'},
{id:2,name:'محمد العمر',nameEn:'Mohammad Al-Omar',car:'Nissan Leaf',plate:'حلب 731204',bat:72,st:'online'},
{id:3,name:'علي ديب',nameEn:'Ali Deeb',car:'Tesla Model 3',plate:'حلب 905561',bat:95,st:'online'},
{id:4,name:'يوسف ناصر',nameEn:'Yousef Nasser',car:'Hyundai Kona EV',plate:'حلب 118847',bat:64,st:'online'}
];
var KEY='electrictaxi_v1';
var lang=localStorage.getItem('et_lang')||'ar';
var state=load();
var map,mPick,mDrop,line,mCar,timer=null,selCar='econ';
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.trips)return s}catch(e){}return{trips:[],drivers:JSON.parse(JSON.stringify(DRIVERS))}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function t(k){return T[lang][k]||k}
function $(id){return document.getElementById(id)}
function place(id){return PLACES.filter(function(p){return p.id===id})[0]}
function pname(p){return p[lang]}
function fmt(n){return Math.round(n).toLocaleString(lang==='ar'?'ar-SY':'en-US')}
function km(a,b){var R=6371,r=Math.PI/180,dLat=(b[0]-a[0])*r,dLon=(b[1]-a[1])*r;var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLon/2)*Math.sin(dLon/2);return 2*R*Math.asin(Math.sqrt(h))*1.3}
function calc(){var a=place($('pickup').value),b=place($('dropoff').value);if(!a||!b||a.id===b.id)return null;var c=CARS.filter(function(x){return x.id===selCar})[0];var d=km(a.ll,b.ll);var fare=Math.round((c.base+c.perKm*d)/500)*500;return{d:d,mins:Math.max(4,Math.round(d/0.45)),fare:fare,a:a,b:b}}
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';$('langBtn').textContent=lang==='ar'?'EN':'ع';document.querySelectorAll('[data-i18n]').forEach(function(e){e.textContent=t(e.getAttribute('data-i18n'))});fillPlaces();drawCars();estimate();renderTrips();renderAdmin();if(mPick){mPick.bindTooltip(pname(place($('pickup').value)));mDrop.bindTooltip(pname(place($('dropoff').value)))}}
function fillPlaces(){['pickup','dropoff'].forEach(function(id,i){var s=$(id),v=s.value||PLACES[i===0?0:1].id;s.innerHTML=PLACES.map(function(p){return '<option value="'+p.id+'">'+pname(p)+'</option>'}).join('');s.value=v})}
function drawCars(){var c=calc();$('cars').innerHTML=CARS.map(function(x){var p=null;var a=place($('pickup').value),b=place($('dropoff').value);if(a&&b&&a.id!==b.id){p=Math.round((x.base+x.perKm*km(a.ll,b.ll))/500)*500}return '<div class="car '+(x.id===selCar?'sel':'')+'" data-id="'+x.id+'"><div><b>'+t(x.id)+'</b><small>'+x.seats+' '+t('seats')+'</small></div><div class="p">'+(p?fmt(p)+' '+t('sp'):'')+'</div></div>'}).join('');document.querySelectorAll('.car').forEach(function(e){e.onclick=function(){selCar=e.getAttribute('data-id');drawCars();estimate()}})}
function estimate(){var c=calc(),b=$('requestBtn');if(!c){$('estimate').textContent=t('same');b.disabled=true;clearRoute();return}b.disabled=!!timer;$('estimate').innerHTML=t('dist')+': <b>'+c.d.toFixed(1)+' '+t('km')+'</b><br>'+t('eta')+': <b>'+c.mins+' '+t('min')+'</b><br>'+t('fare')+': <b>'+fmt(c.fare)+' '+t('sp')+'</b>';drawRoute(c)}
function icon(emoji){return L.divIcon({html:'<div class="pin">'+emoji+'</div>',className:'',iconSize:[30,30],iconAnchor:[15,28]})}
function clearRoute(){if(line){map.removeLayer(line);line=null}}
function drawRoute(c){clearRoute();if(!map)return;if(mPick)map.removeLayer(mPick);if(mDrop)map.removeLayer(mDrop);mPick=L.marker(c.a.ll,{icon:icon('📍')}).addTo(map);mDrop=L.marker(c.b.ll,{icon:icon('🏁')}).addTo(map);line=L.polyline([c.a.ll,c.b.ll],{color:'#0b8f5a',weight:5,dashArray:'8 8'}).addTo(map);map.fitBounds(line.getBounds(),{padding:[60,60]})}
function initMap(){map=L.map('map').setView([36.2021,37.1343],13);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map)}
function pickDriver(){var f=state.drivers.filter(function(d){return d.st==='online'});return f.length?f[Math.floor(Math.random()*f.length)]:null}
function showStatus(html,pct){var s=$('status');s.hidden=false;s.innerHTML=html+'<div class="bar"><i style="width:'+pct+'%"></i></div>'}
function request(){var c=calc();if(!c||timer)return;var trip={id:Date.now(),from:c.a.id,to:c.b.id,car:selCar,pay:$('pay').value,d:c.d,fare:c.fare,mins:c.mins,status:'searching',driver:null,time:new Date().toISOString()};state.trips.unshift(trip);save();$('requestBtn').disabled=true;showStatus(t('searching'),10);var step=0;timer=setInterval(function(){step++;var tr=state.trips.filter(function(x){return x.id===trip.id})[0];if(!tr||tr.status==='cancelled'){stop();return}
if(step===2){var d=pickDriver();if(!d){tr.status='cancelled';save();stop();showStatus(t('cancelled'),0);return}d.st='busy';tr.driver=d.id;tr.status='accepted';save();showStatus(t('accepted')+'<br>'+t('driver')+': '+(lang==='ar'?d.name:d.nameEn)+' - '+d.car+' ('+d.plate+')',35)}
if(step===4){tr.status='arriving';save();showStatus(t('arriving'),55)}
if(step===6){tr.status='ontrip';save();showStatus(t('ontrip'),80)}
if(step===9){tr.status='done';var dr=state.drivers.filter(function(x){return x.id===tr.driver})[0];if(dr){dr.st='online';dr.bat=Math.max(10,dr.bat-Math.round(tr.d*1.5))}save();showStatus('✅ '+t('done')+' - '+fmt(tr.fare)+' '+t('sp'),100);stop()}
renderTrips();renderAdmin()},1500)}
function stop(){clearInterval(timer);timer=null;estimate()}
function statusBadge(s){var m={searching:'searching',accepted:'accepted',arriving:'arriving',ontrip:'ontrip',done:'done',cancelled:'cancelled'};var cls=s==='cancelled'?'cancel':(s==='done'?'done':'');return '<span class="badge '+cls+'">'+t(m[s])+'</span>'}
function tripRow(x,admin){var a=place(x.from),b=place(x.to),d=state.drivers.filter(function(z){return z.id===x.driver})[0];var canCancel=!admin&&(x.status==='searching'||x.status==='accepted');return '<div class="row"><div><b>'+pname(a)+' → '+pname(b)+'</b><br><small>'+new Date(x.time).toLocaleString(lang==='ar'?'ar-SY':'en-GB')+(d?' | '+(lang==='ar'?d.name:d.nameEn):'')+'</small></div><div>'+fmt(x.fare)+' '+t('sp')+' '+statusBadge(x.status)+(canCancel?' <button class="ghost" style="margin:0 6px;padding:4px 10px" data-cancel="'+x.id+'">'+t('cancel')+'</button>':'')+'</div></div>'}
function renderTrips(){var h=state.trips.length?state.trips.map(function(x){return tripRow(x,false)}).join(''):'<div class="empty">'+t('noTrips')+'</div>';$('tripList').innerHTML=h;document.querySelectorAll('[data-cancel]').forEach(function(b){b.onclick=function(){var id=+b.getAttribute('data-cancel');var tr=state.trips.filter(function(x){return x.id===id})[0];if(tr){tr.status='cancelled';var d=state.drivers.filter(function(z){return z.id===tr.driver})[0];if(d)d.st='online';save();renderTrips();renderAdmin();if(timer){stop();showStatus(t('cancelled'),0)}}}})}
function renderAdmin(){var done=state.trips.filter(function(x){return x.status==='done'});var rev=done.reduce(function(s,x){return s+x.fare},0);var dist=done.reduce(function(s,x){return s+x.d},0);$('stats').innerHTML='<div class="stat"><b>'+state.trips.length+'</b>'+t('total')+'</div><div class="stat"><b>'+fmt(rev)+'</b>'+t('revenue')+' ('+t('sp')+')</div><div class="stat"><b>'+(dist*0.12).toFixed(1)+'</b>'+t('co2')+' ('+t('kg')+')</div>';$('driverList').innerHTML=state.drivers.map(function(d){return '<div class="row"><div><b>'+(lang==='ar'?d.name:d.nameEn)+'</b><br><small>'+d.car+' | '+d.plate+'</small></div><div>'+t('battery')+': '+d.bat+'% <span class="badge '+(d.st==='busy'?'done':'')+'">'+t(d.st)+'</span></div></div>'}).join('');$('adminTrips').innerHTML=state.trips.length?state.trips.map(function(x){return tripRow(x,true)}).join(''):'<div class="empty">'+t('noTrips')+'</div>'}
document.querySelectorAll('.tab').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tab').forEach(function(x){x.classList.remove('active')});document.querySelectorAll('.view').forEach(function(x){x.classList.remove('active')});b.classList.add('active');$(b.getAttribute('data-view')).classList.add('active');if(b.getAttribute('data-view')==='rider'&&map)setTimeout(function(){map.invalidateSize()},100);renderTrips();renderAdmin()}});
$('langBtn').onclick=function(){lang=lang==='ar'?'en':'ar';localStorage.setItem('et_lang',lang);applyLang()};
$('pickup').onchange=$('dropoff').onchange=function(){drawCars();estimate()};
$('requestBtn').onclick=request;
$('resetBtn').onclick=function(){if(confirm(t('confirmReset'))){localStorage.removeItem(KEY);state=load();renderTrips();renderAdmin()}};
initMap();fillPlaces();$('dropoff').value='airport';applyLang();
})();