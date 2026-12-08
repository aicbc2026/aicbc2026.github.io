/* 49th AICBC delegate companion - offline cache.
   Network-first for the page so an updated programme reaches anyone with
   signal; cache-first for the icons, which never change. Bump VERSION to
   force every phone to take a fresh copy. */
var VERSION = 'aicbc26-companion-v16';
var SHELL = ['./', './index.html', './manifest.webmanifest', '../icon-512.png', '../apple-touch-icon.png'];

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(SHELL); }).catch(function(){}));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k === VERSION ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  if(req.mode === 'navigate' || /\.html$/.test(new URL(req.url).pathname)){
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put(req, copy); });
        return res;
      }).catch(function(){
        return caches.match(req).then(function(hit){ return hit || caches.match('./index.html'); });
      })
    );
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit || fetch(req).then(function(res){
      var copy = res.clone();
      caches.open(VERSION).then(function(c){ c.put(req, copy); });
      return res;
    });
  }).catch(function(){ return caches.match('./index.html'); }));
});
