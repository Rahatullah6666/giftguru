var F={r:[],c:[],k:[],s:false,m:0};
const P=[{"id": 1, "name": "Atomic Habits Book", "price": 1499, "description": "An inspiring book for building better habits, personal growth and improving daily routines. A thoughtful gift for readers, students and people who love self-improvement.", "emoji": "📚", "image": "images/products/atomic-habits-book.jpg", "cat": "Books", "tags": ["book", "reading", "habits", "self improvement", "motivation", "student", "father", "brother", "personal growth", "parents"], "stock": true, "color": "Black"}, {"id": 2, "name": "Bluetooth Speaker", "price": 2799, "description": "Enjoy favourite music anywhere with this stylish Bluetooth speaker. A great gift for music lovers, tech enthusiasts and people who enjoy entertainment.", "emoji": "🔊", "image": "images/products/bluetooth-speaker.jpg", "cat": "Tech", "tags": ["speaker", "music", "bluetooth", "tech", "gadgets", "husband", "wife", "friend", "birthday"], "stock": true, "color": "White"}, {"id": 3, "name": "Board Game Night Pack", "price": 2499, "description": "Bring couples, friends and family together with a fun game night pack. Perfect for celebrations, family time and memorable evenings.", "emoji": "🎲", "image": "images/products/board-game-night-pack.jpg", "cat": "Home", "tags": ["game", "board game", "family", "friends", "fun", "couple", "wife", "husband", "entertainment", "birthday"], "stock": true, "color": "Brown"}, {"id": 4, "name": "Ceramic Mug Set", "price": 1299, "description": "Make every coffee or tea break special with an elegant ceramic mug set. A lovely everyday gift for couples, parents, friends and tea lovers.", "emoji": "☕", "image": "images/products/ceramic-mug-set.jpg", "cat": "Home", "tags": ["mug", "coffee", "tea", "ceramic", "home", "couple", "wife", "husband", "mother", "father", "birthday", "anniversary", "eid", "parents"], "stock": true, "color": "Blue"}, {"id": 5, "name": "Chocolate Gift Hamper", "price": 2499, "description": "Share happiness with a delightful chocolate hamper. A sweet surprise for your wife, husband, mother, friends and loved ones on special occasions.", "emoji": "🍫", "image": "images/products/chocolate-gift-hamper.jpg", "cat": "Treats", "tags": ["chocolate", "sweets", "gift", "food", "wife", "husband", "mother", "friend", "romantic", "birthday", "anniversary", "sweet surprise", "eid", "parents"], "stock": true, "color": "Green"}, {"id": 6, "name": "Cricket Bat Grip Kit", "price": 999, "description": "A practical cricket accessory for sports enthusiasts. An affordable gift for fathers, brothers, friends and anyone who loves cricket.", "emoji": "🏏", "image": "images/products/cricket-bat-grip-kit.jpg", "cat": "Fitness", "tags": ["cricket", "sports", "bat", "grip", "fitness", "father", "brother", "husband", "friend", "cricket lover", "parents"], "stock": true, "color": "Pink"}, {"id": 7, "name": "Dry Fruits Box", "price": 1999, "description": "A thoughtful dry fruits gift box for family and friends. A suitable choice for parents, festive celebrations and people who appreciate healthy treats.", "emoji": "🥜", "image": "images/products/dry-fruits-box.jpg", "cat": "Treats", "tags": ["dry fruits", "almonds", "dates", "healthy", "food", "father", "mother", "parents", "family", "premium", "festive", "healthy gift", "eid"], "stock": true, "color": "Black"}, {"id": 8, "name": "Everyday Backpack", "price": 2999, "description": "A versatile everyday backpack for school, work and travel. A practical and stylish gift for students, professionals and travellers.", "emoji": "🎒", "image": "images/products/everyday-backpack.jpg", "cat": "Fashion", "tags": ["backpack", "bag", "travel", "school", "fashion", "student", "office", "husband", "brother", "friend", "traveller"], "stock": true, "color": "White"}, {"id": 9, "name": "Fitness Water Bottle", "price": 1199, "description": "Encourage healthy hydration with a practical water bottle. A useful gift for gym lovers, athletes, fitness enthusiasts and active people.", "emoji": "💧", "image": "images/products/fitness-water-bottle.jpg", "cat": "Fitness", "tags": ["bottle", "water", "fitness", "gym", "sports", "health", "husband", "wife", "friend", "athlete", "workout"], "stock": true, "color": "Brown"}, {"id": 10, "name": "Football", "price": 1999, "description": "Celebrate the love of football with a sporty gift for practice, friendly matches and outdoor fun. Great for football fans and sports lovers.", "emoji": "⚽", "image": "images/products/football.jpg", "cat": "Fitness", "tags": ["football", "sports", "game", "fitness", "brother", "friend", "student", "football lover", "outdoor"], "stock": true, "color": "Blue"}, {"id": 11, "name": "Leather Wallet", "price": 1799, "description": "A timeless leather wallet with a refined everyday look. A practical and thoughtful gift for fathers, husbands, brothers and men.", "emoji": "👛", "image": "images/products/leather-wallet.jpg", "cat": "Fashion", "tags": ["wallet", "leather", "fashion", "men", "father", "husband", "brother", "dad", "practical", "everyday accessory", "birthday", "eid", "parents"], "stock": true, "color": "Green"}, {"id": 12, "name": "Notebook & Pen Set", "price": 999, "description": "Inspire new ideas with a stylish stationery set. An affordable gift for students, writers, teachers, office workers and creative minds.", "emoji": "🖊️", "image": "images/products/notebook-pen-set.jpg", "cat": "Books", "tags": ["notebook", "pen", "writing", "stationery", "study", "student", "teacher", "office", "writer", "education", "affordable"], "stock": true, "color": "Pink"}, {"id": 13, "name": "Perfume Gift Set", "price": 3499, "description": "Make gifting feel extra special with an elegant fragrance gift set. A beautiful choice for memorable birthdays, anniversaries and celebrations.", "emoji": "🌸", "image": "images/products/perfume-gift-set.jpg", "cat": "Fashion", "tags": ["perfume", "fragrance", "gift", "beauty", "wife", "husband", "mother", "women", "men", "romantic", "anniversary", "birthday", "elegant", "eid", "parents"], "stock": true, "color": "Black"}, {"id": 14, "name": "Phone Stand Charger", "price": 2299, "description": "A practical tech accessory for a convenient desk setup. A smart gift for mobile users, office workers and technology enthusiasts.", "emoji": "📱", "image": "images/products/phone-stand-charger.jpg", "cat": "Tech", "tags": ["phone", "charger", "mobile", "stand", "tech", "gadgets", "husband", "father", "office", "student", "technology", "parents"], "stock": true, "color": "White"}, {"id": 15, "name": "Scented Candle Set", "price": 1499, "description": "Create a cosy and relaxing atmosphere with a beautiful scented candle set. A thoughtful gift for wives, mothers and people who love home decor.", "emoji": "🕯️", "image": "images/products/scented-candle-set.jpg", "cat": "Home", "tags": ["candle", "scented", "home", "relax", "decor", "wife", "mother", "women", "romantic", "couple", "anniversary", "birthday", "relaxation", "eid", "parents"], "stock": true, "color": "Brown"}, {"id": 16, "name": "Smart Watch Band", "price": 1299, "description": "Refresh a smartwatch with a stylish replacement band. A useful accessory for smartwatch owners, tech lovers and fitness enthusiasts.", "emoji": "⌚", "image": "images/products/smart-watch-band.jpg", "cat": "Tech", "tags": ["watch", "smartwatch", "band", "accessories", "tech", "fitness", "gym", "husband", "wife", "father", "gadgets", "eid", "parents"], "stock": true, "color": "Blue"}, {"id": 17, "name": "Study Desk Lamp", "price": 2199, "description": "Improve any study or work space with a practical desk lamp. A useful gift for students, readers, professionals and people who work at a desk.", "emoji": "💡", "image": "images/products/study-desk-lamp.jpg", "cat": "Home", "tags": ["lamp", "study", "desk", "office", "home", "student", "reader", "education", "work", "reading"], "stock": true, "color": "Green"}, {"id": 18, "name": "Sunglasses", "price": 1799, "description": "Complete an everyday look with a fashionable pair of sunglasses. A stylish accessory for men, women and people who love fashion.", "emoji": "🕶️", "image": "images/products/sunglasses.jpg", "cat": "Fashion", "tags": ["sunglasses", "fashion", "style", "accessories", "wife", "husband", "women", "men", "friend", "summer", "birthday", "stylish", "eid"], "stock": true, "color": "Pink"}, {"id": 19, "name": "Wireless Earbuds", "price": 3499, "description": "Enjoy convenient wireless listening with these earbuds. A great tech gift for music lovers, commuters, students and gadget enthusiasts.", "emoji": "🎧", "image": "images/products/wireless-earbuds.jpg", "cat": "Tech", "tags": ["earbuds", "wireless", "music", "bluetooth", "tech", "gadgets", "wife", "husband", "student", "friend", "music lover"], "stock": true, "color": "Black"}, {"id": 20, "name": "Yoga Mat", "price": 1999, "description": "Support daily stretching, yoga and home workouts with a practical fitness essential. A thoughtful gift for yoga lovers and people who enjoy wellness.", "emoji": "🧘", "image": "images/products/yoga-mat.jpg", "cat": "Fitness", "tags": ["yoga", "fitness", "exercise", "workout", "health", "wellness", "wife", "mother", "women", "gym", "yoga lover", "parents"], "stock": true, "color": "White"}],$=q=>document.querySelector(q),rs=n=>'Rs. '+n.toLocaleString('en-PK'),get=(k,v)=>{try{return JSON.parse(localStorage[k])||v}catch(e){return v}};
let cart=get('gg_cart',{}),wish=get('gg_wish',[]),cat='All',who='',max=99999,view='';
const pic=p=>`<span class="pic"><span style="grid-area:1/1">${p.emoji}</span><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.remove()"></span>`;
function draw(){const q=$('#s').value.toLowerCase().trim(),o=+$('#sort').value;
let l=P.filter(p=>(cat=='All'||p.cat==cat)&&(!who||p.tags.includes(who))&&p.price<=max&&found(p,q)&&passF(p));
if(q&&!o)l.sort((a,b)=>score(b,q)-score(a,q));
if(o)l.sort((a,b)=>(a.price-b.price)*o);
$('#chips').innerHTML=['All',...new Set(P.map(p=>p.cat))].map(c=>`<button class="chip ${c==cat?'on':''}" onclick="cat='${c}';draw()">${c}</button>`).join('');
$('#title').textContent=who?'Gifts for your '+who:'All gifts';
$('#fp').value=max;$('#fw').value=who;$('#count').textContent=l.length+' products';$('#hc').textContent=l.length+' products';
$('#grid').innerHTML=l.map(p=>`<article class="card"><button onclick="show(${p.id})" aria-label="View ${p.name}">${pic(p)}</button><button class="heart ${wish.includes(p.id)?'on':''}" onclick="like(${p.id})" aria-label="Wishlist"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg></button><h3>${p.name}</h3><small>${p.cat}</small><div class="row"><b>${rs(p.price)}</b><button class="add" data-add="${p.id}" onclick="addOnce(${p.id})">+</button></div></article>`).join('')||`<div class="none"><i>🔍</i><h3>No matching gifts</h3><p>Try a different word, check the spelling or clear your filters.</p><button class="btn" onclick="go('All')">Show all gifts</button><div>${[...new Set(P.map(p=>p.cat))].slice(0,4).map(x=>`<button class="alt" onclick="go('${x}')">${x}</button>`).join('')}</div></div>`;
document.querySelectorAll('[data-c]').forEach(e=>e.textContent=Object.values(cart).reduce((a,b)=>a+b,0));
document.querySelectorAll('[data-w]').forEach(e=>e.textContent=wish.length)}
function save(){try{localStorage.gg_cart=JSON.stringify(cart);localStorage.gg_wish=JSON.stringify(wish)}catch(e){}draw();if($('#d').open&&view)openList(view)}
function qty(id,n){cart[id]=(cart[id]||0)+n;if(cart[id]<1)delete cart[id];save()}
function like(id){wish=wish.includes(id)?wish.filter(x=>x!=id):[...wish,id];save()}
function pimg(p){return `<span class="thumb"><span>${p.emoji}</span><img src="${p.image}" alt="${p.name}" onerror="this.remove()"></span>`}
function show(id){const p=P.find(x=>x.id==id);view='';modal(`<div class="pv">${pic(p)}<div><small>${p.cat}</small><h2>${p.name}</h2><strong>${rs(p.price)}</strong><div class="about"><h4>About this gift</h4><p>${p.description}</p>${forWho(p)}</div><div class="qt"><span>Quantity</span><div><button type="button" aria-label="Less" onclick="step(-1)">−</button><input id="n" value="1" readonly aria-label="Quantity"><button type="button" aria-label="More" onclick="step(1)">+</button></div></div><button class="btn full" onclick="addOnce(${id},+$('#n').value||1);openList('cart')">Add to cart</button><button class="fav ${wish.includes(id)?'on':''}" aria-label="Wishlist" aria-pressed="${wish.includes(id)}" onclick="like(${id});this.classList.toggle('on');this.setAttribute('aria-pressed',wish.includes(${id}))"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg></button><ul class="info"><li><i>🎁</i>Free gift wrapping</li><li><i>💵</i>Cash on delivery</li><li><i>🚚</i>Free delivery above Rs. 3,000</li></ul></div></div><h3>Related products</h3><div class="rel">${P.filter(x=>x.cat==p.cat&&x.id!=id).slice(0,3).map(x=>`<button onclick="show(${x.id})">${pimg(x)}<b>${x.name}</b><em>${rs(x.price)}</em></button>`).join('')}</div>`,'product')}
function openList(t){view=t;const c=t=='cart',l=P.filter(p=>c?cart[p.id]:wish.includes(p.id)),sum=l.reduce((a,p)=>a+p.price*(cart[p.id]||0),0);
const rows=l.map(p=>`<div class="line"><button onclick="show(${p.id})" aria-label="View ${p.name}">${pimg(p)}</button><div><b>${p.name}</b><p>${rs(p.price)}</p>${c?`<div class="step"><button onclick="qty(${p.id},-1)" aria-label="Less">−</button>${cart[p.id]}<button onclick="qty(${p.id},1)" aria-label="More">+</button></div>`:`<button class="pill ${cart[p.id]?'in':''}" onclick="addOnce(${p.id})">${cart[p.id]?'✓ Added to cart':'Add to cart'}</button>`}</div><button class="x" onclick="${c?`qty(${p.id},-${cart[p.id]})`:`like(${p.id})`}" aria-label="Remove">✕</button></div>`).join('');
const bar=c&&l.length?`<div class="sum"><p>${sum>3000?'You get free delivery.':'Free delivery on orders above Rs. 3,000.'}</p><progress max="3000" value="${sum}"></progress><h3><span>Subtotal</span><span>${rs(sum)}</span></h3><button class="btn full" onclick="checkout()">Checkout</button></div>`:'';
modal(`<h2>${c?'Your cart':'Your wishlist'}</h2>${rows||'<div class="empty">Nothing here yet.<br><button class="btn" onclick="$(\'#d\').close();go(\'All\')">Browse gifts</button></div>'}${bar}`,'drawer')}
function modal(h,k){const d=$('#d');const fresh=!d.open||d.className!==k;d.className=k;d.style.transform=d.style.transition='';d.innerHTML='<i class="grab"></i><form method="dialog" class="close"><button aria-label="Close">✕</button></form>'+h;if(!d.open)d.showModal();if(fresh)rise(d)}
function tag(t){go('All');$('#s').value=t;draw();$('#shop').scrollIntoView()}
function pick(w){who=w;cat='All';max=99999;draw();$('#shop').scrollIntoView()}
$('#fp').onchange=e=>{max=+e.target.value;draw()};$('#fw').onchange=e=>{who=e.target.value;draw()};
$('#s').oninput=()=>{F={r:[],c:[],k:[],s:false,m:0};cat='All';who='';max=99999;draw();suggest()};$('#sort').onchange=draw;
const SYN={ghari:'watch',kitab:'book',kitaab:'book',khushbu:'perfume',itar:'perfume',attar:'perfume',batwa:'wallet',basta:'backpack',bag:'backpack',chasma:'sunglasses',ainak:'sunglasses',mombatti:'candle',meetha:'chocolate',bottal:'bottle',headphone:'earbuds',headphones:'earbuds',ammi:'mother',abbu:'father',dost:'friend',biwi:'wife',shohar:'husband'};
const SKIP='for the a ke ka ki liye gift gifts under below tak se kam rs rupees'.split(' ');
function near(a,b){const m=a.length>6?2:a.length>3?1:0;if(Math.abs(a.length-b.length)>m)return false;let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let d=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const t=r[j];r[j]=Math.min(t+1,r[j-1]+1,d+(a[i-1]!=b[j-1]));d=t}}return r[b.length]<=m}
function parse(q){let lim=Infinity;q=q.replace(/,/g,'').replace(/\d{3,}/,n=>{lim=+n;return ''});return{lim,w:q.split(/[^a-z]+/).filter(x=>x&&!SKIP.includes(x)&&!(x.length>1&&'gifts'.startsWith(x))).map(x=>SYN[x]||x)}}
const hit=(t,x)=>t.toLowerCase().split(/[^a-z]+/).some(v=>v==x||v==x+'s'||x==v+'s'||v.startsWith(x)||near(x,v));
function found(p,q){const s=parse(q);return p.price<=s.lim&&s.w.every(x=>hit(p.name+' '+p.cat+' '+p.tags.join(' '),x))}
function score(p,q){return parse(q).w.filter(x=>hit(p.name,x)).length}
function checkout(){view='';modal(`<h2>Delivery details</h2><form class="order" onsubmit="send(event)"><input name="n" required placeholder="Full name" aria-label="Full name"><input name="p" type="tel" required pattern="[0-9+ -]{10,15}" placeholder="Phone number" aria-label="Phone number"><input name="c" required placeholder="City" aria-label="City"><textarea name="a" required rows="3" placeholder="Full address" aria-label="Address"></textarea><p class="note">Payment: cash on delivery. Delivery is free above Rs. 3,000; for smaller orders we confirm the charge on WhatsApp.</p><button class="btn full">Send order on WhatsApp</button></form>`,'drawer');fill(get('gg_user',{}))}
function send(e){e.preventDefault();const v=Object.fromEntries(new FormData(e.target)),l=P.filter(p=>cart[p.id]);if(!l.length)return;const m=['New order',...l.map(p=>`${cart[p.id]} x ${p.name} = ${rs(p.price*cart[p.id])}`),'Subtotal: '+rs(l.reduce((a,p)=>a+p.price*cart[p.id],0)),'Name: '+v.n,'Phone: '+v.p,'City: '+v.c,'Address: '+v.a,'Payment: Cash on delivery'].join('\n');window.open('https://wa.me/923417764028?text='+encodeURIComponent(m),'_blank');e.target.querySelector('.note').textContent='WhatsApp opened. Press send there to place your order.'}
const inp=(n,t,l,x='')=>`<input name="${n}" type="${t}" required ${x} placeholder="${l} *" aria-label="${l}">`,pw=(n,l)=>`<div class="pw">${inp(n,'password',l,'minlength="8"')}<button type="button" aria-label="Show password" onclick="const i=this.previousElementSibling,s=i.type=='password';i.type=s?'text':'password';this.classList.toggle('open',s);this.setAttribute('aria-label',s?'Hide password':'Show password')"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/></svg></button></div>`;
const social=()=>`<p class="or">or continue with</p><div class="soc">${[['Google','G','#ea4335'],['Facebook','f','#1877f2'],['Twitter (X)','𝕏','#111']].map(([n,i,c])=>`<button type="button" aria-label="${n}" style="color:${c}" onclick="toast('${n} sign-in is not set up yet','info')">${i}</button>`).join('')}</div>`;
function account(mode){
  view='';
  const up = mode !== 'in';

  modal(`<div class="acc">
    <h2>Welcome</h2>
    <p>${up?'Create your account':'Sign in to your account'}</p>

    <form class="order" onsubmit="${up?'saveUser':'signIn'}(event)">
      ${up
        ? inp('f','text','First name')+
          inp('l','text','Last name')+
          inp('e','email','Email')+
          inp('p','tel','Phone number')+
          inp('c','text','City')+
          pw('pw','Password')+
          pw('pw2','Confirm password')+
          `<label class="chk">
            <input type="checkbox" required>
            I agree to the
            <a href="#privacy" onclick="event.preventDefault();goTo('privacy')">privacy policy</a>
          </label>`
        : inp('e','email','Email')+pw('pw','Password')
      }

      <button class="btn full">${up?'Sign up':'Sign in'}</button>
    </form>
    ${social()}

    <p>${up?'Already have an account?':"Don't have an account?"}
      <button class="lnk" onclick="account('${up?'in':'up'}')">
        ${up?'Sign in':'Sign up'}
      </button>
    </p>

    <p class="note">Your account is securely managed by Supabase.</p>
  </div>`,'drawer');
}

function signIn(e){
  e.preventDefault();

  const f = e.target;
  const v = Object.fromEntries(new FormData(f));

  const email = (v.e || '').trim().toLowerCase();
  const password = v.pw || '';

  if(!email || !password){
    toast('Please enter email and password','info');
    return;
  }

  if(typeof supabaseClient === 'undefined'){
    toast('Authentication is not configured','info');
    return;
  }

  supabaseClient.auth.signInWithPassword({
    email,
    password
  }).then(({data,error})=>{
    if(error){
      toast(error.message,'info');
      return;
    }
    const user = data.user;
    const meta = user.user_metadata || {};

    const profile = {
      f: meta.first_name || '',
      l: meta.last_name || '',
      e: user.email || email,
      p: meta.phone || '',
      c: meta.city || '',
      n: ((meta.first_name || '')+' '+(meta.last_name || '')).trim()
    };

    try{
      localStorage.setItem('gg_user',JSON.stringify(profile));
    }catch(err){}

    $('#d').close();
    toast('Login successful');
    draw();

  }).catch(()=>{
    toast('Login failed. Please try again.','info');
  });
}

function fill(u){for(const k in u){const e=$('#d .order [name="'+k+'"]');if(e)e.value=u[k]}}
function saveUser(e){
  e.preventDefault();

  const f = e.target;
  const v = Object.fromEntries(new FormData(f));

  const first = (v.f || '').trim();
  const last = (v.l || '').trim();
  const email = (v.e || '').trim().toLowerCase();
  const phone = (v.p || '').trim();
  const city = (v.c || '').trim();
  const password = v.pw || '';

  if(password !== (v.pw2 || '')){
    toast('Passwords do not match','info');
    return;
  }

  if(password.length < 6){
    toast('Password must be at least 6 characters','info');
    return;
  }

  if(!first || !last || !email){
    toast('Please complete required fields','info');
    return;
  }
  if(typeof supabaseClient === 'undefined'){
    toast('Authentication is not configured','info');
    return;
  }

  supabaseClient.auth.signUp({
    email,
    password,
    options:{
      emailRedirectTo: window.location.origin,
      data:{
        first_name:first,
        last_name:last,
        phone,
        city
      }
    }
  }).then(({data,error})=>{
    if(error){
      toast(error.message,'info');
      return;
    }
    if(data.session){
      try{
        localStorage.setItem('gg_user',JSON.stringify({
          f:first,l:last,e:email,p:phone,c:city,
          n:(first+' '+last).trim()
        }));
      }catch(err){}

      $('#d').close();
      toast('Account created successfully');
      draw();
    }else{
      toast('Account created! Please verify your email.');
      account('in');
    }

  }).catch(()=>{
    toast('Signup failed. Please try again.','info');
  });
}
    
  function openHash(){const e=location.hash&&document.getElementById(location.hash.slice(1));if(e&&e.tagName=='DETAILS')e.open=true}
onhashchange=openHash;openHash();
function sheet(t,s,x){view='';modal(`<h2>${t}</h2><p class="sub">${s}</p>${x}`,'drawer menu')}
const count=f=>P.filter(f).length+' gifts';
function categories(){const E={Tech:'🎧',Fashion:'👜',Home:'🕯️',Books:'📚',Treats:'🍫',Fitness:'🧘'},all=[...new Set(P.map(p=>p.cat))];
sheet('Categories','What are you looking for?',`<div class="tiles">${all.map(x=>`<button onclick="$('#d').close();go('${x}')"><i>${E[x]||'🎁'}</i><b>${x}</b><small>${count(p=>p.cat==x)}</small></button>`).join('')}</div><button class="btn full" onclick="$('#d').close();go('All')">View all ${P.length} gifts</button><button class="alt full" onclick="helpBox()">Help, returns and contact</button>`)}
function budget(){sheet('Your budget','Pick a price range and see matching gifts.',`<div class="tiles two">${[1500,2500,3500,99999].map(n=>`<button onclick="pickBudget(${n})"><small>${n<99999?'Up to':'No limit'}</small><b>${n<99999?rs(n):'Any price'}</b><small>${count(p=>p.price<=n)}</small></button>`).join('')}</div>`)}
function pickBudget(n){$('#d').close();go('All');max=n;draw()}
function helpBox(){sheet('Help centre','How can we help you?',`<div class="list">${[['faq','💬','Common questions','Delivery, payment and wrapping'],['returns','↩️','Returns','Returns and exchanges'],['privacy','🔒','Privacy','How your details are kept'],['contact','📞','Contact us','WhatsApp and email']].map(([i,e,t,s])=>`<button onclick="goTo('${i}')"><i>${e}</i><span><b>${t}</b><small>${s}</small></span><em>›</em></button>`).join('')}</div><a class="btn full chat" href="https://wa.me/923417764028" target="_blank" rel="noopener">Chat on WhatsApp</a>`)}
function goTo(i){$('#d').close();const e=document.getElementById(i);if(e.tagName=='DETAILS')e.open=true;e.scrollIntoView()}
function go(c){F={r:[],c:[],k:[],s:false,m:0};cat=c;who='';max=99999;$('#s').value='';draw();$('#shop').scrollIntoView()}
function rail(){$('#rail').innerHTML=[2,19,13,5,8,15,4,18].map(i=>P.find(p=>p.id==i)).map(p=>`<article class="card"><button onclick="show(${p.id})" aria-label="View ${p.name}">${pic(p)}</button><h3>${p.name}</h3><small>${p.cat}</small><div class="row"><b>${rs(p.price)}</b><button class="add" data-add="${p.id}" onclick="addOnce(${p.id})">+</button></div></article>`).join('')}
const sl=$('#sl');function dots(){const n=Math.round(sl.scrollLeft/sl.clientWidth);$('#dots').innerHTML=[0,1,2].map(i=>`<button class="${i==n?'on':''}" aria-label="Slide ${i+1}" onclick="sl.scrollTo({left:${i}*sl.clientWidth,behavior:'smooth'})"></button>`).join('')}
sl.onscroll=dots;dots();rail();draw();
function mark(sel,el){document.querySelectorAll(sel).forEach(x=>x.classList.toggle('active',x==el))}
mark('.nav>*',$('.nav .all'));mark('.dock>*',$('.dock>a'));
document.addEventListener('click',e=>{const n=e.target.closest('.nav>*'),d=e.target.closest('.dock>*');if(n)mark('.nav>*',n);if(d)mark('.dock>*',d)});
$('#d').addEventListener('click',e=>{const d=$('#d');if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
(()=>{const d=$('#d');let y=null,dy=0;
d.addEventListener('touchstart',e=>{y=innerWidth<=640&&d.scrollTop<=0&&e.touches.length==1&&!e.target.closest('input,textarea,select')?e.touches[0].clientY:null;dy=0},{passive:true});
d.addEventListener('touchmove',e=>{if(y===null)return;const m=e.touches[0].clientY-y;if(m<=0&&!dy){y=null;return}dy=Math.max(0,m);e.preventDefault();d.style.transition='none';d.style.transform=`translateY(${dy}px)`},{passive:false});
const end=()=>{if(y===null)return;y=null;d.style.transition='transform .2s';if(dy>90){d.style.transform='translateY(100%)';setTimeout(()=>{d.close();d.style.transform=d.style.transition=''},200)}else d.style.transform=''};
d.addEventListener('touchend',end);d.addEventListener('touchcancel',end)})();
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,ease='cubic-bezier(.2,.8,.2,1)';
function pop(el,from,delay=0,time=500){el.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],{duration:time,delay,easing:ease,fill:'backwards'})}
function rise(d){if(calm)return;const side=d.className.includes('drawer')&&innerWidth>640;pop(d,side?'translateX(80px)':'translateY(90px)',0,420);
d.querySelectorAll('h2,.sub,.tiles button,.list button,.line,.pv>*,.order>*,.rel button,.menu .full,.sum,.empty').forEach((el,i)=>pop(el,'translateY(28px) scale(.96)',100+Math.min(i,9)*55))}
if(!calm&&'IntersectionObserver'in window){const so=new IntersectionObserver(l=>l.forEach(x=>{if(!x.isIntersecting)return;const s=x.target,img=s.querySelector('img');if(img)pop(img,'scale(1.15)',0,900);s.querySelectorAll('div>*').forEach((el,i)=>pop(el,'translateY(30px)',120+i*110,600))}),{threshold:.6});document.querySelectorAll('.slide').forEach(s=>so.observe(s))}
const RANGES=[[0,1500,'Rs. 0 – 1,500'],[1501,2500,'Rs. 1,501 – 2,500'],[2501,3500,'Rs. 2,501 – 3,500'],[3501,1e9,'Above Rs. 3,500']];
function passF(p){return(!F.r.length||F.r.some(i=>p.price>=RANGES[i][0]&&p.price<=RANGES[i][1]))&&(!F.c.length||F.c.includes(p.cat))&&(!F.k.length||F.k.includes(p.color))&&(!F.s||p.stock)&&(!F.m||p.price<=F.m)}
const HEX={Black:'#1d1d1d',White:'#fff',Brown:'#8b5a2b',Blue:'#2f6fd0',Green:'#2e8b57',Pink:'#e86a9a'};
function filters(){const top=Math.max(...P.map(p=>p.price)),low=Math.min(...P.map(p=>p.price));
const box=(n,v,t,on,k)=>`<label class="chk"><input type="checkbox" name="${n}" value="${v}" ${on?'checked':''}>${t} <small>(${k})</small></label>`;
view='';modal(`<h2>Filter</h2><form class="ff" onsubmit="applyF(event)"><h4>Price</h4><input type="range" name="m" min="${low}" max="${top}" step="1" value="${F.m||top}" aria-label="Maximum price" oninput="$('#pv').textContent=rs(+this.value)"><p class="note">${rs(low)} — <b id="pv">${rs(F.m||top)}</b></p>${RANGES.map((r,i)=>[r,i,P.filter(p=>p.price>=r[0]&&p.price<=r[1]).length]).filter(x=>x[2]).map(([r,i,k])=>box('r',i,r[2],F.r.includes(i),k)).join('')}
<h4>Availability</h4>${box('s',1,'In stock',F.s,P.filter(p=>p.stock).length)}<h4>Color</h4><div class="sw">${Object.keys(HEX).map(x=>`<label><input type="checkbox" name="k" value="${x}" ${F.k.includes(x)?'checked':''}><i style="background:${HEX[x]}"></i>${x}</label>`).join('')}</div>
<h4>Category</h4>${[...new Set(P.map(p=>p.cat))].map(x=>box('c',x,x,F.c.includes(x),P.filter(p=>p.cat==x).length)).join('')}<h4>For</h4><select name="who">${[...$('#fw').options].map(o=>`<option value="${o.value}" ${o.value==who?'selected':''}>${o.text}</option>`).join('')}</select>
<div class="apply"><button type="button" class="alt" onclick="$('#d').close();go('All')">Clear all</button><button class="btn">See results</button></div></form>`,'drawer')}
function applyF(e){e.preventDefault();const v=new FormData(e.target),top=Math.max(...P.map(p=>p.price)),m=+v.get('m');F={r:v.getAll('r').map(Number),c:v.getAll('c'),k:v.getAll('k'),s:!!v.get('s'),m:m<top?m:0};who=v.get('who');cat='All';max=99999;draw();$('#d').close();$('#shop').scrollIntoView()}
function setView(n,el){$('#grid').dataset.v=n;document.querySelectorAll('.vi').forEach(x=>x.classList.toggle('on',x==el))}
function findNow(){scrollTo({top:0});$('#s').focus({preventScroll:true})}
draw();
$('#d').addEventListener('close',()=>mark('.dock>*',$('.dock>a')));
let tt;function toast(m,type){const t=$('#toast');t.textContent=(type=='info'?'ℹ ':'✓ ')+m;try{if(t.matches(':popover-open'))t.hidePopover();t.showPopover()}catch(e){}t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>{t.classList.remove('show');try{t.hidePopover()}catch(e){}},2200)}
function addOnce(id,n=1){if(cart[id]){toast('Already in your bag','info');return}cart[id]=n;save();toast(P.find(p=>p.id==id).name+' added to bag')}
const like0=like;like=id=>{like0(id);toast(wish.includes(id)?'Saved to wishlist':'Removed from wishlist')};
function sync(){document.querySelectorAll('[data-add]').forEach(b=>{const on=!!cart[b.dataset.add];b.classList.toggle('in',on);b.textContent=on?'✓':'+';b.setAttribute('aria-label',on?'In bag':'Add to bag')})}
const draw0=draw;draw=()=>{draw0();sync()};draw();
$('#sort').addEventListener('change',e=>e.target.blur());
["tag('father')","tag('brother')","tag('fitness')"].forEach((a,i)=>{const b=[...document.querySelectorAll('.banners button')].slice(-3)[i],p=P.find(x=>x.name.toLowerCase().includes(['wallet','board','yoga'][i]));if(!b||!p)return;b.classList.add('pb');const m=document.createElement('img');m.src=p.image;m.alt=p.name;m.loading='lazy';m.onerror=()=>m.remove();b.prepend(m);b.querySelector('i')?.remove()});
fetch('products.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(list=>{if(!Array.isArray(list)||!list.length)return;const old=Object.fromEntries(P.map(p=>[p.id,p]));
const all=list.map(p=>{const o=old[p.id]||{};return{emoji:'🎁',description:'',stock:true,...o,...p,tags:'stock' in p?p.tags||[]:[...new Set([...(o.tags||[]),...(p.tags||[])])]}});P.splice(0,P.length,...all);draw();rail()}).catch(()=>{});
function suggest(){const q=$('#s').value.toLowerCase().trim(),box=$('#sug');if(!q){box.hidden=true;return}
const l=P.filter(p=>found(p,q)||p.name.toLowerCase().split(' ').some(w=>w.startsWith(q))).sort((a,b)=>score(b,q)-score(a,q));
box.innerHTML=l.length?l.slice(0,5).map(p=>`<button onclick="pickSug(${p.id})">${pimg(p)}<span><b>${p.name}</b><small>${p.cat}</small></span><em>${rs(p.price)}</em></button>`).join('')+`<button class="all" onclick="results()">See all ${l.length} results</button>`:'<p>No products found. Try another word.</p>';box.hidden=false}
function pickSug(id){$('#sug').hidden=true;$('#s').blur();show(id)}
function results(){$('#sug').hidden=true;$('#s').blur();if($('#s').value.trim())$('#shop').scrollIntoView();else $('#s').focus()}
$('#s').addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();results()}if(e.key=='Escape')$('#sug').hidden=true});
$('#s').addEventListener('focus',suggest);
document.addEventListener('click',e=>{if(!e.target.closest('.sbox,.dock'))$('#sug').hidden=true});
function step(n){const i=$('#n');i.value=Math.min(20,Math.max(1,+i.value+n))}

function forWho(p){const L={wife:'Wife',husband:'Husband',mother:'Mother',father:'Father',friend:'Friend',brother:'Brother',student:'Students',birthday:'Birthday',anniversary:'Anniversary',eid:'Eid'},l=(p.tags||[]).filter(t=>L[t]);return l.length?`<h4>Perfect for</h4><div class="for">${l.map(t=>`<span>${L[t]}</span>`).join('')}</div>`:''}
const addOnce0=addOnce;addOnce=(id,n)=>{addOnce0(id,n);sync()};
(()=>{const r=$('#rail');new MutationObserver(sync).observe(r,{childList:true});sync();
})();
(()=>{const E={Tech:'🎧',Fashion:'👜',Home:'🕯️',Books:'📚',Treats:'🍫',Fitness:'🧘'};
const u=get('gg_user',{}),h=new Date().getHours(),hi=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
const g=document.createElement('div');g.className='greet';g.innerHTML='<i></i><p><small></small><b>Find the perfect gift</b></p>';
g.querySelector('i').textContent=(u.f||'G')[0].toUpperCase();g.querySelector('small').textContent=hi+(u.f?', '+u.f:'');$('main').prepend(g);
$('.sbox').insertAdjacentHTML('beforeend','<button class="sf" onclick="filters()" aria-label="Filters"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h9m4 0h3M4 16h3m4 0h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/></svg></button>');
document.querySelectorAll('.slide>div').forEach(d=>d.insertAdjacentHTML('afterbegin','<span class="tagx">Gift collection</span>'));
const c=document.createElement('div');c.className='rounds';$('#dots').after(c);
const CAT={Tech:3394650,Home:6683024,Fashion:15763948};window.rounds=()=>{c.innerHTML='<button class="allc" onclick="go(\'All\');$(\'#shop\').scrollIntoView()"><i><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="7" r="3.5"/><circle cx="7" cy="17" r="3.5"/><circle cx="17" cy="17" r="3.5"/></svg></i>All</button>'+[...new Set(P.map(p=>p.cat))].map(x=>{const p=P.find(y=>y.cat==x);return `<button onclick="go('${x}')"><i><span>${E[x]||'🎁'}</span><img src="${CAT[x]?`https://images.pexels.com/photos/${CAT[x]}/pexels-photo-${CAT[x]}.jpeg?auto=compress&cs=tinysrgb&w=240`:p.image}" data-own="${p.image}" alt="" onerror="if(this.dataset.own){this.src=this.dataset.own;delete this.dataset.own}else this.remove()"></i>${x}</button>`}).join('')};rounds();
new MutationObserver(rounds).observe($('#rail'),{childList:true})})();
/* filter: pills, two-sided price slider, live result count */
const passF0=passF;passF=p=>passF0(p)&&(!F.l||p.price>=F.l);
const prices=()=>[Math.min(...P.map(p=>p.price)),Math.max(...P.map(p=>p.price))];
function readF(f){const v=new FormData(f),[lo,hi]=prices(),a=+v.get('l'),b=+v.get('m');return{F:{r:[],c:v.getAll('c'),k:v.getAll('k'),s:!!v.get('s'),l:Math.min(a,b)>lo?Math.min(a,b):0,m:Math.max(a,b)<hi?Math.max(a,b):0},who:v.get('who')}}
function live(){const f=$('#d .ff'),x=readF(f),old=F,[lo,hi]=prices(),v=new FormData(f);F=x.F;const n=P.filter(p=>passF(p)&&(!x.who||p.tags.includes(x.who))).length;F=old;
$('#pv').textContent=rs(Math.min(v.get('l'),v.get('m')))+' – '+rs(Math.max(v.get('l'),v.get('m')));$('#go').textContent=`Show ${n} results →`}
filters=()=>{const [lo,hi]=prices(),pill=(n,v,on)=>`<label class="fp"><input type="checkbox" name="${n}" value="${v}" ${on?'checked':''}><span>${v}</span></label>`,range=(n,v)=>`<input type="range" name="${n}" min="${lo}" max="${hi}" value="${v}" aria-label="${n=='l'?'Minimum':'Maximum'} price">`;
view='';modal(`<h2>Filters</h2><form class="ff" onsubmit="applyF(event)" oninput="live()"><h4>Category</h4><div class="pills">${[...new Set(P.map(p=>p.cat))].map(x=>pill('c',x,F.c.includes(x))).join('')}</div><h4>Price range <b id="pv"></b></h4><div class="dual">${range('l',F.l||lo)}${range('m',F.m||hi)}</div><h4>Color</h4><div class="sw">${Object.keys(HEX).map(x=>`<label><input type="checkbox" name="k" value="${x}" ${F.k.includes(x)?'checked':''}><i style="background:${HEX[x]}"></i>${x}</label>`).join('')}</div><label class="chk"><input type="checkbox" name="s" value="1" ${F.s?'checked':''}>In stock only</label><h4>For</h4><select name="who">${[...$('#fw').options].map(o=>`<option value="${o.value}" ${o.value==who?'selected':''}>${o.text}</option>`).join('')}</select><div class="apply"><button type="button" class="alt" onclick="$('#d').close();go('All')">Reset all</button><button class="btn" id="go"></button></div></form>`,'drawer');live()};
applyF=e=>{e.preventDefault();const x=readF(e.target);F=x.F;who=x.who;cat='All';max=99999;$('#s').value='';draw();$('#d').close();$('#shop').scrollIntoView()};
/* cart: trash button and clear totals */
const openList0=openList;openList=t=>{openList0(t);if(t!='cart')return;
document.querySelectorAll('#d .line .x').forEach(b=>b.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>');
const s=$('#d .sum');if(!s)return;const n=subtotal();s.innerHTML=totals(n)+'<button class="btn full" onclick="checkout()">Checkout →</button>'};
const subtotal=()=>P.reduce((a,p)=>a+p.price*(cart[p.id]||0),0);
const totals=n=>`<div class="tot"><p>Subtotal<b>${rs(n)}</b></p><p>Delivery<b>${n>3000?'Free':'Confirmed on WhatsApp'}</b></p><p class="big">${n>3000?'Total':'Total before delivery'}<b>${rs(n)}</b></p></div>`;
/* checkout: details, review, then WhatsApp */
const steps=i=>`<ol class="steps">${['Delivery','Review','WhatsApp'].map((t,k)=>`<li class="${k<i?'done':k==i?'now':''}"><i>${k<i?'✓':k+1}</i>${t}</li>`).join('')}</ol>`;
let order={};
checkout=()=>{view='';modal(`<h2>Checkout</h2>${steps(0)}<form class="order" onsubmit="review(event)"><input name="n" required placeholder="Full name" aria-label="Full name"><input name="p" type="tel" required pattern="[0-9+ -]{10,15}" placeholder="Phone number" aria-label="Phone number"><input name="c" required placeholder="City" aria-label="City"><textarea name="a" required rows="3" placeholder="Full address" aria-label="Address"></textarea><button class="btn full">Continue →</button></form>`,'drawer');fill({...get('gg_user',{}),...order})};
function review(e){e.preventDefault();order=Object.fromEntries(new FormData(e.target));const n=subtotal();
modal(`<h2>Checkout</h2>${steps(1)}<div class="box"><h4>Deliver to <button class="lnk" onclick="checkout()">Change</button></h4><p id="to"></p></div><div class="box"><h4>Your items</h4>${P.filter(p=>cart[p.id]).map(p=>`<p class="it"><span>${cart[p.id]} × ${p.name}</span><b>${rs(p.price*cart[p.id])}</b></p>`).join('')}</div><div class="box pay"><h4>Payment</h4><p>💵 Cash on delivery</p></div>${totals(n)}<button class="btn full" onclick="place()">Send order on WhatsApp</button><p class="note" id="sent"></p>`,'drawer checkout');$('#to').textContent=[order.n,order.p,order.a,order.c].join(', ')}
function place(){const l=P.filter(p=>cart[p.id]);if(!l.length)return;const m=['New order',...l.map(p=>`${cart[p.id]} x ${p.name} = ${rs(p.price*cart[p.id])}`),'Subtotal: '+rs(subtotal()),'Name: '+order.n,'Phone: '+order.p,'City: '+order.c,'Address: '+order.a,'Payment: Cash on delivery'].join('\n');window.open('https://wa.me/923417764028?text='+encodeURIComponent(m),'_blank');$('#sent').textContent='WhatsApp opened. Press send there to place your order.'}
/* glass bar: highlight the tapped item */
const lit=el=>document.querySelectorAll('.gp>*').forEach(x=>x.classList.toggle('on',x==el));
$('.gp').addEventListener('click',e=>{const t=e.target.closest('.gp>*');if(t)lit(t)});
$('#d').addEventListener('close',()=>lit($('.gp>a')));
/* hearts on Top picks cards too */
function railHearts(){document.querySelectorAll('#rail .card').forEach(c=>{const id=+c.querySelector('[data-add]').dataset.add;let b=c.querySelector('.heart');if(!b){b=document.createElement('button');b.className='heart';b.setAttribute('aria-label','Wishlist');b.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg>';b.onclick=()=>like(id);c.append(b)}b.classList.toggle('on',wish.includes(id))})}
const draw1=draw;draw=()=>{draw1();railHearts()};new MutationObserver(railHearts).observe($('#rail'),{childList:true});draw();
/* wishlist as a photo grid with category tabs */
let wtab='All';const HS='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg>';
const openList1=openList;openList=t=>{if(t!='wish'){openList1(t);return}view='wish';const all=P.filter(p=>wish.includes(p.id)),cats=['All',...new Set(all.map(p=>p.cat))];if(!cats.includes(wtab))wtab='All';const l=all.filter(p=>wtab=='All'||p.cat==wtab);
modal(`<h2>Wishlist</h2><div class="wt">${cats.map(c=>`<button class="${c==wtab?'on':''}" onclick="wtab='${c}';openList('wish')">${c}</button>`).join('')}<span>${all.length} saved</span></div>${l.length?`<div class="grid wg">${l.map(p=>`<article class="card"><button onclick="show(${p.id})" aria-label="View ${p.name}">${pic(p)}</button><small>${p.cat}</small><button class="heart on" onclick="like(${p.id})" aria-label="Remove">${HS}</button><h3>${p.name}</h3><div class="row"><b>${rs(p.price)}</b><button class="add" data-add="${p.id}" onclick="addOnce(${p.id})">+</button></div></article>`).join('')}</div>`:'<div class="empty">Tap a heart to save a gift here.</div>'}`,'drawer wishpage');sync()};
/* first-visit welcome screens */
(()=>{let seen;try{seen=localStorage.gg_seen}catch(e){}if(seen)return;
const S=[['Gifts that<br>feel personal.','Thoughtful picks for every person and budget.',1229180],['Wrapped<br>for free.','Your present arrives ready to hand over.',10336057],['Pay when<br>it arrives.','Cash on delivery, order on WhatsApp.',4920957]];let i=0;
const w=document.createElement('div');w.className='welcome';document.body.append(w);document.body.style.overflow='hidden';
const done=()=>{w.remove();document.body.style.overflow='';try{localStorage.gg_seen=1}catch(e){}};
const paint=()=>{const [t,s,id]=S[i];w.innerHTML=`<img src="https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900" alt="" onerror="this.remove()"><div><p class="bars">${S.map((x,k)=>`<i class="${k==i?'on':''}"></i>`).join('')}</p><h2>${t}</h2><p>${s}</p><p class="acts2"><button class="nx">${i<2?'Next':'Start shopping'} →</button><button class="sk">Skip</button></p></div>`;w.querySelector('.nx').onclick=()=>{if(++i<S.length)paint();else done()};w.querySelector('.sk').onclick=done};paint()})();
/* HD gift photos (Pexels); fall back to the previous photo if one fails */
const HD=id=>`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1920`;
function hd(img,id){const old=img.getAttribute('src');img.onerror=()=>{img.onerror=null;img.src=old};img.src=HD(id)}
document.querySelectorAll('.slide>img').forEach((m,i)=>hd(m,[31496295,19791015,5486845][i]));
const wel=document.querySelector('.welcome');if(wel){const set=()=>{const m=wel.querySelector('img'),k=[...wel.querySelectorAll('.bars i')].findIndex(x=>x.classList.contains('on'));if(m&&!m.dataset.hd){m.dataset.hd=1;hd(m,[5486829,29873592,29873585][k])}};set();new MutationObserver(set).observe(wel,{childList:true})}
/* greeting row: bell and cart */
const ico=d=>`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="${d}"/></svg>`;
$('.greet').insertAdjacentHTML('beforeend',`<div class="gb"><button onclick="updates()" aria-label="Store updates">${ico('M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4')}</button><button onclick="openList('cart')" aria-label="Cart">${ico('M3 4h2l2.5 11h10L20 7H6M9 20h.01M17 20h.01')}<b data-c>0</b></button></div>`);
function updates(){sheet('Updates','Good to know before you order.',`<div class="box">🚚 Free delivery above Rs. 3,000</div><div class="box">🎁 Free gift wrapping</div><div class="box">💵 Cash on delivery</div><button class="btn full" onclick="track()">Track order (demo)</button>`)}
function track(){view='';modal(`<h2>Track order</h2><p class="demo">Demo only. Live tracking is not connected. Ask us on WhatsApp about your order.</p><ol class="tl">${['Order sent on WhatsApp','Confirmed by us','Packed and wrapped','Out for delivery','Delivered'].map(t=>`<li>${t}</li>`).join('')}</ol><a class="btn full chat" href="https://wa.me/923417764028" target="_blank" rel="noopener">Ask on WhatsApp</a>`,'drawer menu')}
const help=document.querySelectorAll('.foot>div')[2];if(help)help.insertAdjacentHTML('beforeend','<button onclick="track()">Track order (demo)</button>');
/* price histogram in filters */
const live0=live;live=()=>{live0();const d=$('#d .dual');if(!d)return;let h=$('#d .hist');const [lo,hi]=prices(),N=20,n=Array(N).fill(0),step=(hi-lo)/N;P.forEach(p=>n[Math.min(N-1,Math.floor((p.price-lo)/step))]++);if(!h){d.insertAdjacentHTML('beforebegin','<div class="hist" aria-hidden="true"></div>');h=$('#d .hist')}
const [a,b]=[...d.querySelectorAll('input')].map(x=>+x.value).sort((x,y)=>x-y),top=Math.max(...n);h.innerHTML=n.map((c,i)=>`<i class="${lo+step*(i+1)>a&&lo+step*i<=b?'on':''}" style="height:${8+c/top*44}px"></i>`).join('')};
/* cart shows the category */
const openList2=openList;openList=t=>{openList2(t);if(t=='cart')document.querySelectorAll('#d .line').forEach(l=>{const b=l.querySelector('div>b'),p=P.find(x=>x.name==b.textContent);if(p)b.insertAdjacentHTML('beforebegin',`<small>${p.cat}</small>`)});sync()};
/* checkout review: delivery and payment cards, total beside the button */
const review0=review;review=e=>{review0(e);const n=subtotal(),pay=$('#d .box.pay');pay.innerHTML='<h4>Payment method</h4><div class="opt"><i>💵</i><span><b>Cash on delivery</b><small>Pay when it arrives</small></span></div>';
pay.insertAdjacentHTML('beforebegin',`<div class="box"><h4>Delivery method</h4><div class="opt"><i>🚚</i><span><b>Standard delivery</b><small>${n>3000?'Free':'Charge confirmed on WhatsApp'}</small></span></div></div>`);
const btn=$('#d .btn.full');btn.textContent='Order on WhatsApp →';btn.classList.remove('full');const w=document.createElement('div');w.className='paybar';w.innerHTML=`<span>${n>3000?'Total':'Before delivery'}<b>${rs(n)}</b></span>`;btn.before(w);w.append(btn)};
draw();
/* demo photos from Pexels (free stock); your own file is used if one fails */
const STOCK={};
function stock(){let n=0;P.forEach(p=>{if(p.local!==undefined)return;const k=Object.keys(STOCK).find(k=>p.name.toLowerCase().includes(k));if(k){p.local=p.image;p.image=`https://images.pexels.com/photos/${STOCK[k]}/pexels-photo-${STOCK[k]}.jpeg?auto=compress&cs=tinysrgb&w=1000`;n++}});return n}
document.addEventListener('error',e=>{const m=e.target;if(m.tagName!='IMG')return;const p=P.find(p=>p.local&&p.image==m.getAttribute('src'));if(p){e.stopImmediatePropagation();m.onerror=()=>m.remove();m.src=p.local}},true);
const draw2=draw;draw=()=>{const n=stock();draw2();if(n&&typeof rail=='function')rail()};draw();
document.querySelector('.legal')?.insertAdjacentHTML('beforeend','<span>Demo website: sample photos, orders are not active yet.</span>');
/* phone home screen, laid out like the reference */
if(innerWidth<=640){document.body.classList.add('app');$('.bar').prepend($('.greet'));
const p=P.find(x=>x.name.toLowerCase().includes('speaker'))||P[0];$('.slide div').insertAdjacentHTML('afterend',`<button class="peek" onclick="show(${p.id})"><b>${p.name}</b><span>${rs(p.price)}</span></button>`);
$('.slide h1').innerHTML='Thoughtful<br>gift edit';$('.slide div p').textContent='Free wrapping on every gift';$('.slide .btn').innerHTML='Shop now →';$('.slide .tagx').textContent='New collection';
const h=$('#top');h.innerHTML='Top picks <button onclick="go(\'All\');$(\'#shop\').scrollIntoView()">See all</button>';
$('#rail').after($('.perks'));$('#s').placeholder='Search gifts, books, tech...';draw()}
/* every panel: back button, centred title; filters get "Reset all" on top */
const modal0=modal;modal=(h,k)=>{modal0(h,k);const d=$('#d');if(k=='product')return;d.querySelector('.close button').textContent='‹';const r=d.querySelector('.apply .alt');if(r){r.className='reset';d.querySelector('h2').after(r)}};
document.querySelector('.legal')?.insertAdjacentHTML('beforeend','<span>Design v23</span>');
/* category circles: four-dot "All" icon and the best photo of each category */
const BEST={Books:'atomic',Tech:'earbuds',Home:'mug',Fashion:'backpack',Treats:'chocolate',Fitness:'yoga'};
const FOUR='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="7" r="3.5"/><circle cx="7" cy="17" r="3.5"/><circle cx="17" cy="17" r="3.5"/></svg>';
function roundPics(){const box=$('.rounds'),a=box.querySelector('.allc i');if(a&&!a.querySelector('svg'))a.innerHTML=FOUR;box.querySelectorAll('button:not(.allc)').forEach(btn=>{const cat=btn.textContent.replace(/[^A-Za-z& ]/g,'').trim(),p=P.find(p=>p.cat==cat&&p.name.toLowerCase().includes(BEST[cat]))||P.find(p=>p.cat==cat),m=btn.querySelector('img'),src=p&&(p.local||p.image);if(m&&src&&m.getAttribute('src')!=src)m.src=src})}
new MutationObserver(roundPics).observe($('.rounds'),{childList:true});roundPics();
/* wishlist search bar, as in the reference */
const openList3=openList;openList=t=>{openList3(t);if(t!='wish')return;const bar=document.createElement('div');bar.className='ws';bar.innerHTML=`<input type="search" placeholder="Search saved gifts" aria-label="Search saved gifts"><button onclick="filters()" aria-label="Filters">${$('.sbox .sf').innerHTML}</button>`;$('#d .wt').before(bar);
bar.querySelector('input').oninput=e=>{const q=e.target.value.toLowerCase().trim();document.querySelectorAll('#d .wg .card').forEach(c=>c.hidden=!c.querySelector('h3').textContent.toLowerCase().includes(q))}};
/* logo: greeting circle and welcome screen */
const LOGO="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20rx%3D%2228%22%20fill%3D%22%23143d2e%22/%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%23e9c57d%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M70%2045C65%2038%2058%2035%2050%2035C37%2035%2028%2045%2028%2058S37%2081%2050%2081S72%2072%2072%2059H54%22%20stroke-width%3D%228.5%22/%3E%3Cpath%20d%3D%22M50%2027C43%2012%2030%2013%2031%2021S43%2028%2050%2027C57%2012%2070%2013%2069%2021S57%2028%2050%2027Z%22%20stroke-width%3D%224.5%22/%3E%3C/g%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2227%22%20r%3D%224.5%22%20fill%3D%22%23fff3d6%22/%3E%3C/svg%3E";const av=$('.greet i');if(av&&!get('gg_user',{}).f)av.innerHTML='<img class="mark" src="'+LOGO+'" alt="GiftGuru">';
document.querySelector('.welcome>div')?.insertAdjacentHTML('afterbegin','<img class="mark big" src="'+LOGO+'" alt="GiftGuru">');
document.head.insertAdjacentHTML('beforeend','<style>.logo .mark{width:40px;height:40px}.greet i .mark{width:48px;height:48px;border-radius:50%}.greet i{overflow:hidden}.welcome .mark.big{width:64px;height:64px;margin-bottom:18px}</style>');
/* logo always visible on phones: greeting circle and Home button */
if($('.greet i'))$('.greet i').innerHTML='<img class="mark" src="'+LOGO+'" alt="GiftGuru">';
const homeBtn=$('.gp>a');if(homeBtn)homeBtn.querySelector('svg').outerHTML='<img class="hm" src="'+LOGO+'" alt="">';
document.head.insertAdjacentHTML('beforeend','<style>.gp .hm{width:26px;height:26px;border-radius:8px}</style>');
/* cart icon with two wheels, used everywhere */
const CART='<path d="M2.5 3.5h2.6l2.4 11.3h10.8l2.2-8.1H6"/><circle cx="9.3" cy="19.6" r="1.8"/><circle cx="16.8" cy="19.6" r="1.8"/>';
document.querySelectorAll('[onclick="openList(\'cart\')"]>svg').forEach(s=>{s.innerHTML=CART;s.setAttribute('stroke-linejoin','round');s.setAttribute('stroke-linecap','round')});
/* WhatsApp button steps aside while scrolling down, so it does not cover "+" */
let lastY=scrollY;addEventListener('scroll',()=>{const w=$('.wa'),down=scrollY>lastY&&scrollY>300;if(Math.abs(scrollY-lastY)>6){w.classList.toggle('away',down);lastY=scrollY}},{passive:true});
/* v21: Cart, Saved and Profile open as pages above the bottom bar, so the active circle stays visible */
if(document.body.classList.contains('app')){const d=$('#d'),real=d.showModal.bind(d),B=[...document.querySelectorAll('.gp>*')];let tab=0;
d.showModal=()=>{if(tab)d.show();else real()};
const asPage=(i,fn)=>{tab=i;if(d.open)d.close();fn();d.classList.add('page');d.scrollTop=0;tab=0;lit(B[i])};
const ol=openList;openList=t=>{if(d.open&&d.classList.contains('page')&&view==t){const y=d.scrollTop;tab=t=='cart'?1:2;ol(t);d.classList.add('page');tab=0;d.scrollTop=y}else asPage(t=='cart'?1:2,()=>ol(t))};
const ac=account;account=m=>asPage(3,()=>ac(m));
const md=modal;modal=(h,k)=>{if(!tab&&d.open&&d.classList.contains('page')&&k!='drawer checkout'&&!h.startsWith('<h2>Checkout')){d.close()}md(h,k)};
d.addEventListener('close',()=>{if(d.open&&d.classList.contains('page')){const i=view=='cart'?1:view=='wish'?2:3;lit(B[i])}});
B[0].addEventListener('click',e=>{e.preventDefault();d.close();scrollTo({top:0,behavior:'smooth'})});
$('.gs').addEventListener('click',()=>{d.close();lit(B[0])})}
/* simpler home: budget chips, then Top picks, All gifts, collections */
if(document.body.classList.contains('app')){
$('.rounds').insertAdjacentHTML('afterend','<div class="budget">'+[1500,2500,3500].map(n=>`<button onclick="pickBudget2(${n})">Under <b>${rs(n)}</b></button>`).join('')+'</div>');
$('#grid').after($('#deals'),$('.banners'),$('.perks'));$('#grid').classList.add('lim');
$('#grid').insertAdjacentHTML('afterend',`<button class="more" onclick="showAll()">Show all ${P.length} gifts</button>`);
$('#top button').onclick=()=>{go('All');showAll();$('#shop').scrollIntoView()}}
function showAll(){$('#grid').classList.remove('lim');$('.more')?.remove()}
function pickBudget2(n){go('All');max=n;draw();showAll();$('#shop').scrollIntoView()}
/* v22: separate pages, sliding bar circle, real notifications and order page */
function openPage(h){view='';const d=$('#d');if(d.open)d.close();modal(h,'drawer');d.classList.add('page','sub');d.scrollTop=0}
const row=(e,t,s,a)=>`<button class="nrow" onclick="${a}"><i>${e}</i><span><b>${t}</b><small>${s}</small></span><em>›</em></button>`;
const lastOrder=()=>get('gg_order',null);
updates=()=>{const n=Object.values(cart).reduce((a,b)=>a+b,0),sum=subtotal(),o=lastOrder();
openPage(`<h2>Notifications</h2><h4 class="lbl">For you</h4>${o?row('📦','Your order message is ready',o.date+' · '+rs(o.total),'track()'):''}${n?row('🛒',n+' item'+(n>1?'s':'')+' waiting in your cart',sum>3000?'You get free delivery':'Add '+rs(3001-sum)+' more for free delivery',"openList('cart')"):''}${wish.length?row('💚',wish.length+' saved gift'+(wish.length>1?'s':''),'Open your wishlist',"openList('wish')"):''}${!o&&!n&&!wish.length?'<p class="note">Nothing new yet. Save or add a gift and it shows here.</p>':''}<h4 class="lbl">Store updates</h4>${row('🌙','Eid gift ideas','See gifts tagged for Eid',"$('#d').close();tag('eid');showAll()")}${row('🎁','Free gift wrapping','On every gift',"goTo('q-delivery')")}${row('💵','Cash on delivery','Pay when it arrives',"goTo('q-pay')")}`)};
const place0=place;place=()=>{const l=P.filter(p=>cart[p.id]);if(l.length)try{localStorage.gg_order=JSON.stringify({date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),total:subtotal(),items:l.map(p=>({n:p.name,q:cart[p.id],id:p.id}))})}catch(e){}place0()};
track=()=>{const o=lastOrder();if(!o){openPage(`<h2>Track order</h2><div class="empty"><i class="big">📦</i><h3>No order yet</h3><p>Your latest order from this phone appears here.</p><button class="btn" onclick="$('#d').close()">Start shopping</button></div>`);return}
const steps=[['Order message prepared',o.date],['Confirmed by GiftGuru','We reply on WhatsApp'],['Packed and gift wrapped',''],['Out for delivery',''],['Delivered','Pay cash on delivery']];
openPage(`<h2>Track order</h2><div class="hero-o"><span>Demo tracking</span><h3>Waiting for confirmation</h3><p>Ordered ${o.date}</p><progress max="5" value="1"></progress></div><div class="box"><h4>Items <b>${rs(o.total)}</b></h4>${o.items.map(x=>{const p=P.find(p=>p.id==x.id);return `<div class="oi">${p?pimg(p):''}<span><b>${x.n}</b><small>Qty ${x.q}</small></span></div>`}).join('')}</div><div class="box"><h4>Delivery status</h4><ol class="tl">${steps.map((s,i)=>`<li class="${i?'':'done'}">${s[0]}<small>${s[1]}</small></li>`).join('')}</ol></div><p class="note">Live tracking is not connected yet. Press send in WhatsApp to place the order, and ask us there for updates.</p><a class="btn full chat" href="https://wa.me/923417764028" target="_blank" rel="noopener">Ask on WhatsApp</a>`)};
function finder(){openPage(`<h2>Gift finder</h2><h4 class="lbl">Who is it for?</h4><div class="chipgrid">${[['wife','👩','Wife'],['husband','👨','Husband'],['mother','🌷','Mum'],['father','👔','Dad'],['friend','🤝','Friend'],['brother','🎮','Brother']].map(([k,e,t])=>`<button onclick="$('#d').close();pick('${k}');showAll()"><i>${e}</i>${t}</button>`).join('')}</div><h4 class="lbl">Occasion</h4><div class="chipgrid">${[['birthday','🎂','Birthday'],['anniversary','💞','Anniversary'],['eid','🌙','Eid']].map(([k,e,t])=>`<button onclick="$('#d').close();tag('${k}');showAll()"><i>${e}</i>${t}</button>`).join('')}</div><h4 class="lbl">Budget</h4><div class="chipgrid">${[1500,2500,3500].map(n=>`<button onclick="$('#d').close();pickBudget2(${n})">Under <b>${rs(n)}</b></button>`).join('')}</div>`)}
function helpPage(id){openPage(`<h2>Help & info</h2>${[...document.querySelectorAll('main>.faqs')].map((f,i)=>`<h4 class="lbl">${i?'About and contact':'Common questions'}</h4>${f.innerHTML}`).join('')}`);const t=id&&$('#d [id="'+id+'"]');if(t){t.open=true;t.scrollIntoView({block:'center'})}}
if(document.body.classList.contains('app')){
goTo=id=>helpPage(id);
document.querySelector('.budget')?.remove();$('#deals')?.classList.add('gone');$('.banners').classList.add('gone');
$('#rail').insertAdjacentHTML('afterend',`<button class="finder" onclick="finder()"><i>🎁</i><span><b>Not sure what to give?</b><small>Find by person, occasion or budget</small></span><em>→</em></button>`);
$('.perks').innerHTML=['🚚 Free above Rs. 3,000','🎁 Free wrapping','💵 Cash on delivery'].map(t=>`<span>${t}</span>`).join('');$('#rail').before($('.perks'));$('.perks').before($('#top'));$('#top').after($('#rail'));$('#rail').after($('.finder'),$('.perks'));
($('.more')||$('#grid')).insertAdjacentHTML('afterend',`<button class="finder" onclick="helpPage()"><i>💬</i><span><b>Help & info</b><small>Questions, returns, privacy and contact</small></span><em>→</em></button>`);
/* sliding white circle */
const gp=$('.gp'),ind=document.createElement('u');ind.className='ind';gp.prepend(ind);const slide=()=>{const o=gp.querySelector(':scope>.on');if(o){ind.style.width=o.offsetWidth+'px';ind.style.translate=(o.offsetLeft-gp.clientLeft-5)+'px 0'}};
new MutationObserver(slide).observe(gp,{subtree:true,attributes:true,attributeFilter:['class']});addEventListener('resize',slide);slide();
$('#d').addEventListener('close',()=>{if(!$('#d').open)lit(B0())});function B0(){return $('.gp>a')}}
/* v23: update cart and wishlist in place, without redrawing the whole page */
let quiet=false;const rise0=rise;rise=d=>{if(!quiet)rise0(d)};
const openListFull=openList;openList=t=>{const d=$('#d'),same=d.open&&view==t&&!d.querySelector('form.order');
if(same&&t=='cart'){const rows=[...d.querySelectorAll('.line')],ids=rows.map(r=>{const b=r.querySelector('div>b'),p=b&&P.find(x=>x.name==b.textContent);return p&&p.id});
if(rows.length&&rows.length==P.filter(p=>cart[p.id]).length&&ids.every(id=>cart[id])){rows.forEach((r,i)=>{const id=ids[i],s=r.querySelector('.step');s.childNodes.forEach(n=>{if(n.nodeType==3)n.textContent=cart[id]});r.querySelector('.x').setAttribute('onclick',`qty(${id},-${cart[id]})`)});
const sum=d.querySelector('.sum'),n=subtotal();if(sum)sum.innerHTML=totals(n)+'<button class="btn full" onclick="checkout()">Checkout →</button>';return}}
if(same&&t=='wish'){const shown=d.querySelectorAll('.wg .card').length,want=P.filter(p=>wish.includes(p.id)&&(wtab=='All'||p.cat==wtab)).length;if(shown&&shown==want){sync();return}}
const y=d.scrollTop;quiet=same;openListFull(t);quiet=false;if(same)d.scrollTop=y};
