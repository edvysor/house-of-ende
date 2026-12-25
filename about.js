'use strict';
(() => {
 const artwork=new URL('house-works.webp',document.currentScript.src).href;
 const root=document.documentElement;
 const panel=document.createElement('dialog');
 panel.id='about-house';
 panel.setAttribute('aria-labelledby','about-heading');
 panel.innerHTML=`
  <div class="house-bar">
   <span>House of ENDE</span>
   <button type="button" aria-label="Close About the House" autofocus>
    <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" stroke-width="1.4" fill="none" aria-hidden="true"><path d="M3 3l16 16M19 3 3 19"/></svg>
   </button>
  </div>
  <div class="house-essay">
   <h2 id="about-heading">About the House</h2>
   <p class="house-lead">An independent art house rooted in <i>Indianapolis.</i></p>
   <img width="1536" height="504" alt="Details from The Dust Bowl, Indiana Avenue and The Brothers Ferguson by Clay Northington.">
   <div class="house-body">
    <p>When our children call Indianapolis home, we hear our parents, our grandparents and our great-grandparents. Five generations in a single word.</p>
    <p>We’re drawn to what an artist notices. The way a coat falls. The silence after the last note. Wherever they call home, we invite them to our table to imagine what we might make together.</p>
   </div>
   <p class="house-colophon">You can know a street by heart and still see it for the first time.</p>
  </div>`;
 document.body.append(panel);
 let origin;
 const menu=document.querySelector('.mast .menu');
 const close=()=>panel.close();
 for(const button of document.querySelectorAll('[data-about]')){
   button.setAttribute('aria-controls',panel.id);
   button.setAttribute('aria-haspopup','dialog');
   button.addEventListener('click',()=>{
     if(panel.open)return;
     origin=button.closest('#menu-panel')?menu:button;
     if(menu?.getAttribute('aria-expanded')==='true')menu.click();
     const image=panel.querySelector('img');
     if(!image.hasAttribute('src'))image.src=artwork;
     root.classList.add('about-visible');
     panel.showModal();
     panel.scrollTop=0;
   });
 }
 panel.querySelector('button').addEventListener('click',close);
 panel.addEventListener('close',()=>{
   root.classList.remove('about-visible');
   origin?.focus({preventScroll:true});
 });
 // Within the invitation, Escape dismisses this layer before the letter.
 document.addEventListener('keydown',event=>{
   if(panel.open&&event.key==='Escape'){
     event.preventDefault();event.stopImmediatePropagation();close();
   }
 },true);
 window.addEventListener('popstate',()=>{if(panel.open)close()});
})();
