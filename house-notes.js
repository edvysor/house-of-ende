(() => {
  const section = document.querySelector('#house-notes');
  const embed = section.querySelector('.ml-embedded');
  const fallback = section.querySelector('.note-trouble');
  const cta = section.querySelector('.note-open-host');
  function adapt() {
    const field = embed.querySelector('input[type=email]');
    if (field) {
      field.setAttribute('aria-describedby','house-notes-privacy');
      field.placeholder = 'Your email address';
      cta.hidden = true;
      fallback.hidden = false;
    }
    const button = embed.querySelector('.ml-form-embedSubmit button[type=submit]');
    if (button && button.textContent.trim() === 'Send me the next note') button.textContent='Send me future letters';
    const result = embed.querySelector('.ml-form-successContent');
    if (result && !result.dataset.endeCopy) {
      result.dataset.endeCopy = 'true';
      result.setAttribute('role','status');
      const title = result.querySelector('h4');
      const copy = result.querySelector('p');
      if (title) title.textContent = 'Check your inbox';
      if (copy) copy.textContent = 'Confirm your email address to receive notes from House of ENDE.';
    }
  }
  new MutationObserver(adapt).observe(embed,{childList:true,subtree:true});
  let started = false;
  function load() {
    if (started) return;
    started = true;
    window.ml = window.ml || function(){(window.ml.q=window.ml.q||[]).push(arguments)};
    window.ml('account','2877885');
    const script = document.createElement('script');
    script.src = 'https://assets.mailerlite.com/js/universal.js';
    script.async = true;
    document.head.append(script);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(entry=>entry.isIntersecting)) { io.disconnect(); load(); }
    },{rootMargin:'160px'});
    io.observe(section);
  } else { load(); }
  if (location.hash === '#house-notes') load();
  addEventListener('hashchange',()=>{ if (location.hash === '#house-notes') load(); });
  adapt();
})();
