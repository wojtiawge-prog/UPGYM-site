// Publieke website: haalt teksten, rooster en prijzen van de server en verstuurt aanvragen.
// Bevat geen ledengegevens. Daarna wordt site.js geladen.
(() => {
  const CFG = window.UPG_CFG, H = { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key };
  const base = () => { const s = JSON.parse(JSON.stringify(window.UPG_BASE)); return s; };
  const put = (srv) => {
    const s = base();
    if (srv) {
      ['schedule', 'types', 'plans', 'coaches'].forEach((k) => { if (srv[k]) s[k] = srv[k]; });
      if (srv.site && srv.site.pub) s.site = { ...s.site, pub: srv.site.pub };
    }
    s.members = []; s.leads = []; s.entries = []; localStorage.setItem(UPG.KEY, JSON.stringify(s));
  };
  const boot = () => { const sc = document.createElement('script'); sc.src = 'assets/site.js?v=' + CFG.v; document.body.appendChild(sc); };
  if (!localStorage.getItem(UPG.KEY)) put(null);
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 3500);
  fetch(`${CFG.url}/rest/v1/site_public?select=data&gym_id=eq.${CFG.gymId}`, { headers: H, signal: ctl.signal })
    .then((r) => r.ok ? r.json() : null).then((rows) => { if (rows && rows[0]) put(rows[0].data); })
    .catch(() => {}).finally(() => { clearTimeout(t); boot(); });

  window.UPG_LEAD = async (L, form) => {
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    const row = { gym_id: CFG.gymId, name: L.name, phone: L.phone, goal: L.goal, msg: L.msg || null, lang: L.lang, ref: L.ref || null, consent: true };
    try {
      const r = await fetch(`${CFG.url}/rest/v1/leads`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); document.getElementById('ok').style.display = 'block';
    } catch {
      alert(document.documentElement.lang === 'nl' ? 'Versturen lukte niet. Probeer het opnieuw of stuur ons een WhatsApp.' : document.documentElement.lang === 'pl' ? 'Nie udało się wysłać. Spróbuj ponownie albo napisz na WhatsApp.' : 'Sending failed. Please try again or send us a WhatsApp.');
    } finally { btn.disabled = false; }
  };
})();
