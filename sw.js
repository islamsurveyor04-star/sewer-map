var CACHE='sewer-app-v63';
var TILES='sewer-tiles-v1';
var CORE=["./","index.html","manifest.json","icon-192.png","avatar.jpg","app.v61.css","app.v61.js","fit.v61.js","leaflet/leaflet.js","leaflet/leaflet.css","leaflet/images/layers-2x.png","leaflet/images/marker-shadow.png","leaflet/images/marker-icon-2x.png","leaflet/images/marker-icon.png","leaflet/images/layers.png"];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){});}));}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE&&k!==TILES&&k!=='share-inbox';}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
function trim(c,n){c.keys().then(function(ks){if(ks.length>n)ks.slice(0,ks.length-n).forEach(function(k){c.delete(k);});});}
function staticAsset(u){return /\.(?:js|css|png|jpg|jpeg|webp|json)$/.test(u.pathname)&&!/manifest\.json$/.test(u.pathname);}
self.addEventListener('fetch',function(e){var r=e.request;var u=new URL(r.url);
 if(r.method==='POST'&&u.origin===location.origin&&/share-target$/.test(u.pathname)){
  e.respondWith((async function(){try{var fd=await r.formData();var fs=fd.getAll('files').filter(function(f){return f&&f.name;});
   await caches.delete('share-inbox');var c=await caches.open('share-inbox');
   for(var i=0;i<fs.length;i++){await c.put('./_inbox/'+i+'/'+encodeURIComponent(fs[i].name),new Response(fs[i],{headers:{'Content-Type':fs[i].type||'application/octet-stream'}}));}
   return Response.redirect(new URL('./?shared='+fs.length,self.registration.scope).href,303);}catch(err){return Response.redirect(new URL('./',self.registration.scope).href,303);}})());
  return;}
 if(r.method!=='GET')return;
 if(u.origin===location.origin){
  if(staticAsset(u)){e.respondWith(caches.open(CACHE).then(function(c){return c.match(r).then(function(m){var f=fetch(r).then(function(res){if(res&&res.ok)c.put(r,res.clone());return res;}).catch(function(){return m;});return m||f;});}));return;}
  e.respondWith(fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});}return res;}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('index.html');});}));
  return;}
 if(r.destination==='image'||/tile|arcgisonline|openstreetmap/i.test(u.hostname+u.pathname)){
  e.respondWith(caches.open(TILES).then(function(c){return c.match(r).then(function(m){var f=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){c.put(r,res.clone());trim(c,150);}return res;}).catch(function(){return m;});return m||f;});}));
 }
});
