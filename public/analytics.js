(() => {
  const id = 'G-RQKR602C0P';
  const key = 'americapulse-analytics-consent';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch {}
  let started = false;
  const banner = document.createElement('section');
  banner.className = 'panel';
  banner.setAttribute('aria-label', 'Analytics preferences');
  banner.style.cssText = 'margin:12px auto;max-width:1120px;padding:14px 20px';
  banner.innerHTML = '<p>AmericaPulse uses optional Google Analytics to understand visits and improve the dashboard. <a href="/privacy.html">Privacy details</a>.</p><div class="hero-actions"><button type="button" data-choice="yes">Allow analytics</button><button type="button" data-choice="no">No thanks</button></div>';
  function start() {
    if (started) return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', id, {allow_google_signals:false, allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function select(value) {
    choice = value;
    try { localStorage.setItem(key, choice); } catch {}
    banner.hidden = true;
    if (choice === 'yes') start();
    else if (started) {
      window['ga-disable-' + id] = true;
      window.gtag('consent', 'update', {analytics_storage:'denied'});
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (name === '_ga' || name.startsWith('_ga_')) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; SameSite=Lax';
        }
      }
      location.reload();
    }
  }
  banner.addEventListener('click', event => {
    const button = event.target.closest('button[data-choice]');
    if (button) select(button.dataset.choice);
  });
  const main = document.querySelector('main');
  if (main) main.prepend(banner);
  banner.hidden = choice === 'yes' || choice === 'no';
  document.querySelectorAll('[data-analytics-settings]').forEach(button => {
    button.addEventListener('click', () => { banner.hidden = false; banner.scrollIntoView({behavior:'smooth'}); });
  });
  if (choice === 'yes') start();
})();
