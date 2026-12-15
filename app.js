window.__pages=[{"id":"tokyo","city":"tokyo","coord":[35.70194,139.745]},{"id":"alban","city":"tokyo","coord":[35.66295,139.745]},{"id":"ginza","city":"tokyo","coord":[35.67123,139.765]},{"id":"kita","city":"tokyo","coord":[35.74941,139.8051]},{"id":"tokiwa","city":"tokyo","coord":[35.75861,139.68972]},{"id":"osaka","city":"osaka","coord":[34.66866,135.54429]},{"id":"ad-onnuri","city":"abu-dhabi","coord":[24.44759,54.38813]},{"id":"ad-ecc","city":"abu-dhabi","coord":[24.44759,54.38813]},{"id":"ad-methodist","city":"abu-dhabi","coord":[24.44944,54.38648]},{"id":"ad-andrew","city":"abu-dhabi","coord":[24.44944,54.38648]},{"id":"dubai-korean","city":"dubai","coord":null},{"id":"dubai-trinity","city":"dubai","coord":[25.23791,55.31848]},{"id":"dubai-dodream","city":"dubai","coord":[25.23791,55.31848]},{"id":"dubai-christ","city":"dubai","coord":[25.02649,55.11434]},{"id":"rak-korean","city":"ras-al-khaimah","coord":[25.66415,55.80922]},{"id":"rak-evangelical","city":"ras-al-khaimah","coord":[25.66415,55.80922]}];
                                 
                                                                                                                                             
// A church visit recorded by year does not imply attendance at a particular service.
                                                                                                                     
                   
                                                                                      
                                                                                                                          
                                                                                       
                                                                                       
                                            
                                                                                   
 
                                                                                               
                                   
 
const reportLimit=2000
function reportMail(place           ,service       ,message       ,origin       ){
 const subject=place?'[주일성수] 정보 제보 · '+place.name[0].replace(/[\r\n]+/g,' '):'[주일성수] 교회 추가 제안'
 const context=place?[
  '교회명  '+place.name[0]+' / '+place.name[1],
  '지역  '+place.country+' · '+(regions[place.city        ]?.name[0]||place.city)+' · '+place.area[0],
  '예배처 ID  '+place.id,
  service?'선택한 주일예배  '+service+' (현지 시각)':'',
  origin?'상세 페이지  '+origin+'/#church='+place.id:''
 ].filter(Boolean):[]
 return {subject,text:[...context,place?'\n제보 내용':'교회 추가 제안',message].join('\n')}
}
function calendar(date=new Date(),zone='Asia/Tokyo'){
 const obj=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'}).formatToParts(date).map(p=>[p.type,p.value]))
 return {date:[obj.year,obj.month,obj.day].join('-'),time:obj.hour+':'+obj.minute}
}
function addDays(date       ,num       ){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+num);return d.toISOString().slice(0,10)}
function sunday(date       ){
 return /^\d{4}-\d\d-\d\d$/.test(date)&&new Date(date+'T12:00:00Z').getUTCDay()===0&&addDays(date,0)===date
}
function schedule(p                       )          {
 return [...p.services].sort((a,b)=>a.time.localeCompare(b.time))
}
// Search uses the regular Sunday schedule. Only the details page consults dated notices.
function notices(p      ,now=new Date()){
 const today=calendar(now,p.zone).date
 return Object.entries(p.special)
  .filter(([date])=>date>=today)
  .sort(([a],[b])=>a.localeCompare(b))
  .map(([date,event])=>({date,...event,services:schedule(event)}))
}
function summary(p      ,revision=1)        {
 const {notes,lines,sources,sourceLabels,address,special,...common}=p
 return {...common,services:schedule(p),revision}
}
function km(pos         ,target         ){
 const k=Math.PI/180
 const a=Math.sin(k*(target[0]-pos[0])/2)**2+Math.cos(k*pos[0])*Math.cos(k*target[0])*Math.sin(k*(target[1]-pos[1])/2)**2
 return 12742*Math.asin(Math.min(1,Math.sqrt(a)))
}
function fold(t       ){return t.normalize('NFKC').toLowerCase().replace(/[\s.·’'’-]+/g,'')}
                                                                                                                         
const clean       ={text:'',lang:'',interpret:false,family:'',period:'',quiet:false,verified:false}
function filterPlaces(rows         ,f       ,view                ='church'){
 const query=fold(f.text)
 return rows.flatMap(p=>{
  if(query&&!fold([p.id,p.native,p.city,p.venue,...(p.aliases||[]),...p.name,...p.area,...p.group,...p.station].join(' ')).includes(query))return []
  if(f.family&&p.family!==f.family||f.quiet&&!['none','optional'].includes(p.intro))return []
  if(f.verified&&!p.visits.length)return []
  const matched=p.services.filter(s=>{
   if(f.lang&&s.lang!==f.lang&&!(f.interpret&&s.tr===f.lang))return false
   if(f.verified&&view==='time'&&!p.visits.some(v=>v.time===s.time))return false
   const period=s.time<'12:00'?'am':s.time<'17:00'?'pm':'eve'
   return !f.period||period===f.period
  })
  if(!matched.length&&(p.services.length||f.lang||f.period||view==='time'))return []
  return [{...p,matched}]
 })
}
function regionContains(p      ,cell       ){
 if(!p.coord)return false
 const [a,b]=cell.split(',').map(Number)
 return Math.abs(p.coord[0]-a/10)<=0.36&&Math.abs(p.coord[1]-b/10)<=0.46
}
function mapLink(p      ,directions=false){
 if(!p.coord)return ''
 const url=new URL(directions?'https://www.google.com/maps/dir/':'https://www.google.com/maps/search/')
 url.searchParams.set('api','1')
 // A verified Google Place ID can be supplied for churches with similar names.
 const label=p.venue?.trim()||p.native.trim()||p.name[0]
 url.searchParams.set(directions?'destination':'query',label)
 if(p.googlePlaceId?.trim())url.searchParams.set(directions?'destination_place_id':'query_place_id',p.googlePlaceId.trim())
 return url.href
}

// Share the supported cities, display names and time zones between imports and the UI.
const regions={
 ae:{name:['UAE 전체','All UAE'],local:'الإمارات',country:'AE',zone:'Asia/Dubai',aliases:['UAE','AE','아랍에미리트','아랍에미레이트','아랍에미리트연합','United Arab Emirates','الإمارات العربية المتحدة']},
 'abu-dhabi':{name:['아부다비','Abu Dhabi'],local:'أبوظبي',country:'AE',zone:'Asia/Dubai',aliases:['아부다비시','ابوظبي','AUH']},
 dubai:{name:['두바이','Dubai'],local:'دبي',country:'AE',zone:'Asia/Dubai',aliases:['DXB']},
 'ras-al-khaimah':{name:['라스알카이마','Ras Al Khaimah'],local:'رأس الخيمة',country:'AE',zone:'Asia/Dubai',aliases:['RAK','라스알카이마','라스알카이마주','Ras al Khaima','راس الخيمة']},
 jp:{name:['일본 전체','All Japan'],local:'日本',country:'JP',zone:'Asia/Tokyo',aliases:['일본','Japan','JP']},
 tokyo:{name:['도쿄','Tokyo'],local:'東京',country:'JP',zone:'Asia/Tokyo',aliases:['동경']},
 osaka:{name:['오사카','Osaka'],local:'大阪',country:'JP',zone:'Asia/Tokyo',aliases:[]}
}                                                                                               
                                     
const areaKeys=Object.keys(regions)          
function areaFor(term       )               {
 const key=fold(term)
 return key?areaKeys.find(id=>{
  const r=regions[id]
  return [id,r.local,...r.name,...r.aliases].some(name=>fold(name)===key)
 }):undefined
}
function areaParams(key     ){
 const country=regions[key].country
 return {country,city:key===country.toLowerCase()?'':key}
}
const traditions                     ={
 presbyterian:['장로교','Presbyterian'],methodist:['감리교','Methodist'],baptist:['침례교','Baptist'],
 anglican:['성공회','Anglican'],united:['연합교단','United'],evangelical:['복음주의','Evangelical'],
 interdenominational:['초교파','Interdenominational']
}



// The small public index lets us choose a city's files locally, even for GPS
// or saved places, without transmitting a visitor's location or search terms.
                                                                    
function staticCities(index            ,mode                           ,saved         ,position              ){
 const cities=new Set      ()
 for(const {id,city,coord} of index){
  if(mode==='near'){
   if(!position||!coord||km(position,coord)>25)continue
  }else if(mode==='saved'){
   if(!saved.includes(id))continue
  }else if(mode==='home'||(city!==mode&&regions[city].country.toLowerCase()!==mode))continue
  cities.add(city)
 }
 return [...cities]
}
async function readStaticCity(city     ,signal             )                  {
 const response=await fetch('./data/'+city+'.json',{signal})
 if(!response.ok)throw Error('Unable to load city')
 return response.json()
}

// Lucide (ISC), see LICENSE-lucide
const icons                                                  = {"Church":[["path",{"d":"M10 9h4"}],["path",{"d":"M12 7v5"}],["path",{"d":"M14 21v-3a2 2 0 0 0-4 0v3"}],["path",{"d":"m18 9 3.52 2.147a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.999a1 1 0 0 1 .48-.854L6 9"}],["path",{"d":"M6 21V7a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 18 7v14"}]],"Search":[["path",{"d":"m21 21-4.34-4.34"}],["circle",{"cx":"11","cy":"11","r":"8"}]],"Bookmark":[["path",{"d":"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"}]],"CircleHelp":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{"d":"M12 17h.01"}]],"Globe":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{"d":"M2 12h20"}]],"Download":[["path",{"d":"M12 15V3"}],["path",{"d":"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{"d":"m7 10 5 5 5-5"}]],"ChevronsUpDown":[["path",{"d":"m7 15 5 5 5-5"}],["path",{"d":"m7 9 5-5 5 5"}]],"ChevronDown":[["path",{"d":"m6 9 6 6 6-6"}]],"ChevronLeft":[["path",{"d":"m15 18-6-6 6-6"}]],"ChevronRight":[["path",{"d":"m9 18 6-6-6-6"}]],"LocateFixed":[["line",{"x1":"2","x2":"5","y1":"12","y2":"12"}],["line",{"x1":"19","x2":"22","y1":"12","y2":"12"}],["line",{"x1":"12","x2":"12","y1":"2","y2":"5"}],["line",{"x1":"12","x2":"12","y1":"19","y2":"22"}],["circle",{"cx":"12","cy":"12","r":"7"}],["circle",{"cx":"12","cy":"12","r":"3"}]],"MapPin":[["path",{"d":"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{"cx":"12","cy":"10","r":"3"}]],"Map":[["path",{"d":"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{"d":"M15 5.764v15"}],["path",{"d":"M9 3.236v15"}]],"CalendarDays":[["path",{"d":"M8 2v4"}],["path",{"d":"M16 2v4"}],["rect",{"width":"18","height":"18","x":"3","y":"4","rx":"2"}],["path",{"d":"M3 10h18"}],["path",{"d":"M8 14h.01"}],["path",{"d":"M12 14h.01"}],["path",{"d":"M16 14h.01"}],["path",{"d":"M8 18h.01"}],["path",{"d":"M12 18h.01"}],["path",{"d":"M16 18h.01"}]],"Clock3":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 6v6h4"}]],"TrainFront":[["path",{"d":"M8 3.1V7a4 4 0 0 0 8 0V3.1"}],["path",{"d":"m9 15-1-1"}],["path",{"d":"m15 15 1-1"}],["path",{"d":"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"}],["path",{"d":"m8 19-2 3"}],["path",{"d":"m16 19 2 3"}]],"Navigation":[["polygon",{"points":"3 11 22 2 13 21 11 13 3 11"}]],"Check":[["path",{"d":"M20 6 9 17l-5-5"}]],"X":[["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],"SlidersHorizontal":[["path",{"d":"M10 5H3"}],["path",{"d":"M12 19H3"}],["path",{"d":"M14 3v4"}],["path",{"d":"M16 17v4"}],["path",{"d":"M21 12h-9"}],["path",{"d":"M21 19h-5"}],["path",{"d":"M21 5h-7"}],["path",{"d":"M8 10v4"}],["path",{"d":"M8 12H3"}]],"Languages":[["path",{"d":"m5 8 6 6"}],["path",{"d":"m4 14 6-6 2-3"}],["path",{"d":"M2 5h12"}],["path",{"d":"M7 2h1"}],["path",{"d":"m22 22-5-10-5 10"}],["path",{"d":"M14 18h6"}]],"Heart":[["path",{"d":"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"}]],"CalendarPlus":[["path",{"d":"M16 19h6"}],["path",{"d":"M16 2v4"}],["path",{"d":"M19 16v6"}],["path",{"d":"M21 12.598V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5"}],["path",{"d":"M3 10h18"}],["path",{"d":"M8 2v4"}]],"Share2":[["circle",{"cx":"18","cy":"5","r":"3"}],["circle",{"cx":"6","cy":"12","r":"3"}],["circle",{"cx":"18","cy":"19","r":"3"}],["line",{"x1":"8.59","x2":"15.42","y1":"13.51","y2":"17.49"}],["line",{"x1":"15.41","x2":"8.59","y1":"6.51","y2":"10.49"}]],"Copy":[["rect",{"width":"14","height":"14","x":"8","y":"8","rx":"2","ry":"2"}],["path",{"d":"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]],"Info":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"M12 16v-4"}],["path",{"d":"M12 8h.01"}]],"ExternalLink":[["path",{"d":"M15 3h6v6"}],["path",{"d":"M10 14 21 3"}],["path",{"d":"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]],"BookOpen":[["path",{"d":"M12 7v14"}],["path",{"d":"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]],"Building2":[["path",{"d":"M10 12h4"}],["path",{"d":"M10 8h4"}],["path",{"d":"M14 21v-3a2 2 0 0 0-4 0v3"}],["path",{"d":"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"}],["path",{"d":"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"}]],"Baby":[["path",{"d":"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"}],["path",{"d":"M15 12h.01"}],["path",{"d":"M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"}],["path",{"d":"M9 12h.01"}]],"HandCoins":[["path",{"d":"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"}],["path",{"d":"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{"d":"m2 16 6 6"}],["circle",{"cx":"16","cy":"9","r":"2.9"}],["circle",{"cx":"6","cy":"5","r":"3"}]],"UsersRound":[["path",{"d":"M18 21a8 8 0 0 0-16 0"}],["circle",{"cx":"10","cy":"8","r":"5"}],["path",{"d":"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"}]],"BadgeCheck":[["path",{"d":"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{"d":"m9 12 2 2 4-4"}]],"Menu":[["path",{"d":"M4 5h16"}],["path",{"d":"M4 12h16"}],["path",{"d":"M4 19h16"}]],"ArrowUpDown":[["path",{"d":"m21 16-4 4-4-4"}],["path",{"d":"M17 20V4"}],["path",{"d":"m3 8 4-4 4 4"}],["path",{"d":"M7 4v16"}]],"Plus":[["path",{"d":"M5 12h14"}],["path",{"d":"M12 5v14"}]],"CircleCheck":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"m9 12 2 2 4-4"}]],"TrainFrontTunnel":[["path",{"d":"M2 22V12a10 10 0 1 1 20 0v10"}],["path",{"d":"M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8"}],["path",{"d":"M10 15h.01"}],["path",{"d":"M14 15h.01"}],["path",{"d":"M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z"}],["path",{"d":"m9 19-2 3"}],["path",{"d":"m15 19 2 3"}]],"Cross":[["path",{"d":"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z"}]],"Bus":[["path",{"d":"M8 6v6"}],["path",{"d":"M15 6v6"}],["path",{"d":"M2 12h19.6"}],["path",{"d":"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"}],["circle",{"cx":"7","cy":"18","r":"2"}],["path",{"d":"M9 18h5"}],["circle",{"cx":"16","cy":"18","r":"2"}]],"DoorOpen":[["path",{"d":"M11 20H2"}],["path",{"d":"M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"}],["path",{"d":"M11 4H8a2 2 0 0 0-2 2v14"}],["path",{"d":"M14 12h.01"}],["path",{"d":"M22 20h-3"}]],"Sun":[["circle",{"cx":"12","cy":"12","r":"4"}],["path",{"d":"M12 2v2"}],["path",{"d":"M12 20v2"}],["path",{"d":"m4.93 4.93 1.41 1.41"}],["path",{"d":"m17.66 17.66 1.41 1.41"}],["path",{"d":"M2 12h2"}],["path",{"d":"M20 12h2"}],["path",{"d":"m6.34 17.66-1.41 1.41"}],["path",{"d":"m19.07 4.93-1.41 1.41"}]],"Sunset":[["path",{"d":"M12 10V2"}],["path",{"d":"m4.93 10.93 1.41 1.41"}],["path",{"d":"M2 18h2"}],["path",{"d":"M20 18h2"}],["path",{"d":"m19.07 10.93-1.41 1.41"}],["path",{"d":"M22 22H2"}],["path",{"d":"m16 6-4 4-4-4"}],["path",{"d":"M16 18a4 4 0 0 0-8 0"}]],"Compass":[["circle",{"cx":"12","cy":"12","r":"10"}],["path",{"d":"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}]],"Ellipsis":[["circle",{"cx":"12","cy":"12","r":"1"}],["circle",{"cx":"19","cy":"12","r":"1"}],["circle",{"cx":"5","cy":"12","r":"1"}]],"RotateCw":[["path",{"d":"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],["path",{"d":"M21 3v5h-5"}]],"Mail":[["path",{"d":"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"}],["rect",{"x":"2","y":"4","width":"20","height":"16","rx":"2"}]],"CalendarCheck":[["path",{"d":"M8 2v4"}],["path",{"d":"M16 2v4"}],["rect",{"width":"18","height":"18","x":"3","y":"4","rx":"2"}],["path",{"d":"M3 10h18"}],["path",{"d":"m9 16 2 2 4-4"}]],"Route":[["circle",{"cx":"6","cy":"19","r":"3"}],["path",{"d":"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"}],["circle",{"cx":"18","cy":"5","r":"3"}]],"List":[["path",{"d":"M3 5h.01"}],["path",{"d":"M3 12h.01"}],["path",{"d":"M3 19h.01"}],["path",{"d":"M8 5h13"}],["path",{"d":"M8 12h13"}],["path",{"d":"M8 19h13"}]],"Filter":[["path",{"d":"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"}]],"CheckCheck":[["path",{"d":"M18 6 7 17l-5-5"}],["path",{"d":"m22 10-7.5 7.5L13 16"}]],"Smartphone":[["rect",{"width":"14","height":"20","x":"5","y":"2","rx":"2","ry":"2"}],["path",{"d":"M12 18h.01"}]],"SquarePlus":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M8 12h8"}],["path",{"d":"M12 8v8"}]]};

                                       

// Public venue exteriors only. Congregations in the same complex share one URL.
                 
             
           
             
              
              
                
 
const venuePhotos             =[
 {
  ids:["tokyo"],
  src:"https://www.kccj.jp/upload_files/church/tokyochurch_pic0121-01-21.png",
  source:"https://www.kccj.jp/kr/church_conts.php?chihokai=&key=&keyfield=&no=15&page=1",
  credit:"在日大韓基督教会"
 },
 {
  ids:["alban"],
  src:"https://livedoor.blogimg.jp/nagacumatz/imgs/b/9/b96504d1.jpg",
  source:"https://nagacumatz.livedoor.blog/archives/28902771.html",
  credit:"nagacumatz"
 },
 {
  ids:["ginza"],
  src:"https://www.ginza.jp/wp-content/uploads/visit-architecture05_01.jpg",
  source:"https://www.ginza.jp/visit-architecture/33441",
  credit:"GINZA OFFICIAL"
 },
 {
  ids:["kita"],
  src:"https://image.jimcdn.com/app/cms/image/transf/dimension%3D10000x444%3Aformat%3Djpg%3Arotate%3D90/path/secbc21324fb24a21/image/if16cf6b8b5b35cbe/version/1649494523/image.jpg",
  source:"https://www.kitasenju1949.org/",
  credit:"北千住教会"
 },
 {
  ids:["tokiwa"],
  src:"https://cdn-ak.f.st-hatena.com/images/fotolife/o/ovanrei/20210210/20210210124554.jpg",
  source:"https://ovanrei.hatenablog.com/entry/2021/02/09/220000",
  credit:"ovanの社会科見学"
 },
 {
  ids:["osaka"],
  src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Osaka_Korean_Church_in_Japan.JPG/330px-Osaka_Korean_Church_in_Japan.JPG",
  source:"https://commons.wikimedia.org/wiki/File:Osaka_Korean_Church_in_Japan.JPG",
  credit:"Abasaa · Wikimedia Commons",
  full:"https://upload.wikimedia.org/wikipedia/commons/6/67/Osaka_Korean_Church_in_Japan.JPG"
 },
 {
  ids:["ad-onnuri","ad-ecc"],
  src:"https://img1.wsimg.com/isteam/ip/759520b7-fe14-491a-8570-b9b44c9c5720/Ev.png",
  source:"https://tec-ad.org/",
  credit:"The Evangelical Church – Abu Dhabi"
 },
 {
  ids:["ad-methodist","ad-andrew"],
  src:"https://r2-pub.csimadhyakeraladiocese.org/optm/images/ed4ec2dc-aabe-45bd-91b6-8d9461165086.jpg",
  source:"https://csimadhyakeraladiocese.org/districts/churches-abroad/",
  credit:"CSI Madhya Kerala Diocese"
 },
 {
  ids:["dubai-trinity","dubai-dodream"],
  src:"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Holy_Trinity_Church_in_Dubai.jpg/330px-Holy_Trinity_Church_in_Dubai.jpg",
  source:"https://commons.wikimedia.org/wiki/File:Holy_Trinity_Church_in_Dubai.jpg",
  credit:"ZI Jony · Wikimedia Commons",
  full:"https://upload.wikimedia.org/wikipedia/commons/b/b4/Holy_Trinity_Church_in_Dubai.jpg",
  license:"https://creativecommons.org/licenses/by-sa/4.0/"
 },
 {
  ids:["dubai-christ"],
  src:"https://static.wixstatic.com/media/9c36af_4ad8fffa98684daf94cd3ecc5ea7e361~mv2.jpg/v1/fill/w_1600%2Ch_1109%2Cal_c%2Cq_85/9c36af_4ad8fffa98684daf94cd3ecc5ea7e361~mv2.jpg",
  source:"https://www.kirchevae.com/events-1/konfirmationsgottesdienst-13-mai-um-15uhr-in-christ-church",
  credit:"Evangelische Kirche VAE"
 },
 {
  ids:["rak-korean","rak-evangelical"],
  src:"https://cpmfiles1.com/rakchurch.com/borszikphotography-012vv.jpg",
  source:"https://www.rakchurch.com/building",
  credit:"RAK Evangelical Church Center"
 }
]

const photoIndex=new Map(venuePhotos.flatMap(photo=>photo.ids.map(id=>[id,photo]         )))

function photoFor(p                                              ){
 if(!p.visible||!p.coord||p.transit==='contact')return undefined
 return photoIndex.get(p.id)
}

// Commons provides a small preview and a separate original image.
// Limit each URL to a single attempt before showing the local illustration.
function nextPhotoSource(id       ,failed       ){
 const photo=photoIndex.get(id)
 return photo?.src===failed?photo.full:undefined
}





                
                                                                                                                      
 
                        
                                    
                                   
const $=                                   (selector       )=>document.querySelector   (selector) 
const dialog=$                   ('#panel')
const app=$('#app')
const data=window.__sample,pages=window.__pages,config=window.__links||{}
function read(k       ,fallback=''){try{return localStorage.getItem('sunday:'+k)||fallback}catch{return fallback}}
function write(k       ,v       ){try{localStorage.setItem('sunday:'+k,v);return true}catch{return false}}
const url=new URL(location.href),query=url.searchParams
let english=location.pathname.startsWith('/en/')||(!location.pathname.startsWith('/ko/')&&read('lang')==='en')
const t=(ko       ,en       )=>english?en:ko
const tx=(w               )=>w[english?1:0]
const esc=(x        )=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] ))
const ico=(name       ,s=18)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+(icons[name]||[]).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const art=(name       )=>window.__art?.[name]||(pages?'./art/':'/art/')+name+'.svg'
const btn=(cmd       ,html       ,cls='',label='',extra='')=>'<button type="button" data-do="'+esc(cmd)+'" class="'+cls+'" '+(label?'aria-label="'+esc(label)+'"':'')+' '+extra+'>'+html+'</button>'
const ext=(href       ,txt       ,cls='')=>'<a target="_blank" rel="noreferrer noopener" href="'+esc(href)+'" class="'+cls+'">'+txt+'</a>'
// Keep the list card a single button. A photo in the detail view opens the
// original building image in a new tab, with the publisher linked under Sources.
function venueImage(p       ,detail=false){
 const photo=photoFor(p)
 const cls=detail?'venueImage':'drawing'
 if(!photo)return '<img class="'+cls+'" alt="" loading="lazy" src="'+art(p.id+'-church')+'">'
 const label=t('예배 건물 사진 열기','Open building photo')+' · '+(p.venue||tx(p.name))
 const img='<img class="'+cls+'" alt="" data-venue-id="'+esc(p.id)+'" loading="'+(detail?'eager':'lazy')+'" decoding="async" referrerpolicy="no-referrer" src="'+esc(photo.src)+'">'
 if(!detail)return img
 return '<a class="venueLink" rel="noopener noreferrer" target="_blank" aria-label="'+esc(label)+'" title="'+esc(label)+'" href="'+esc(photo.full||photo.src)+'">'+img+ico('ExternalLink',13)+'</a>'
}
function photoCredit(p      ){
 const photo=photoFor(p)
 if(!photo)return ''
 const label=t('건물 사진 출처','Building photo')+' · '+esc(photo.credit)
 const license=photo.license?' · '+ext(photo.license,'CC BY-SA 4.0'):''
 return '<p class="photoCredit">'+ext(photo.source,label+ico('ExternalLink',12))+license+'</p>'
}
// Image errors do not bubble. Listen during capture, including for reopened dialogs.
document.addEventListener('error',event=>{
 const img=event.target
 if(!(img instanceof HTMLImageElement)||!img.dataset.venueId)return
 const id=img.dataset.venueId
 const alternative=nextPhotoSource(id,img.src)
 if(alternative){img.src=alternative;return}
 delete img.dataset.venueId
 if(!/^[a-z0-9-]{1,40}$/.test(id))return
 const link=img.closest('.venueLink')
 if(link)link.replaceWith(img)
 img.src=art(id+'-church')
},true)
const langs                     ={ko:['한국어','Korean'],ja:['일본어','Japanese'],en:['영어','English'],unknown:['언어 미확인','Unconfirmed']}
const families=traditions
const periods                     ={am:['오전','Morning'],pm:['오후','Afternoon'],eve:['저녁','Evening']}
const otherNames                     ={home:['국가 · 도시 선택','Choose a city'],near:['내 주변','Near me'],saved:['즐겨찾기','Saved']}
const city=(key       )=>tx(regions[key        ]?.name||otherNames[key]||[key,key])
const countries=areaKeys.filter(k=>!areaParams(k).city)
const areaGroup=(k     )=>areaKeys.filter(a=>regions[a].country===regions[k].country)
const countryName=(key     )=>key==='ae'?t('아랍에미리트','United Arab Emirates'):t('일본','Japan')
const isArea=(m     )          =>Object.hasOwn(regions,m)
const areaTitle=(m     )=>{
 if(!isArea(m)||!areaParams(m).city)return city(m)
 const country=regions[m].country==='JP'?t('일본','Japan'):'UAE'
 return '<span class="countryPrefix">'+country+' <i>·</i> </span>'+city(m)
}
const order=['ad-onnuri','ad-ecc','ad-methodist','ad-andrew','dubai-korean','dubai-trinity','dubai-dodream','dubai-christ','rak-korean','rak-evangelical','tokyo','alban','ginza','kita','tokiwa','osaka']
let mode     =areaFor(query.get('city')||query.get('country')||'')||(data?'ae':'home')
let last     =mode
let geo         =null
let view                ='church',f       ={...clean},draft       ={...clean},sort='default'
let rows         =[],status='ready',version=0,current           =null,selected='',pane='',toastTimer=0,detailVersion=0
let saved         =[]
try{const a=JSON.parse(read('bookmarks','[]'));if(Array.isArray(a))saved=a.filter(i=>typeof i==='string'&&/^[a-z0-9-]+$/.test(i))}catch{}
let getController                          
let beforeInstall    =null
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();beforeInstall=e})
function notify(msg       ){const box=$('#toast');(dialog.open?dialog:document.body).appendChild(box);box.textContent=msg;box.classList.add('show');clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>box.classList.remove('show'),2600)}
function landscape(){
 if(mode==='abu-dhabi'||mode==='ras-al-khaimah')return mode
 if(isArea(mode))return regions[mode].country==='AE'?'uae':'tokyo'
 if((mode==='near'||mode==='saved')&&rows.some(p=>p.country==='AE'))return 'uae'
 return 'tokyo'
}
function shell(){
 document.documentElement.lang=english?'en':'ko'
 document.title=t('주일성수 · 교회 찾기','Sunday Away · Find a church')
 const fav=mode==='saved'
 const title=t('어디에서 예배드릴까요?','Where will you worship?')
 const logo='<svg viewBox="0 0 44 44" width="38" height="38" aria-hidden="true"><path d="M5 39V20L22 8L39 20V39H30V30A8 8 0 0 0 14 30V39Z" fill="currentColor"/><path d="M22 2V13 M17 6H27" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="22" cy="34" r="5" fill="#ee955f"/></svg>'
 const nav=btn('home',ico('Compass',19)+t('교회 찾기','Explore'),'navitem '+(!fav?'on':''))+btn('saved',ico('Bookmark')+t('즐겨찾기','Saved')+'<span id="num">'+(saved.length||'')+'</span>','navitem '+(fav?'on':''))+btn('guide',ico('CircleHelp')+t('이용 안내','Guide'),'navitem')
 app.innerHTML=`
 <header><div class="wrap top">${btn('home',logo+t('주일성수','Sunday Away'),'brand')}<nav>${nav}</nav><div class="tools">
 ${btn('language',ico('Globe',17)+t('한국어','English')+ico('ChevronDown',14),'language')}
 ${btn('install',ico('Download',17)+'<span>'+t('앱 설치','Install')+'</span>','install',t('앱 설치','Install'))}</div></div></header>
 <main>
 <section class="hero"><div class="wrap scene"><img class="land" alt="" src="${art(landscape())}">
 <div class="heading"><h1>${fav?t('즐겨찾는 교회','Saved churches'):title}</h1>
 <p>${fav?t('저장한 교회의 주일예배를 한곳에서 확인하세요.','Revisit the churches you saved.'):t('여행지 근처의 교회와 주일예배 시간을 찾아보세요.','Find churches and Sunday services on your travels.')}</p></div>
 <div class="searchbar">
 ${btn('area',ico('MapPin',21)+'<span>'+areaTitle(mode)+'</span>'+ico('ChevronDown',16),'searchpart area')}
 <label class="q">${ico('Search',20)}<input aria-label="${t('교회, 지역 또는 정류장 검색','Search church, area or stop')}" placeholder="${t('교회명, 지역, 역·정류장','Church, area or stop')}" type="search" autocomplete="off" value="${esc(f.text)}"></label>
 ${btn('near',ico('LocateFixed',19)+t('내 주변','Near me'),'primary near')}</div>
 </div></section>
 <div class="wrap content">
 <div id="filters"></div><div id="results" aria-live="polite"></div>
 <footer><div>${t('주일성수','Sunday Away')} <span>·</span> ${t('UAE · 일본 시범 서비스','UAE & Japan pilot')}</div><div>${btn('suggest',t('교회 추가 제안','Suggest a church'))}${btn('guide',t('정보 확인 기준','Our sources'))}${config.donate?ext(config.donate,t('운영 후원','Support')):''}</div></footer></div>
 </main><div class="bottom">${nav.replace('id="num"','class="phonecount"')}</div>`
 const input=$                  ('.q input')
 input.oninput=()=>{f.text=input.value; renderResults()}
 input.onkeydown=e=>{if(e.key==='Enter')doSearch(input.value)}
 renderFilters()
 renderResults()
}
function doSearch(q       ){
 const key=areaFor(q)
 if(key)choose(key)
 else if(mode==='home'&&q)openPane('area')
 else renderResults()
}
function renderFilters(){
 const chip=(kind       ,icon       ,label       ,active        )=>btn(kind,ico(icon,16)+label+ico('ChevronDown',14),'chip '+(active?'active':''))
 const more=Number(f.quiet)+Number(f.verified)+Number(f.interpret)
 $('#filters').innerHTML=`<div class="filterrow">
 <div class="chips">${chip('lang','Languages',f.lang?tx(langs[f.lang]):t('예배 언어','Language'),!!f.lang)}
 ${chip('family','Church',f.family?tx(families[f.family]):t('교파','Tradition'),!!f.family)}
 ${chip('period','Clock3',f.period?tx(periods[f.period]):t('예배 시간','Time'),!!f.period)}
 ${btn('more',ico('SlidersHorizontal',16)+t('상세 필터','More')+(more?' '+more:''),'chip '+(more?'active':''))}
 ${more||f.lang||f.period||f.family?btn('reset',ico('RotateCw',14)+t('초기화','Reset'),'reset'):''}</div>
 <div class="seg">${btn('church',ico('Church',17)+t('교회별','Churches'),view==='church'?'chosen':'')}${btn('time',ico('Clock3',17)+t('예배별','Services'),view==='time'?'chosen':'')}</div></div>`
}
function heart(id       ){
 const on=saved.includes(id)
 return btn('bookmark:'+id,ico('Bookmark',21),'heart '+(on?'marked':''),on?t('즐겨찾기 해제','Remove bookmark'):t('즐겨찾기 추가','Save church'),'aria-pressed="'+on+'"')
}
function repeatLabel(s        ){
 const names=['','첫째','둘째','셋째','넷째','다섯째']
 return s.weeks.length?t('매월 '+s.weeks.map(n=>names[n]).join('·')+' 주일','Sundays '+s.weeks.join(' & ')+' of each month'):''
}
function serviceTag(s        ){
 return '<span class="timechip"><b>'+s.time+'</b> '+(s.lang==='unknown'?t('미확인','TBC'):tx(langs[s.lang]))+(s.child?' · '+t('어린이','Kids'):'')+(s.audience?' · '+esc(tx(s.audience)):'')+(s.tr&&f.interpret?' + '+tx(langs[s.tr]):'')+(s.weeks.length?'<span class="frequency">'+t(s.weeks.join('·')+'주',repeatLabel(s))+'</span>':'')+'</span>'
}
function badge(p       ,s         ){
 const visit=p.visits.find(v=>!s||v.time===s.time)
 if(!visit)return ''
 const text=visit.year?t(visit.year+'년 방문 인증','Visited in '+visit.year):t('방문 인증','Visited')
 return '<span class="verified">'+ico('BadgeCheck',14)+text+'</span>'
}
function card(p    ,one         ){
 const ordered=one?[one]:[...p.matched].sort((a,b)=>Number(!!a.weeks.length)-Number(!!b.weeks.length))
 const weekly=ordered.filter(s=>!s.weeks.length)
 const shown=weekly.length?weekly.slice(0,2):ordered.slice(0,1)
 const extra=ordered.length-shown.length
 const rail=!p.transit||p.transit==='rail'
 const marker=rail?'TrainFront':p.transit==='bus'?'Bus':'MapPin'
 const location=esc(tx(p.station))+(rail?t('역',' Stn'):'')
 const showCity=p.country==='AE'&&mode!==p.city&&!tx(p.name).includes(city(p.city))
 const dist=p.distance!==undefined?'<span class="dist">'+p.distance.toFixed(1)+' km</span>':''
 return `<article class="card"><button type="button" class="openCard" data-do="detail:${p.id}:${one?.time.replace(':','')||''}">
 ${venueImage(p)}
 <span class="cardtext"><span class="aff"><span>${showCity?city(p.city)+' · ':''}${esc(tx(p.group))}</span>${badge(p,one)}</span>
 <strong>${esc(tx(p.name))}</strong>
 <span class="meta">${ico(marker,15)} ${location} <i>·</i> ${esc(tx(p.walk))} ${dist}</span>
 <span class="tags">${shown.map(serviceTag).join('')}${extra?'<span class="timechip">+'+extra+'</span>':''}${!ordered.length?'<span class="timechip">'+t('시간 미확인','Time unconfirmed')+'</span>':''}</span>
 </span></button>${heart(p.id)}</article>`
}
function empty(title       ,text       ,cmd       ,label       ){
 return '<div class="empty">'+ico('Church',34)+'<h3>'+title+'</h3><p>'+text+'</p>'+btn(cmd,label,'primary')+'</div>'
}
function renderResults(){
 const res=$('#results')
 if(status==='loading'){res.innerHTML='<p class="loading">'+t('예배 정보를 불러오는 중입니다…','Loading services…')+'</p>';return}
 if(status==='error'){res.innerHTML=empty(t('정보를 불러오지 못했습니다','Unable to connect'),t('인터넷 연결을 확인한 후 다시 시도해 주세요.','Check your connection and try again.'),'retry',t('다시 시도','Try again'));return}
 const txt=fold(f.text)
 const alias=areaFor(txt)
 if(mode==='home'||alias&&alias!==mode){
  const target=(c     )=>btn('choose:'+c,ico('MapPin',18)+city(c)+'<small dir="auto">'+regions[c].local+'</small>'+ico('ChevronRight',17),'place')
  const groups=countries.filter(k=>!alias||regions[k].country===regions[alias].country).map(k=>{
   const options=alias?[alias]:areaGroup(k)
   return '<section class="destination"><h3>'+countryName(k)+'</h3><div class="places">'+options.map(target).join('')+'</div></section>'
  }).join('')
  const title=txt&&!alias?t('검색할 지역 선택','Choose an area'):t('어디로 떠나세요?','Choose a city')
  res.innerHTML='<div class="rowtitle"><h2>'+title+'</h2></div>'+groups
  return
 }
 let matches=filterPlaces(rows,{...f,text:alias===mode?'':f.text},view)
 if(mode==='near')matches.sort((a,b)=>a.distance -b.distance )
 else if(sort==='name')matches.sort((a,b)=>tx(a.name).localeCompare(tx(b.name),english?'en':'ko'))
 else if(sort==='time')matches.sort((a,b)=>(a.matched[0]?.time||'99').localeCompare(b.matched[0]?.time||'99'))
 else matches.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
 const timed=matches.flatMap(p=>p.matched.map(s=>({p,s}))).sort((a,b)=>a.s.time.localeCompare(b.s.time))
 const count=view==='church'?matches.length:timed.length
 const what=view==='church'?t(rows.some(p=>p.country==='AE')?'예배처':'교회',count===1?'church':'churches'):t('예배',count===1?'service':'services')
 const title=(mode==='saved'?t('저장한','Saved'):city(mode))+'<span class="countKind"> '+what+'</span>'
 const sortLabel=sort==='name'?t('이름순','Name'):sort==='time'||view==='time'?t('시간순','Time'):t('기본순','Default')
 let html='<div class="rowtitle"><h2>'+title+' <em>'+count+'</em></h2>'+ (view==='time'||mode==='near'?'<small>'+(mode==='near'?t('직선거리','Distance'):t('현지 시각순','Local time'))+'</small>':btn('sort',ico('ArrowUpDown',15)+sortLabel,'sort'))+'</div>'
 if(mode==='near')html+='<p class="hint">'+(rows.some(p=>p.country==='AE')?t('반경 25km 이내의 예배 장소까지 직선거리입니다. 위치가 비공개인 예배처는 도시 검색에서 확인하세요.','Approximate straight-line distance to public venues within 25 km. Use city search for locations requiring contact.'):t('반경 25km 이내의 인근 역까지 직선거리입니다.','Approximate distance to nearby stations within 25 km.'))+'</p>'
 if(!count){
  if(mode==='saved'&&!saved.length)html+=empty(t('아직 저장한 교회가 없습니다','No bookmarks yet'),t('교회 옆의 책갈피를 눌러 저장하세요.','Tap a bookmark on a church to save it.'),'home',t('교회 찾기','Explore'))
  else if(!rows.length)html+=empty(t('이 지역에 등록된 교회가 없습니다','No churches listed here'),t('현재 UAE 3개 도시와 일본 2개 도시를 지원합니다.','The pilot covers three cities in the UAE and two in Japan.'),'area',t('지역 선택','Choose a city'))
  else html+=empty(t('조건에 맞는 예배가 없습니다','No matching services'),t('검색어나 필터를 바꿔 보세요.','Try a different search or filter.'),'reset',t('조건 초기화','Clear filters'))
 }else html+='<div class="cards">'+(view==='church'?matches.map(p=>card(p)):timed.map(({p,s})=>card(p,s))).join('')+'</div>'
 res.innerHTML=html+(matches.some(p=>p.matched.some(s=>s.lang==='unknown'))?'<p class="hint bottomNote">'+t('시간 옆의 ‘미확인’은 예배 언어를 확인하지 못했다는 뜻입니다.','TBC means the service language has not been confirmed.')+'</p>':'')
}
async function getJSON(path       ,signal             ){
 const response=await fetch(path,{signal})
 if(!response.ok)throw Error('Invalid response')
 return response.json()
}
async function loadList(){
 const token=++version
 getController?.abort();getController=new AbortController()
 const {signal}=getController
 if(mode==='home'||mode==='saved'&&!saved.length){rows=[];status='ready';renderResults();return}
 status='loading';renderResults()
 try{
   const cell=geo?.map(x=>Math.round(x*10)).join(',')||''
   let list         =[]
   const region=isArea(mode)?areaParams(mode):null
   if(data){
    list=data.filter(p=>p.visible&&(mode==='near'?regionContains(p,cell):mode==='saved'?saved.includes(p.id):region?.country===p.country&&(!region.city||p.city===region.city))).map(p=>summary(p))
   }else if(pages){
    const cities=staticCities(pages,mode,saved,geo)
    const groups=await Promise.all(cities.map(city=>readStaticCity(city,signal)))
    list=groups.flat().filter(p=>p.visible&&(mode!=='saved'||saved.includes(p.id)))
   }else{
    const q=new URLSearchParams()
    if(mode==='near')q.set('cell',cell)
    else if(mode==='saved')q.set('ids',saved.join(','))
    else if(region){q.set('country',region.country);if(region.city)q.set('city',region.city)}
    for(;;){
     const pack=await getJSON('/api/places?'+q,signal)
     if(token!==version)return
     list.push(...pack.rows)
     if(!pack.next)break
     q.set('after',pack.next)
    }
   }
   if(token!==version)return
   if(mode==='near'&&geo)list=list.flatMap(p=>p.coord?[{...p,distance:km(geo ,p.coord)}]:[]).filter(p=>p.distance<=25)
   rows=list;status='ready'
   if(mode==='near'||mode==='saved'){
    $                  ('.land').src=art(landscape())
   }
   renderResults()
 }catch{if(token===version){status='error';renderResults()}}
}
function syncURL(){
 const u=new URL(location.href)
 u.searchParams.delete('church')
 u.searchParams.delete('country')
 if(isArea(mode))u.searchParams.set('city',mode)
 else u.searchParams.delete('city')
 u.searchParams.delete('date')
 try{history.replaceState(null,'',u)}catch{}
}
function close(){
 if(dialog.open)dialog.close();document.body.appendChild($('#toast'))
 if(pane==='report'||pane==='preview')dialog.replaceChildren()
 dialog.className='';pane='';current=null;selected='';detailVersion++
 if(location.hash.startsWith('#church='))try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
}
function choose(c     ,term=''){
 close()
 if(mode!=='saved'&&c==='saved')last=mode
 mode=c;f.text=term;sort='default'
 if(mode!=='near')geo=null
 syncURL();shell();void loadList();window.scrollTo(0,0)
}
let geoversion=0
function locate(){
 const token=++geoversion
 if(!navigator.geolocation){notify(t('위치 사용이 불가능해요. 도시를 선택하세요.','Location unavailable. Choose a city.'));return}
 notify(t('현재 위치 확인 중…','Locating…'))
 navigator.geolocation.getCurrentPosition(pos=>{
  if(geoversion!==token)return
  geo=[pos.coords.latitude,pos.coords.longitude];choose('near')
  notify(t('가까운 순으로 표시합니다.','Sorted by distance.'))
 },()=>{
  if(geoversion!==token)return
  openPane('area');notify(t('위치 권한이 필요합니다. 도시를 직접 선택할 수 있어요.','Location unavailable. Select a city instead.'))
 },{timeout:8000,maximumAge:180000,enableHighAccuracy:false})
}
function modal(id       ,title       ,html       ,wide=false){
 pane=id
 document.body.appendChild($('#toast'))
 dialog.className=wide?'wide':''
 dialog.innerHTML='<div class="modalHead"><h2 id="dialogtitle">'+esc(title)+'</h2>'+btn('close',ico('X',22),'close',t('닫기','Close'))+'</div><div class="modalBody">'+html+'</div>'
 dialog.setAttribute('aria-labelledby','dialogtitle')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const option=(id       ,txt       ,sel        ,desc='')=>btn(id,'<span>'+esc(txt)+(desc?'<small>'+esc(desc)+'</small>':'')+'</span>'+(sel?ico('Check',20):''),'option '+(sel?'picked':''))
function openPane(id       ){
 if(id==='area'){
  const sections=countries.map(k=>'<div class="regionGroup"><div class="sheetlabel">'+countryName(k)+'</div>'+areaGroup(k).map(c=>option('choose:'+c,city(c),mode===c,c===k?'':regions[c].local+(english?'':' · '+regions[c].name[1]))).join('')+'</div>').join('')
  modal(id,t('지역 선택','Select location'),sections+btn('near',ico('LocateFixed')+t('내 주변 검색','Search nearby'),'full primary'))
 }else if(id==='language'){
  modal(id,'언어 · Language',option('ko','한국어',!english)+option('en','English',english))
 }else if(id==='sort'){
  modal(id,t('정렬 기준','Sort by'),option('order:default',t('기본순','Default'),sort==='default')+option('order:time',t('가장 이른 예배순','Earliest service'),sort==='time')+option('order:name',t('교회 이름순','Church name'),sort==='name'))
 }else if(['lang','family','period'].includes(id)){
  const key=id                            
  const values={lang:langs,period:periods,family:families}[key]
  const content=option('set:'+id+':',t('전체','All'),!f[key])+Object.keys(values).map(k=>option('set:'+id+':'+k,tx(values[k]),f[key]===k)).join('')
  modal(id,{lang:t('예배 언어','Service language'),period:t('예배 시작 시간','Start time'),family:t('교파','Tradition')}[key],content+(id==='period'?'<p class="hint">'+t('오전은 12시 전, 오후는 12~17시 전, 저녁은 17시부터입니다.','Morning before noon, afternoon 12:00–16:59, evening from 17:00.')+'</p>':''))
 }else if(id==='more'){
  const checks=[['interpret',t('선택 언어 통역 포함','Include interpretation'),t('예배 언어를 선택하면 적용됩니다.','Applies when filtering by language.')],['quiet',t('조용히 참석','No public introduction'),t('소개 없음 또는 희망자만 소개하는 교회','None or only by request')],['verified',t('운영자 방문 인증','Personally visited'),view==='church'?t('운영자가 직접 방문한 교회만 표시','Only churches visited by the editor'):t('운영자가 직접 참석한 예배만 표시','Only services attended by the editor')]]
  const form=checks.map(([k,title,sub])=>'<label class="option check"><span>'+title+'<small>'+sub+'</small></span><input type="checkbox" data-check="'+k+'" '+(draft[k           ]?'checked':'')+'></label>').join('')
  modal(id,t('상세 필터','More filters'),form+btn('apply',t('적용하기','Apply filters'),'full primary'))
 }else if(id==='install'){
  modal(id,t('홈 화면에 주일성수 추가','Install Sunday Away'),'<div class="stack"><h3>iPhone · Safari</h3><p>'+t('공유 메뉴에서 ‘홈 화면에 추가’를 선택한 뒤 ‘웹 앱으로 열기’를 켜고 추가하세요.','Use Share, Add to Home Screen, then enable Open as Web App and tap Add.')+'</p><h3>Android · Chrome</h3><p>'+t('더보기 메뉴에서 ‘설치 및 바로가기 만들기’ 또는 ‘홈 화면에 추가’를 선택하세요.','Open the Chrome menu and choose Install or Add to Home screen.')+'</p><p class="notice">'+(data?t('이 파일은 시연본입니다. 앱 설치는 HTTPS로 배포한 웹사이트에서 이용할 수 있어요.','File preview only. Installation requires the hosted HTTPS site.'):t('교회 정보와 길찾기는 인터넷 연결이 필요합니다.','Service data and directions require internet.'))+'</p></div>'+(beforeInstall?btn('prompt',t('설치하기','Install'),'full primary'):''))
 }else if(id==='guide'){
  modal(id,t('이용 안내','Guide'),'<div class="stack"><h3>'+t('시범 지역','Coverage')+'</h3><p>'+t('UAE는 아부다비·두바이·라스알카이마, 일본은 도쿄·오사카를 지원합니다. 예배 장소가 다르면 같은 교회도 따로 표시합니다. 건물 사진은 외부 사이트에서 불러옵니다. 사진이 없거나 열리지 않으면 일러스트를 표시합니다.','Coverage includes Abu Dhabi, Dubai, Ras Al Khaimah, Tokyo and Osaka. A church with multiple venues has separate listings. Building photos load from external sites. An illustration appears if a photo is unavailable.')+'</p><h3>'+t('교단과 방문 인증','Affiliation & visit status')+'</h3><p>'+t('교단과 교구 명부, 교회 공식 소개와 신앙 고백을 참고합니다. 교회 자체 안내만 있는 경우 해당 출처를 표시합니다. 교회명 옆의 연도는 운영자가 그 교회를 직접 방문한 해입니다. 예배별 인증은 직접 참석한 회차에만 표시합니다. 인증은 교리나 안전을 보증하지 않습니다.','Sources include diocesan directories and churches’ own statements. Check each listing for its sources. The year on the badge shows when an editor visited the church. A service badge marks a specific service the editor attended. Neither guarantees doctrine or safety.')+'</p><h3>'+t('거리와 시각','Distance and time')+'</h3><p>'+t('시각은 현지 기준입니다. 직선거리는 UAE는 공개 예배 장소, 일본은 인근 역 기준입니다. 예배 장소가 비공개인 곳은 도시 검색으로 찾으세요.','Times are local. Distances are measured to public venues in the UAE and nearby stations in Japan. Find contact-only venues in city search.')+'</p><h3>'+t('개인정보','Privacy')+'</h3><p>'+(pages?t('내 주변 검색은 기기에서 거리를 계산합니다. 위치 좌표와 즐겨찾기는 이 기기에서만 사용합니다.','Nearby distances are calculated on this device. Your coordinates and bookmarks stay on the device.'):t('내 주변을 선택하면 대략적인 구역으로 조회하고 정확한 위치는 기기에서만 사용합니다. 즐겨찾기는 이 기기에만 저장합니다.','Near me queries an approximate area. Exact location and bookmarks stay on this device.'))+'</p></div>'+btn('suggest',t('교회 추가 제안','Suggest a church'),'primary full'))
 }
}
function serviceRow(p      ,s        ){
 const v=p.visits.find(q=>q.time===s.time)
 const language=tx(langs[s.lang])+(s.tr?' · '+tx(langs[s.tr])+t(' 통역',' interpretation'):'')+(s.child?' · '+t('어린이','Children'):'')
 const info=(s.weeks.length?'<small>'+repeatLabel(s)+'</small>':'')+(s.label?'<small>'+esc(tx(s.label))+'</small>':'')
 const visited=v?'<small class="visitLine">'+badge(p,s)+(v.date?' '+esc(v.date):'')+' · '+esc(tx(v.items))+'</small>':''
 const field=s.fieldNote?'<small class="fieldNote"><strong>'+t('현장 확인','On site')+'</strong> '+esc(tx(s.fieldNote))+'</small>':''
 return '<div class="service '+(selected===s.time?'focus':'')+'"><b>'+s.time+(s.end?'<small> – '+s.end+'</small>':'')+'</b><span>'+language+info+visited+'</span>'+field+'</div>'
}
function detailBody(p      ){
 const active=schedule(p)
 const announcements=notices(p).map(event=>{
  const stamp=new Intl.DateTimeFormat(english?'en-US':'ko-KR',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(event.date+'T12:00:00Z'))
  const times=event.services.map(s=>s.time+(s.end?'–'+s.end:'')).join(' · ')||t('휴회','Cancelled')
  return '<p class="notice">'+esc(stamp)+' · '+esc(tx(event.label))+' '+esc(times)+' · '+ext(event.url,t('공식 공지','Notice'))+'</p>'
 }).join('')
 const names=p.sourceLabels?.map(tx)||[t('교단 명부','Directory'),t('예배 안내','Schedule'),t('교통 안내','Directions'),t('방문 안내','Visitors'),t('헌금 안내','Giving')]
 const note=(icon       ,title       ,key       )=>'<div class="note">'+ico(icon,18)+'<div><b>'+title+'</b><p>'+(p.notes[key]?esc(tx(p.notes[key])):t('미확인','Not confirmed'))+'</p></div></div>'
 const route='<p class="route">'+esc(tx(p.lines))+'</p>'
 const directions=p.coord?
  '<div class="address">'+ico('MapPin')+'<span>'+esc(p.address)+'</span>'+btn('copyAddress',ico('Copy',16),'icononly',t('주소 복사','Copy address'))+'</div>'+route+
  '<div class="actions">'+ext(mapLink(p),ico('Map',17)+t('지도 보기','View map'),'outline')+ext(mapLink(p,true),ico('Navigation',18)+t('길찾기','Directions'),'primary')+'</div>':
  route+ext(p.sources[1],ico('ExternalLink',17)+t('교회 방문 문의 안내','Visitor contact information'),'primary full')
 const old=addDays(p.checked,90)<calendar(new Date(),p.zone).date
 return `<section class="profile">${venueImage(p,true)}<div><p>${esc(p.native)}</p><span class="affiliation"><strong>${esc(tx(p.group))}</strong>${badge(p)}</span><small>${city(p.city)} · ${esc(tx(p.area))} · ${tx(families[p.family])}</small></div>${heart(p.id)}</section>
 <div class="section"><h3>${t('주일예배 시간','Sunday services')}<small>${t('현지 시각','Local time')}</small></h3>
 ${old?'<p class="notice">'+t('일정 재확인 필요 · 출발 전에 공식 안내를 확인하세요.','Schedule may be outdated. Check the official notice.')+'</p>':''}
 ${active.map(s=>serviceRow(p,s)).join('')||t('예배 시간 미확인','Service times not confirmed')}
 ${announcements}</div>
 <div class="section"><h3>${t('찾아가는 길','Getting there')}</h3>
 ${directions}</div>
 <div class="section"><h3>${t('첫 방문 안내','First visit')}</h3>
 ${note('UsersRound',t('방문자 소개','Introductions'),'hello')}${note('HandCoins',t('헌금','Offering'),'giving')}${note('Baby',t('자녀 동반','Children'),'child')}${p.notes.extra?note('Info',t('참고 사항','Please note'),'extra'):''}</div>
 <div class="section"><h3>${t('참고 자료','Sources')}<small>${t('자료 확인 ','Reviewed ')}${p.checked}</small></h3>
 <div class="links">${p.sources.map((href,i)=>ext(href,names[i]+ico('ExternalLink',13))).join('')}</div>
 ${photoCredit(p)}
 <p class="hint">${t('특별 일정과 대중교통 운행은 출발 전에 확인하세요.','Check for service and transit changes before leaving.')}</p>
 <div class="actions">${btn('share',ico('Share2',16)+t('공유 문구 복사','Copy link'),'outline')}${btn('report',ico('Mail',16)+t('정보 제보','Report an update'),'outline')}</div></div>`
}
async function detail(id       ,slot=''){
 if(!/^[a-z0-9-]{1,40}$/.test(id))return
 const token=++detailVersion;current=null;selected=slot?slot.slice(0,2)+':'+slot.slice(2):''
 modal('detail',t('교회 정보','Church details'),'<p class="hint">'+t('불러오는 중…','Loading…')+'</p>',true)
 try{
  const p                         =data?data.find(i=>i.id===id&&i.visible) :await getJSON(pages?'./data/place-'+id+'.json':'/api/places/'+id)
  if(token!==detailVersion||pane!=='detail')return
  if(!p)throw Error('missing')
  current=p
  modal('detail',tx(p.name),detailBody(p),true)
  const listRev=rows.find(r=>r.id===id)?.revision
  if(listRev&&p.revision&&listRev!==p.revision)void loadList()
 }catch{if(token===detailVersion&&pane==='detail')modal('detail',t('조회에 실패했습니다','Could not load details'),btn('detail:'+id,t('다시 시도','Try again'),'primary full'))}
}
function shareText(){
 if(!current)return ''
 const u=new URL(location.href);u.search='';u.hash='church='+current.id
 return tx(current.name)+' · '+current.address+'\n'+(data?current.sources[1]:u.href)
}
function report(place           ,service       ,initial=''){
 const title=place?t('정보 제보','Report an update'):t('교회 추가 제안','Suggest a church')
 const context=place?'<div class="reportChurch">'+ico('Church',18)+'<strong>'+esc(tx(place.name))+'</strong>'+(service?'<b>'+esc(service)+'</b>':'')+'</div>':''
 const guide=place
  ?t('예배 시간이나 장소, 교단, 첫 방문 안내 등에서 바뀌었거나 빠진 정보를 알려주세요.','Tell us about missing or changed service times, locations, affiliations or visitor information.')
  :t('교회 이름과 국가, 도시를 적어 주세요. 예배 시간이나 공식 홈페이지도 알려주시면 도움이 됩니다.','Include the church name, country and city. Service times or an official website are helpful too.')
 const example=place?t('예) 다음 주부터 예배 장소가 2층 소예배실로 바뀝니다.','Example: Starting next Sunday, the service moves to the second-floor chapel.'):t('교회 이름, 지역, 예배 시간 등','Church name, location, service times…')
 const note=pages?t('미리보기만 가능합니다. 작성한 내용은 전송되지 않습니다.','Preview only. Your message will not be sent.'):data?t('시연본에서는 메일을 보내지 않습니다.','Preview only. No email will be sent.'):t('관리자에게만 이메일로 전달됩니다.','Sent privately to the admin by email.')
 modal('report',title,'<form id="reportForm">'+context+
  '<p id="reportGuide">'+guide+'</p>'+
  '<textarea rows="5" maxlength="'+reportLimit+'" aria-label="'+t('제보 내용','Your message')+'" aria-describedby="reportGuide reportNote" placeholder="'+esc(example)+'" autocomplete="off" required></textarea>'+
  '<div class="reportMeta"><span id="reportNote">'+note+'</span><span id="reportCount"></span></div>'+
  '<p id="reportError" role="alert"></p>'+
  '<button type="submit" class="primary full">'+(pages?t('제보 미리보기','Preview message'):t('보내기','Send'))+'</button></form>')
 const form=$                 ('#reportForm')
 const input=form.querySelector('textarea') 
 const send=form.querySelector('button') 
 const count=$('#reportCount'),error=$('#reportError')
 const update=()=>{
  send.disabled=input.readOnly||!input.value.trim()
  count.textContent=input.value.length.toLocaleString('en-US')+' / '+reportLimit.toLocaleString('en-US')
  error.textContent=''
 }
 input.value=initial
 input.oninput=update
 update()
 input.focus({preventScroll:true})
 form.onsubmit=async event=>{
  event.preventDefault()
  const message=input.value.trim()
  if(send.disabled||!message)return
  if(data||pages){
   const mail=reportMail(place,service,message,pages?new URL('./',location.href).href.slice(0,-1):'')
   modal('preview',t('메일 미리보기','Email preview'),
    '<p class="hint">'+note+'</p><h3 class="reportSubject">'+esc(mail.subject)+'</h3>'+
    '<div class="reportText">'+esc(mail.text)+'</div>'+
    '<button type="button" class="outline full" id="reportEdit">'+t('내용 수정','Edit message')+'</button>')
   const edit=$('#reportEdit')
   edit.onclick=()=>report(place,service,input.value)
   edit.focus({preventScroll:true})
   return
  }
  input.readOnly=true
  send.disabled=true
  send.textContent=t('보내는 중…','Sending…')
  error.textContent=''
  const controller=new AbortController()
  const timer=window.setTimeout(()=>controller.abort(),18000)
  try{
   const response=await fetch('/api/reports',{
    method:'POST',headers:{'Content-Type':'application/json'},
    signal:controller.signal,redirect:'error',
    body:JSON.stringify({placeId:place?.id??null,service,message})
   })
   const result=await response.json()
   if(!form.isConnected)return
   if(response.ok&&result.sent===true){
    close()
    notify(t('관리자에게 제보를 보냈습니다. 감사합니다.','Your message has been sent. Thank you!'))
    return
   }
   if(result.error==='not_configured')error.textContent=t('아직 관리자 이메일이 연결되지 않아 보내지 못했습니다.','Email is not set up yet. Your message was not sent.')
   else if(response.status===429)error.textContent=t('잠시 후 다시 시도해 주세요. 1분에 최대 5건까지 보낼 수 있습니다.','Too many reports. Please try again in a minute.')
   else if(response.status===404||response.status===409)error.textContent=t('교회 정보가 변경되었습니다. 최신 정보를 확인해 주세요.','This listing changed. Please check the latest details.')
   else error.textContent=t('보내지 못했습니다. 잠시 후 다시 시도해 주세요.','Could not send. Please try again shortly.')
  }catch{
   error.textContent=t('전송 여부를 확인할 수 없습니다. 인터넷 연결을 확인해 주세요.','Unable to confirm sending. Check your connection.')
  }finally{
   clearTimeout(timer)
   input.readOnly=false
   send.disabled=false
   send.textContent=t('보내기','Send')
  }
 }
}
async function copy(text       ){
 try{await navigator.clipboard.writeText(text);notify(t('복사했습니다.','Copied.'))}catch{
  const el=document.createElement('textarea')
  el.value=text;(dialog.open?dialog:app).appendChild(el);el.select()
  if(document.execCommand('copy')){el.remove();notify(t('복사했습니다.','Copied.'))}
  else{notify(t('선택한 문구를 직접 복사해 주세요.','Copy the selected text.'))}
 }
}
function bookmark(id       ){
 if(!saved.includes(id)&&saved.length>=50){notify(t('현재 최대 50개까지 저장할 수 있습니다.','Up to 50 bookmarks in the pilot.'));return}
 saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
 const ok=write('bookmarks',JSON.stringify(saved))
 document.querySelectorAll('#num,.phonecount').forEach(el=>el.textContent=String(saved.length||''))
 document.querySelectorAll('[data-do="bookmark:'+id+'"]').forEach(el=>el.outerHTML=heart(id))
 if(mode==='saved'){rows=rows.filter(r=>saved.includes(r.id));renderResults()}
 notify(!ok?t('이 창에서만 변경됩니다.','Session only.'):saved.includes(id)?t('즐겨찾기에 추가했습니다.','Church saved.'):t('즐겨찾기에서 삭제했습니다.','Bookmark removed.'))
}
function action(key       ){
 const [cmd,v,w]=key.split(':')
 if(geoversion&&cmd!=='near')geoversion++
 switch(cmd){
  case 'close':close();return
  case 'near':close();locate();return
  case 'home':f={...clean};choose(mode==='saved'?last:mode);return
  case 'saved':f={...clean};choose('saved');return
  case 'find':doSearch(f.text);return
  case 'choose':choose(v        ,mode==='home'&&!areaFor(f.text)?f.text:'');return
  case 'retry':void loadList();return
  case 'church':case 'time':view=cmd;break
  case 'set':close();(f       )[v]=w;break
  case 'order':close();sort=v;break
  case 'apply':close();f={...draft};break
  case 'reset':f={...clean};$                  ('.q input').value='';break
  case 'ko':case 'en':close();english=cmd==='en';write('lang',cmd);shell();return
  case 'detail':void detail(v,w);return
  case 'bookmark':bookmark(v);return
  case 'report':if(current)report(current,selected);return
  case 'suggest':report(null,'');return
  case 'copyAddress':if(current)void copy(current.address);return
  case 'share':void copy(shareText());return
  case 'prompt':beforeInstall?.prompt();beforeInstall=null;close();return
  default:if(cmd==='more')draft={...f};openPane(cmd);return
 }
 renderFilters();renderResults()
}
document.addEventListener('click',e=>{
 const a=(e.target           ).closest             ('[data-do]')
 if(a)action(a.dataset.do )
 if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}
})
dialog.addEventListener('change',e=>{
 const el=e.target                    
 if(el.dataset.check)(draft       )[el.dataset.check]=el.checked
})
dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode!=='home'&&!dialog.open)void loadList()})
function start(){
 // Accept old links without carrying their date into navigation or shares.
 if(query.has('date')){url.searchParams.delete('date');try{history.replaceState(null,'',url)}catch{}}
 const hash=location.hash.match(/^#church=([a-z0-9-]+)$/)
 if(hash)mode='home'
 shell()
 if(hash)void detail(hash[1]);else void loadList()
}
start()
