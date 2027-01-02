var OWNER_NUMBER="966548035751"; // WhatsApp number (country code, no +)
var WA=OWNER_NUMBER,distributorCode="",distributorMatched=false,distributorAvailableIds=[],distributorStock={};
function loadDistributor(){
 var code=new URLSearchParams(window.location.search).get("d");
 distributorCode=String(code||"").trim().toLowerCase();
 try{localStorage.removeItem("dfdistributor")}catch(e){} // clear old saved code
 if(!distributorCode)return;
 var query='*[_type == "distributor" && code == $code][0]{whatsapp, active, "available": available[]._ref, "moves": *[_type == "movement" && distributor._ref == ^._id]{type, qty, "id": item._ref}}';
 var queryParams=new URLSearchParams();
 queryParams.set("query",query);
 queryParams.set("$code",JSON.stringify(distributorCode));
 return fetch("https://39d483xv.apicdn.sanity.io/v2025-01-01/data/query/production?"+queryParams.toString())
  .then(function(response){if(!response.ok)throw new Error("Sanity distributor request failed: "+response.status);return response.json()})
  .then(function(data){
   var distributor=data&&data.result;
   if(distributor&&distributor.active===true){
    var digits=String(distributor.whatsapp||"").replace(/\D/g,"");
    if(digits)WA=digits;
    distributorMatched=true;
    distributorAvailableIds=Array.isArray(distributor.available)?distributor.available:[];
    distributorStock={};
    (Array.isArray(distributor.moves)?distributor.moves:[]).forEach(function(move){
     var qty=Number(move.qty)||0;
     if(!move.id)return;
     if(typeof distributorStock[move.id]!="number")distributorStock[move.id]=0;
     if(move.type=="transfer")distributorStock[move.id]+=qty;
     else if(move.type=="return"||move.type=="sale"||move.type=="loss")distributorStock[move.id]-=qty;
    });
    render();renderCombos();
   }
  })
  .catch(function(e){console.error(e)});
}
var distributorReady=loadDistributor();
var BASE=[
{c:"DF-AMB-101",n:"Amber Fragrance",a:"عطر العنبر",d:"Warm amber opens with a resinous glow, then settles into a smooth, golden sweetness.",bg:["#0f3a52","#0a1f30"],liq:"#e8b04a",jar:"#e9e2d0",em:"🔶",img:"DF-AMB-101 - Amber Fragrance.png"},
{c:"DF-OWR-102",n:"Oud Wood & Rose",a:"عود و ورد",d:"Smoky oud softened by velvety rose petals for a rich, balanced signature.",bg:["#6b1226","#2a0a12"],liq:"#e8a63a",jar:"#c2183a",em:"🌹",img:"DF-OWR-102 - Oud Wood & Rose.png"},
{c:"DF-SND-103",n:"Sandalwood Fragrance",a:"عطر الصندل",d:"Creamy sandalwood brings a calm, warm woodiness with a soft, comforting finish.",bg:["#b07a45","#5a3719"],liq:"#f0c874",jar:"#f2e6cf",em:"🪵",img:"DF-SND-103 - Sandalwood Fragrance.png"},
{c:"DF-OUD-104",n:"Oud Fragrance",a:"عطر العود",d:"Deep, dark oud unfolds with a polished, unmistakably royal character.",bg:["#4a2d18","#17100a"],liq:"#e6a830",jar:"#d9b35a",em:"💨",img:"DF-OUD-104 - Oud Fragrance.png"},
{c:"DF-PAT-105",n:"Luxury Patchouli",a:"باتشولي فاخر",d:"Earthy patchouli combines rich green depth with a mysterious, elegant warmth.",bg:["#3a4a2a","#141b0e"],liq:"#c9a23f",jar:"#e9e2d0",em:"🍃",img:"DF-PAT-105 - Luxury Patchouli.png"},
{c:"DF-ROS-106",n:"Luxury Rose",a:"ورد فاخر",d:"Fresh Taif-style rose petals create a graceful floral scent with a luminous finish.",bg:["#9b2a52","#3c0f23"],liq:"#f1c06b",jar:"#f3b6c8",em:"🌸",img:"DF-ROS-106 - Luxury Rose.png"},
{c:"DF-LAV-107",n:"Luxury Lavender",a:"لافندر فاخر",d:"Calming lavender blends with soft white musk for a clean, soothing everyday fragrance.",bg:["#6a4c93","#261a3d"],liq:"#e5c780",jar:"#d6c6ee",em:"💜",img:"DF-LAV-107 - Luxury Lavender.png"},
{c:"DF-JAS-108",n:"Luxury Jasmine",a:"ياسمين فاخر",d:"Bright night-blooming jasmine offers an airy floral opening with a smooth, elegant trail.",bg:["#d9c27a","#7a6422"],liq:"#f4dc8a",jar:"#fff7dd",em:"🌼",img:"DF-JAS-108 - Luxury Jasmine.png"},
{c:"DF-SAF-109",n:"Luxury Saffron",a:"زعفران فاخر",d:"Golden saffron adds a warm, spicy richness with an opulent, memorable finish.",bg:["#c0561b","#5b1d05"],liq:"#f2a93b",jar:"#f5d28a",em:"✨",img:"DF-SAF-109 - Luxury Saffron.png"},
{c:"DF-VAN-110",n:"Luxury Vanilla",a:"فانيليا فاخر",d:"Sweet vanilla feels cosy and creamy, leaving a soft scent that is easy to love.",bg:["#d8b88c","#7b5a35"],liq:"#f1d38d",jar:"#fff1d6",em:"🤍",img:"DF-VAN-110 - Luxury Vanilla.png"},
{c:"DF-BER-111",n:"Luxury Bergamot",a:"برغموت فاخر",d:"Citrus-bright bergamot lifts a smooth oud base for a fresh yet refined finish.",bg:["#4f7a3a","#1c3411"],liq:"#e8d36a",jar:"#e8f0c2",em:"🍋",img:"DF-BER-111 - Luxury Bergamot.png"}
];
var P=BASE.map(function(p){var copy={};for(var k in p)copy[k]=p[k];copy.img=p.img?"Attar images/"+p.img:"";return copy});
var C=[];
async function loadProducts(){
 try{
  var query='*[_type == "product"] | order(code asc){_id, "c": code, "n": name, "a": arabicName, "d": description, "arabicDescription": arabicDescription, price, inStock, productType, "img": image.asset->url, featured, "showcase": showcaseImage.asset->url, hideDefaultShowcase, "cat": category->{"id": _id, "n": name, "a": arabicName, "order": order}}';
  var response=await fetch("https://39d483xv.apicdn.sanity.io/v2025-01-01/data/query/production?query="+encodeURIComponent(query));
  if(!response.ok)throw new Error("Sanity request failed: "+response.status);
  var data=await response.json();
  await distributorReady;
  if(!data||!data.result||!data.result.length){render();drawCart();return}
  var products=data.result.map(function(item){
   var base=BASE.find(function(p){return p.c==item.c});
   return {_id:item._id,c:item.c,n:item.n,a:item.a||"",d:item.d||"",arabicDescription:item.arabicDescription||"",price:item.price,inStock:item.inStock!==false,productType:item.productType||"",img:item.img||(base&&base.img?"Attar images/"+base.img:""),featured:!!item.featured,showcase:item.showcase||"",hideDefault:!!item.hideDefaultShowcase,cat:item.cat||null,bg:base?base.bg:["#333","#111"],liq:base?base.liq:"#e8b04a",jar:base?base.jar:"#e9e2d0",em:base?base.em:"✨"};
  });
  P=products;buildCategoryBar();buildTypeBar();render();buildShowcase();drawCart();
 }catch(e){console.error(e);await distributorReady;render();drawCart()}
}
async function loadCombos(){
 var section=document.getElementById("combos");
 try{
  var query='*[_type == "combo"]{ _id, code, name, arabicName, description, price, originalPrice, includes, inStock, "image": image.asset->url, "showcaseImage": showcaseImage.asset->url }';
  var response=await fetch("https://39d483xv.apicdn.sanity.io/v2025-01-01/data/query/production?query="+encodeURIComponent(query));
  if(!response.ok)return;
  var data=await response.json();
  await distributorReady;
  if(!data||!data.result||!data.result.length){renderCombos();drawCart();return}
  C=data.result.map(function(item){
   return {_id:item._id,c:item.code,n:item.name,a:item.arabicName||item.name||"",d:item.description||"",price:item.price,originalPrice:item.originalPrice,includes:item.includes||"",img:item.image||"",inStock:item.inStock!==false,isCombo:true,liq:"#e8b04a",jar:"#e9e2d0",em:"✨"};
  });
  renderCombos();
  drawCart();
 }catch(e){C=[];section.hidden=true;await distributorReady;drawCart()}
}
var PRICE=10, cart={}, lang="en", activeCat="all", activeType="all";
try{cart=JSON.parse(localStorage.getItem("dfcart")||"{}")}catch(e){}
var T={ar:{n1:"المتجر",n2:"لماذا العطر",n3:"طريقة الاستخدام",cart:"السلة",tag:"عطر صلب وعطور · تأسست 2026",h1:"عطر الأناقة.<br>ثقة تشعر بها.",hp:"زيت عطري خالٍ من الكحول مع عطر صلب كريمي. بزيت الجوجوبا وزبدة الشيا ومثبتات فاخرة لرائحة تدوم طوال اليوم. 10 ريال فقط للعلبة.",shop:"تسوق المجموعة",combos:"عروض المجموعات",coll:"المجموعة",collp:"مجموعة من العطور الفاخرة للاستخدام اليومي",feat:"عطور مميزة",wh:"لماذا العطر أفضل من العطور العادية",whp:"العطر كما يجب أن يُلبس",w1t:"يدوم أطول",w1:"العطر زيت مركز بلا كحول يتبخر. يتغلغل في البشرة ويفوح من 8 إلى 12 ساعة، بينما يتلاشى البخاخ في 2 إلى 3 ساعات.",w2t:"نقي ولطيف على البشرة",w2:"خالٍ من الكحول والبارابين. زيت الجوجوبا وزبدة الشيا ترطبان البشرة.",w3t:"رائحة قريبة وراقية",w3:"يتفاعل مع حرارة جسمك ويبقى أنيقاً دون مبالغة، مناسب للعمل والصلاة والمساء.",w4t:"آمن للحمل والسفر",w4:"عطر صلب يناسب الجيب ولا ينسكب. مثالي للسفر وكهدية.",tr:"العطر البخاخ التقليدي",r1:"الأساس",r1a:"زيوت وزبدات طبيعية",r1b:"كحول 70–90%",r2:"الثبات",r3:"ملمس البشرة",r3a:"مرطب",r3b:"قد يجفف أو يهيج",r4:"السفر",r4a:"لا ينسكب، بحجم الجيب",r4b:"زجاج، تسرب، قيود الطيران",ho:"أين تضع العطر",hop:"نقاط النبض أدفأ فتفوح الرائحة بجمال",s1:"<b>المعصمان:</b> لمسة صغيرة على كل معصم دون فركهما.",s2:"<b>الرقبة وخلف الأذنين:</b> نقاط دافئة تنشر الرائحة طبيعياً.",s3:"<b>الملابس:</b> لمسة على الياقة أو الجيب لثبات أطول.",s4:"<b>العطر الصلب:</b> افرك الإصبع على العطر ودفئه ثم ضعه. استخدم الزيت لطبقة أعمق.",ft:"فن الفخامة اليومية · يدوم طويلاً · خالٍ من الكحول · زيوت طبيعية",yc:"سلتك",tot:"الإجمالي",co:"اطلب عبر واتساب"}};
T.ar.allTypes="كل الأنواع";T.ar.typeAttar="زيت عطري";T.ar.typeSolid="عطر صلب";T.ar.typePerfume="عطر";T.ar.noProducts="لا توجد منتجات في هذا الاختيار";
function escapeHtml(value){return String(value==null?"":value).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function stockLimit(p){if(distributorMatched&&Object.prototype.hasOwnProperty.call(distributorStock,p._id))return Math.max(0,distributorStock[p._id]);return Infinity}
function isOutOfStock(p){if(p.inStock===false)return true;if(!distributorMatched)return false;return !(distributorStock[p._id]>0)}
function isHidden(p){return false}
function art(p){var l=p.liq,j=p.jar,id=String(p.c||"").replace(/[^a-zA-Z0-9_-]/g,"")||"product";return '<svg viewBox="0 0 260 230"><defs><linearGradient id="g'+id+'" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
'<rect x="150" y="150" width="90" height="62" rx="10" fill="'+j+'"/><rect x="146" y="140" width="98" height="20" rx="8" fill="'+j+'" stroke="#0003"/><circle cx="195" cy="182" r="17" fill="#fff" opacity=".85"/><circle cx="195" cy="182" r="9" fill="#d4af5f"/>'+
'<rect x="55" y="62" width="62" height="150" rx="10" fill="'+l+'" opacity=".95"/><rect x="55" y="62" width="62" height="150" rx="10" fill="url(#g'+id+')"/><rect x="55" y="112" width="62" height="64" fill="#0a0a0a"/><circle cx="86" cy="130" r="9" fill="#d4af5f"/><rect x="66" y="146" width="40" height="3" fill="#d4af5f"/><rect x="70" y="154" width="32" height="2" fill="#d4af5f" opacity=".6"/>'+
'<rect x="70" y="30" width="32" height="34" rx="6" fill="#ffffff" opacity=".55"/><rect x="80" y="14" width="12" height="18" rx="3" fill="#fff" opacity=".7"/></svg>'}
function card(p){
 var displayName=lang=="ar"?(p.a||p.n):p.n;
 var visual=p.img?'<img src="'+escapeHtml(p.img)+'" alt="'+escapeHtml(displayName)+'" width="1200" height="1600" loading="lazy">':'<span class="em" style="top:30%;inset-inline-start:12%">'+escapeHtml(p.em||"✨")+'</span><span class="em" style="top:55%;inset-inline-end:10%;font-size:22px">'+escapeHtml(p.em||"✨")+'</span>'+art(p);
 var price=p.price!=null?p.price:PRICE,soldOut=isOutOfStock(p),stock=stockLimit(p),stockMarkup=distributorMatched&&Number.isFinite(stock)&&stock>0?'<small class="stock-left">'+(lang=="ar"?"المتبقي: ":"Stock Left: ")+escapeHtml(stock)+'</small>':"",details="",priceMarkup='<div class="price">'+escapeHtml(price)+' <span>SAR</span></div>';
 if(p.isCombo){
  details='<span class="combo-badge">'+(lang=="ar"?"مجموعة":"COMBO")+'</span>'+(p.includes?'<div class="combo-includes">'+(lang=="ar"?"يتضمن: ":"Includes: ")+escapeHtml(p.includes)+'</div>':"");
  if(p.originalPrice!=null&&p.originalPrice>price){
   var saving=p.originalPrice-price;
   priceMarkup='<div class="combo-pricing"><del>'+escapeHtml(p.originalPrice)+' SAR</del><strong class="price">'+escapeHtml(price)+' <span>SAR</span></strong><span class="combo-saving">'+(lang=="ar"?"وفر ":"Save ")+escapeHtml(saving)+(lang=="ar"?" ر.س":" SAR")+'</span></div>';
  }
 }
 return '<div class="card'+(soldOut?" out-of-stock":"")+'"><div class="art"><span class="code">'+escapeHtml(p.c)+'</span>'+visual+'</div><div class="info"><h3 dir="auto">'+escapeHtml(displayName)+'</h3>'+details+'<small class="product-description"></small><div class="buy">'+priceMarkup+'<div class="buy-action"><button class="btn" data-add="'+escapeHtml(p.c)+'"'+(soldOut?" disabled":"")+'>'+(soldOut?(lang=="ar"?"نفد المخزون":"Out of Stock"):(lang=="ar"?"أضف للسلة":"Add to Cart"))+'</button>'+stockMarkup+'</div></div></div></div>'
}
function setDescriptions(container,items){
 container.querySelectorAll(".product-description").forEach(function(description,index){
  var product=items[index],arabic=lang=="ar"&&typeof product.arabicDescription=="string"&&product.arabicDescription.trim();
  description.textContent=arabic?product.arabicDescription:product.d||"";
  if(arabic){description.dir="rtl";description.lang="ar"}
 });
}
function buildCategoryBar(){
 var bar=document.getElementById("catBar"),categories=[],seen={};
 P.forEach(function(p){
  if(p.cat&&p.cat.id&&!seen[p.cat.id]){seen[p.cat.id]=true;categories.push(p.cat)}
 });
 categories.sort(function(a,b){
  var orderA=Number(a.order)||0,orderB=Number(b.order)||0;
  return orderA-orderB||String(a.n||"").localeCompare(String(b.n||""));
 });
 if(!categories.some(function(cat){return cat.id===activeCat}))activeCat="all";
 bar.textContent="";
 if(!categories.length){bar.style.display="none";return}
 bar.style.display="flex";
 function addButton(id,label){
  var button=document.createElement("button");
  button.type="button";
  button.dir=lang=="ar"?"auto":"ltr";
  button.textContent=label;
  button.className=activeCat===id?"is-active":"";
  button.setAttribute("aria-pressed",activeCat===id?"true":"false");
  button.addEventListener("click",function(){
   activeCat=id;
   buildCategoryBar();
   render();
  });
  bar.appendChild(button);
 }
 addButton("all",lang=="ar"?"الكل":"All");
 categories.forEach(function(cat){
  addButton(cat.id,lang=="ar"&&cat.a?cat.a:cat.n);
 });
}
function render(){
 var list=P.filter(function(p){return !isHidden(p)&&(activeCat=="all"||p.cat&&p.cat.id===activeCat)&&(activeType=="all"||p.productType===activeType)});
 list.sort(function(a,b){return isOutOfStock(a)-isOutOfStock(b)});
 var grid=document.getElementById("grid");
 grid.innerHTML=list.length?list.map(card).join(""):'<p class="empty-message">'+(lang=="ar"?T.ar.noProducts:"No products in this selection")+'</p>';
 setDescriptions(grid,list);
}
function buildTypeBar(){
 var bar=document.getElementById("typeBar");
 if(!P.some(function(p){return p.productType})){bar.textContent="";bar.style.display="none";activeType="all";return}
 if(activeType!="all"&&!P.some(function(p){return p.productType===activeType}))activeType="all";
 bar.textContent="";
 bar.style.display="flex";
 function addButton(type,label){
  var button=document.createElement("button");
  button.type="button";
  button.dir=lang=="ar"?"auto":"ltr";
  button.setAttribute("data-type",type);
  button.textContent=label;
  button.className=activeType===type?"is-active":"";
  button.setAttribute("aria-pressed",activeType===type?"true":"false");
  button.addEventListener("click",function(){
   activeType=button.dataset.type;
   buildTypeBar();
   render();
  });
  bar.appendChild(button);
 }
 addButton("all",lang=="ar"?T.ar.allTypes:"All types");
 addButton("attar",lang=="ar"?T.ar.typeAttar:"Attar Oil");
 addButton("solid",lang=="ar"?T.ar.typeSolid:"Solid Perfume");
 addButton("perfume",lang=="ar"?T.ar.typePerfume:"Perfume");
}
function renderCombos(){
 var section=document.getElementById("combos");
 var combos=C.filter(function(p){return !isHidden(p)});
 var sortedCombos=combos.slice();
 sortedCombos.sort(function(a,b){return isOutOfStock(a)-isOutOfStock(b)});
 var grid=document.getElementById("comboGrid");
 grid.innerHTML=sortedCombos.map(card).join("");
 setDescriptions(grid,sortedCombos);
 section.hidden=!combos.length;
}
function findItem(code){
 var product=P.find(function(item){return item.c==code}),combo=C.find(function(item){return item.c==code});
 if(product&&combo)console.warn("Duplicate product/combo code: "+code);
 return product||combo;
}
function save(){try{localStorage.setItem("dfcart",JSON.stringify(cart))}catch(e){}}
function drawCart(){
 var h="",n=0,t=0;
 Object.keys(cart).forEach(function(c){var p=findItem(c);if(!p||isOutOfStock(p)){delete cart[c];return}var q=Math.min(cart[c],stockLimit(p));cart[c]=q;var price=p.price!=null ? p.price : PRICE;n+=q;t+=q*price;
 h+='<div class="it"><div class="n" dir="auto">'+escapeHtml(lang=="ar"?(p.a||p.n):p.n)+'<br><small>'+escapeHtml(c)+'</small></div><div class="q"><button data-m="'+escapeHtml(c)+'">−</button>'+escapeHtml(q)+'<button data-p="'+escapeHtml(c)+'">+</button></div><b>'+q*price+' SAR</b></div>'});
 document.getElementById("items").innerHTML=h||'<p style="color:var(--mute);padding:30px 0;text-align:center">'+(lang=="ar"?"السلة فارغة":"Your cart is empty")+'</p>';
 document.getElementById("cnt").textContent=n;document.getElementById("total").textContent=t+" SAR";save();
}
function toast(m){var e=document.getElementById("toast");e.textContent=m;e.classList.add("show");setTimeout(function(){e.classList.remove("show")},1400)}
function openCart(o){document.getElementById("drawer").classList.toggle("open",o);document.getElementById("shade").style.display=o?"block":"none"}
var showcaseIndex=0,showcaseTimer;
function showShowcase(index){
 var slides=document.querySelectorAll(".showcase-slide"),dots=document.querySelectorAll(".showcase-dot");
 showcaseIndex=(index+slides.length)%slides.length;
 slides.forEach(function(slide,i){slide.classList.toggle("is-active",i==showcaseIndex)});
 dots.forEach(function(dot,i){dot.classList.toggle("is-active",i==showcaseIndex);dot.setAttribute("aria-current",i==showcaseIndex?"true":"false")});
}
function startShowcaseTimer(){
 clearInterval(showcaseTimer);
 showcaseTimer=setInterval(function(){showShowcase(showcaseIndex+1)},5000);
}
var DEFAULT_SHOWCASE=[
 {c:"DF-AMB-101",src:"Showcasing attar/DF-AMB-101-showcase.jpg",alt:"Amber Fragrance showcase"},
 {c:"DF-OUD-104",src:"Showcasing attar/DF-OUD-104-showcase.jpg",alt:"Oud Fragrance showcase"},
 {c:"DF-ROS-106",src:"Showcasing attar/DF-ROS-106-showcase.jpg",alt:"Luxury Rose showcase"},
 {c:"DF-SND-103",src:"Showcasing attar/DF-SND-103-showcase.jpg",alt:"Sandalwood Fragrance showcase"}
];

function buildShowcase(){
 var section=document.querySelector(".showcase");
 var track=document.querySelector(".showcase-track");
 var dotsBox=document.querySelector(".showcase-dots");
 if(!section||!track||!dotsBox) return;
 var byCode={};
 P.forEach(function(p){byCode[p.c]=p});
 var slides=[];
 DEFAULT_SHOWCASE.forEach(function(d){
  var p=byCode[d.c];
  if(p&&isHidden(p)) return;
  if(p&&p.hideDefault) return;
  if(p&&p.featured&&p.showcase) return;
  slides.push({src:d.src,alt:d.alt});
 });
 P.forEach(function(p){
  if(!isHidden(p)&&p.featured&&p.showcase) slides.push({src:p.showcase,alt:p.n+" showcase"});
 });
 clearInterval(showcaseTimer);
 if(!slides.length){section.style.display="none";return}
 section.style.display="";
 track.innerHTML="";
 dotsBox.innerHTML="";
 slides.forEach(function(s,i){
  var fig=document.createElement("figure");
  fig.className="showcase-slide"+(i==0?" is-active":"");
  var img=document.createElement("img");
  img.src=s.src;
  img.alt=s.alt;
  fig.appendChild(img);
  track.appendChild(fig);
  var dot=document.createElement("button");
  dot.type="button";
  dot.className="showcase-dot"+(i==0?" is-active":"");
  dot.setAttribute("aria-label","Show image "+(i+1));
  dot.addEventListener("click",function(){showShowcase(i);startShowcaseTimer()});
  dotsBox.appendChild(dot);
 });
 showShowcase(0);
 startShowcaseTimer();
}
document.querySelectorAll(".showcase-slide").forEach(function(_,i){
 var dot=document.createElement("button");
 dot.className="showcase-dot"+(i==0?" is-active":"");dot.type="button";
 dot.setAttribute("aria-label","Showcase image "+(i+1));dot.setAttribute("aria-current",i==0?"true":"false");
 dot.onclick=function(){showShowcase(i);startShowcaseTimer()};
 document.querySelector(".showcase-dots").appendChild(dot);
});
document.querySelector(".showcase-prev").onclick=function(){showShowcase(showcaseIndex-1);startShowcaseTimer()};
document.querySelector(".showcase-next").onclick=function(){showShowcase(showcaseIndex+1);startShowcaseTimer()};
startShowcaseTimer();
var heroWrap=document.querySelector(".hero .wrap"),heroImage=document.querySelector(".hero .wrap > img"),showcase=document.querySelector(".showcase");
if(heroImage)heroImage.remove();
if(heroWrap&&showcase)heroWrap.appendChild(showcase);
document.addEventListener("click",function(e){var t=e.target;
 if(t.dataset.add){var p=findItem(t.dataset.add);if(p&&!isOutOfStock(p)){cart[t.dataset.add]=(cart[t.dataset.add]||0)+1;drawCart();toast(lang=="ar"?"تمت الإضافة إلى السلة":"Added to cart")}}
 if(t.dataset.p){cart[t.dataset.p]++;drawCart()}
 if(t.dataset.m){if(--cart[t.dataset.m]<=0)delete cart[t.dataset.m];drawCart()}
 if(t.closest("#cartBtn"))openCart(true);
 if(t.id=="close"||t.id=="shade")openCart(false);
});
document.getElementById("checkout").onclick=async function(){
 var k=Object.keys(cart);if(!k.length){toast(lang=="ar"?"السلة فارغة":"Cart is empty");return}
 var orderWindow=window.open("about:blank","_blank");
 await distributorReady;
 k=Object.keys(cart).filter(function(c){var p=findItem(c);return p&&!isOutOfStock(p)});
 if(!k.length){if(orderWindow)orderWindow.close();toast(lang=="ar"?"السلة فارغة":"Cart is empty");return}
 var m="Hello Day Fresh, I'd like to order:\n",t=0;
 if(distributorMatched)m+="Ref: "+distributorCode+"\n";
 k.forEach(function(c){var p=findItem(c);if(!p)return;var price=p.price!=null ? p.price : PRICE,name=lang=="ar"?(p.a||p.n):p.n;if(p.isCombo){m+="• Combo: "+name+" ("+c+") x"+cart[c]+(p.includes?" - includes: "+p.includes:"")+" - "+price+" SAR = "+cart[c]*price+" SAR\n"}else{m+="• "+name+" ["+c+"] x"+cart[c]+" = "+cart[c]*price+" SAR\n"}t+=cart[c]*price});
 m+="Total: "+t+" SAR";
 var orderUrl="https://wa.me/"+WA+"?text="+encodeURIComponent(m);
 if(orderWindow)orderWindow.location.href=orderUrl;
 else window.location.href=orderUrl;
};
var EN={};document.querySelectorAll("[data-i]").forEach(function(e){EN[e.dataset.i]=e.innerHTML});
document.getElementById("lang").onclick=function(){
 lang=lang=="en"?"ar":"en";document.body.dir="ltr";
 this.textContent=lang=="ar"?"English":"العربية";
 document.querySelectorAll("[data-i]").forEach(function(e){var k=e.dataset.i;e.innerHTML=lang=="ar"&&T.ar[k]?T.ar[k]:EN[k]});
 document.getElementById("cnt");buildCategoryBar();buildTypeBar();render();renderCombos();drawCart();
};
render();buildTypeBar();renderCombos();drawCart();loadProducts();loadCombos();
