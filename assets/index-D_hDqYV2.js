(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();function e(e){let[t,n]=e.split(`:`).map(Number);return t*60+n}var t=`lapin-reveil-settings`,n=`lapin-reveil-banner-dismissed`,r={wakeTime:`07:00`,bedTime:`20:00`,dimming:45,showClock:!0};function i(e){return typeof e==`string`&&/^\d{2}:\d{2}$/.test(e)}var a=class{sentinel=null;video;usingVideo=!1;listeners=new Set;started=!1;constructor(e){this.video=e,this.video.muted=!0,this.video.defaultMuted=!0,this.video.loop=!0,this.video.playsInline=!0,this.video.setAttribute(`playsinline`,``),this.video.setAttribute(`webkit-playsinline`,``),this.video.setAttribute(`muted`,``)}onChange(e){this.listeners.add(e),e(this.state())}state(){return this.sentinel&&!this.sentinel.released?{active:!0,method:`api`}:this.usingVideo&&!this.video.paused?{active:!0,method:`video`}:{active:!1,method:`none`}}async start(){this.started=!0,await this.acquire()}async acquire(){if(this.started){if(navigator.wakeLock?.request)try{this.sentinel=await navigator.wakeLock.request(`screen`),this.sentinel.addEventListener(`release`,()=>{this.sentinel=null,this.emit(),document.visibilityState===`visible`&&this.acquire()}),this.stopVideo(),this.emit();return}catch{this.sentinel=null}await this.startVideo(),this.emit()}}async onUserGesture(){await this.acquire()}async startVideo(){try{this.video.src=`./silent.mp4`,await this.video.play(),this.usingVideo=!0}catch{this.usingVideo=!1}}stopVideo(){this.usingVideo=!1,this.video.pause()}emit(){let e=this.state();for(let t of this.listeners)t(e)}},o=3e3,s=14,c=document.querySelector(`#app`);c.innerHTML=`
  <div class="stage" id="stage">
    <img class="scene scene-day is-visible" id="scene-day" src="./images/day.jpg" alt="Lapin éveillé, il fait jour" />
    <img class="scene scene-night" id="scene-night" src="./images/night.jpg" alt="Lapin endormi, il fait nuit" />
    <div class="veil" id="veil" aria-hidden="true"></div>
    <time class="clock" id="clock" datetime="">08:00</time>
    <div class="press-zone" id="press-zone" aria-hidden="true">
      <svg class="press-ring" viewBox="0 0 44 44">
        <circle class="press-ring-bg" cx="22" cy="22" r="18"></circle>
        <circle class="press-ring-fg" id="press-ring-fg" cx="22" cy="22" r="18"></circle>
      </svg>
    </div>
    <video class="nosleep" id="nosleep" muted loop playsinline preload="auto" aria-hidden="true"></video>
  </div>

  <aside class="banner" id="banner" hidden>
    <p>Pour le plein écran : touchez <strong>Partager</strong>, puis <strong>Sur l’écran d’accueil</strong>.</p>
    <button type="button" class="banner-close" id="banner-close">Compris</button>
  </aside>

  <div class="overlay" id="lock" hidden>
    <form class="sheet sheet-lock" id="lock-form">
      <p class="eyebrow">Espace parents</p>
      <h1>Petit verrou</h1>
      <p class="lead" id="lock-question">Combien font 3 + 4&nbsp;?</p>
      <input class="lock-input" id="lock-answer" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Réponse" />
      <p class="error" id="lock-error" hidden>Ce n’est pas ça. Essayez encore.</p>
      <div class="row">
        <button type="button" class="btn ghost" id="lock-cancel">Annuler</button>
        <button type="submit" class="btn">Ouvrir</button>
      </div>
    </form>
  </div>

  <div class="overlay" id="settings" hidden>
    <form class="sheet" id="settings-form">
      <div class="sheet-head">
        <div>
          <p class="eyebrow">Espace parents</p>
          <h1>Réglages</h1>
        </div>
        <button type="button" class="btn ghost" id="settings-close">Fermer</button>
      </div>

      <label class="field">
        <span>Heure de réveil <small>nuit → jour</small></span>
        <input type="time" id="wake-time" required />
      </label>

      <label class="field">
        <span>Heure du coucher <small>jour → nuit</small></span>
        <input type="time" id="bed-time" required />
      </label>

      <label class="field">
        <span>Assombrissement la nuit <small id="dim-value">45&nbsp;%</small></span>
        <input type="range" id="dimming" min="0" max="90" step="1" />
      </label>

      <label class="toggle">
        <input type="checkbox" id="show-clock" />
        <span>Afficher l’horloge</span>
      </label>

      <div class="preview">
        <p>Aperçu rapide</p>
        <div class="row">
          <button type="button" class="btn" data-preview="day">Jour</button>
          <button type="button" class="btn" data-preview="night">Nuit</button>
          <button type="button" class="btn ghost" data-preview="live">Heure réelle</button>
        </div>
      </div>

      <p class="status" id="wake-status">Écran maintenu allumé : inactif</p>
      <p class="hint">Branchez l’iPad sur secteur et activez Accès guidé (Réglages → Accessibilité → Accès guidé) pour que l’enfant ne quitte pas l’application pendant la nuit.</p>
    </form>
  </div>
`;var l=document.querySelector(`#stage`),u=document.querySelector(`#scene-day`),d=document.querySelector(`#scene-night`),f=document.querySelector(`#veil`),p=document.querySelector(`#clock`),m=document.querySelector(`#press-zone`),h=document.querySelector(`#press-ring-fg`),g=document.querySelector(`#banner`),_=document.querySelector(`#banner-close`),v=document.querySelector(`#lock`),y=document.querySelector(`#lock-form`),b=document.querySelector(`#lock-question`),x=document.querySelector(`#lock-answer`),S=document.querySelector(`#lock-error`),C=document.querySelector(`#lock-cancel`),w=document.querySelector(`#settings`),T=document.querySelector(`#settings-close`),E=document.querySelector(`#wake-time`),D=document.querySelector(`#bed-time`),O=document.querySelector(`#dimming`),k=document.querySelector(`#dim-value`),A=document.querySelector(`#show-clock`),j=document.querySelector(`#wake-status`),M=new a(document.querySelector(`#nosleep`)),N=function(){try{let e=localStorage.getItem(t);if(!e)return{...r};let n=JSON.parse(e);return{wakeTime:i(n.wakeTime)?n.wakeTime:r.wakeTime,bedTime:i(n.bedTime)?n.bedTime:r.bedTime,dimming:typeof n.dimming==`number`&&n.dimming>=0&&n.dimming<=90?n.dimming:r.dimming,showClock:typeof n.showClock==`boolean`?n.showClock:r.showClock}}catch{return{...r}}}(),P=null,F=0,I=0,L=0,R=0,z=0,B=0,V=0,H=2*Math.PI*18;h.style.strokeDasharray=`${H}`,h.style.strokeDashoffset=`${H}`;function U(t=new Date){return P||function(t,n,r){let i=t.getHours()*60+t.getMinutes(),a=e(n),o=e(r);return a===o?`day`:a<o?i>=a&&i<o?`day`:`night`:i>=a||i<o?`day`:`night`}(t,N.wakeTime,N.bedTime)}function W(e=new Date){let t=U(e),n=t===`night`;u.classList.toggle(`is-visible`,!n),d.classList.toggle(`is-visible`,n),l.dataset.period=t,document.documentElement.dataset.period=t;let r=document.querySelector(`meta[name="theme-color"]`);r&&r.setAttribute(`content`,n?`#0b1d4a`:`#7ecfc4`);let i=n?N.dimming/100:0;f.style.opacity=String(i),p.hidden=!N.showClock,p.textContent=`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`,p.dateTime=e.toISOString()}function G(){N={wakeTime:E.value||N.wakeTime,bedTime:D.value||N.bedTime,dimming:Number(O.value),showClock:A.checked},function(e){localStorage.setItem(t,JSON.stringify(e))}(N),W()}function K(){F=3+Math.floor(Math.random()*7),I=2+Math.floor(Math.random()*8),b.innerHTML=`Combien font ${F} + ${I}&nbsp;?`,x.value=``,S.hidden=!0}function q(){v.hidden=!0}function J(e){let t=Math.max(0,Math.min(1,e));h.style.strokeDashoffset=`${H*(1-t)}`,m.classList.toggle(`is-pressing`,t>0)}function Y(){window.clearTimeout(L),window.cancelAnimationFrame(V),R=L=0,J(0)}function X(){if(!R)return;let e=performance.now()-R;J(e/o),e<o&&(V=window.requestAnimationFrame(X))}m.addEventListener(`pointerdown`,function(e){v.hidden&&w.hidden&&(z=e.clientX,B=e.clientY,R=performance.now(),m.setPointerCapture(e.pointerId),X(),L=window.setTimeout(()=>{Y(),K(),v.hidden=!1,w.hidden=!0,window.setTimeout(()=>x.focus(),50)},o))}),m.addEventListener(`pointermove`,function(e){if(!R)return;let t=e.clientX-z,n=e.clientY-B;Math.hypot(t,n)>s&&Y()}),m.addEventListener(`pointerup`,Y),m.addEventListener(`pointercancel`,Y),m.addEventListener(`contextmenu`,e=>e.preventDefault()),y.addEventListener(`submit`,e=>{e.preventDefault(),Number(x.value)===F+I?(E.value=N.wakeTime,D.value=N.bedTime,O.value=String(N.dimming),k.textContent=`${N.dimming} %`,A.checked=N.showClock,q(),w.hidden=!1):(S.hidden=!1,K(),S.hidden=!1)}),C.addEventListener(`click`,q),T.addEventListener(`click`,function(){w.hidden=!0,P=null,W()}),E.addEventListener(`change`,G),D.addEventListener(`change`,G),O.addEventListener(`input`,()=>{k.textContent=`${O.value} %`,G()}),A.addEventListener(`change`,G),document.querySelectorAll(`[data-preview]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.preview;P=t===`day`||t===`night`?t:null,W()})}),_.addEventListener(`click`,()=>{localStorage.setItem(n,`1`),g.hidden=!0}),document.addEventListener(`pointerdown`,()=>{M.onUserGesture()},{passive:!0}),document.addEventListener(`visibilitychange`,()=>{document.visibilityState===`visible`&&(M.acquire(),W())}),window.addEventListener(`pageshow`,()=>{M.acquire()}),document.addEventListener(`gesturestart`,e=>e.preventDefault()),M.onChange(function(e){j.textContent=e.active?`Écran maintenu allumé : actif`:`Écran maintenu allumé : inactif`}),M.start(),g.hidden=!!(window.matchMedia(`(display-mode: standalone)`).matches||window.matchMedia(`(display-mode: fullscreen)`).matches||navigator.standalone===!0||localStorage.getItem(n)===`1`||!function(){let e=navigator.userAgent,t=/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1,n=/WebKit/.test(e),r=/CriOS|Chrome|EdgiOS|FxiOS|OPiOS/.test(e);return(t||/Safari/.test(e)&&!r)&&n&&!r}()),W(),window.setInterval(()=>W(),1e3),`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`./sw.js`)});