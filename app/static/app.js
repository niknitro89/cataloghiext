'use strict';
let credential = '', config = null, statuses = [], timer = null;
function dirty() { $('save').textContent = 'Salva modifiche •'; }
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const split = (s) => s.split(',').map(x => x.trim()).filter(Boolean);
const date = (t, precision) => t ? (precision === 'day' ? new Date(t * 1000).toLocaleDateString('it-IT', {timeZone:'UTC'}) : new Date(t * 1000).toLocaleString('it-IT')) : 'Mai aggiornato';
async function api(path, body) {
  const r = await fetch('/api/' + path, {method: body === undefined ? 'GET' : 'POST', headers: {'Authorization':'Bearer ' + credential, 'Content-Type':'application/json'}, ...(body === undefined ? {} : {body: JSON.stringify(body)})});
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Richiesta non riuscita.');
  return data;
}
function notice(text, error = false) { $('notice').textContent = text; $('notice').className = error ? 'error' : ''; $('notice').hidden = false; }
function guard(fn) { return async (...args) => { try { await fn(...args); } catch (e) { notice(e.message, true); } }; }
const connectionKeys = ['source','refreshMinutes','maxPages','torznabUrl','torznabKey','extUrl','solverUrl','solverSession','tmdbKey','language','publicUrl'];
function readForm() {
  for (const key of connectionKeys) config[key] = ['refreshMinutes','maxPages'].includes(key) ? Number($(key).value) : $(key).value.trim();
  document.querySelectorAll('.catalog-card').forEach(card => {
    const cat = config.catalogs.find(c => c.id === card.dataset.id);
    for (const name of ['name','type','query','extCategory']) cat[name] = card.querySelector(`[data-field="${name}"]`).value.trim();
    for (const name of ['allKeywords','anyKeywords','excludeKeywords']) cat[name] = split(card.querySelector(`[data-field="${name}"]`).value);
    cat.minVotes = Number(card.querySelector('[data-field="minVotes"]').value);
    cat.minSeeders = Number(card.querySelector('[data-field="minSeeders"]').value);
    cat.resolutions = [...card.querySelectorAll('[data-resolution]:checked')].map(el => el.dataset.resolution);
  });
}
function connectionVisibility() {
  $('torznab-fields').hidden = $('source').value !== 'torznab';
  $('ext-fields').hidden = $('source').value !== 'ext';
  document.querySelectorAll('.catalog-card').forEach(updateSectionHelp);
}
function updateSectionHelp(card) {
  const select = card.querySelector('[data-field="extCategory"]');
  const kind = card.querySelector('[data-field="type"]').value;
  select.disabled = $('source').value !== 'ext';
  let help = 'Scegli dove cercare su EXT. TV corrisponde alle serie.';
  if (select.disabled) help = 'Disponibile con la sorgente EXT diretta. Torznab usa la categoria Film o Serie TV del catalogo.';
  else if (select.value === 'all') help = 'Cerca in tutte le sezioni EXT; il catalogo include solo film o serie compatibili con il tipo Stremio e gli altri filtri.';
  else if ((select.value === 'movies') !== (kind === 'movie')) help = 'La sezione scelta non corrisponde al tipo Stremio: i risultati saranno esclusi. Scegli un tipo compatibile oppure ALL.';
  card.querySelector('.section-help').textContent = help;
}
function renderConnections() {
  for (const key of connectionKeys) $(key).value = config[key];
  $('tmdb-key-status').textContent = config.tmdbKeyConfigured ? 'Chiave salvata. Lascia vuoto per conservarla.' : 'Non ancora configurata.';
  $('torznab-key-status').textContent = config.torznabKeyConfigured ? 'Chiave salvata. Lascia vuoto per conservarla.' : 'Non ancora configurata.';
  connectionVisibility();
}
const sorts = {
  published: ['Data pubblicazione release', 'Ultima release compatibile trovata su EXT.', 'Più recenti prima', 'Più vecchie prima'],
  released: ['Data uscita', 'Data TMDB; per le serie, il primo episodio.', 'Più recenti prima', 'Più vecchie prima'],
  rating: ['Valutazione utenti TMDB', 'Media dei voti degli utenti, da 0 a 10.', 'Voto più alto prima', 'Voto più basso prima'],
  votes: ['Numero di voti', 'Quante persone hanno votato su TMDB.', 'Più votati prima', 'Meno votati prima'],
  reviews: ['Numero di recensioni', 'Recensioni scritte su TMDB nella lingua scelta.', 'Più recensiti prima', 'Meno recensiti prima'],
  popularity: ['Popolarità TMDB', 'Indicatore di interesse; distinto dal voto medio.', 'Più popolari prima', 'Meno popolari prima'],
  quality: ['Qualità video', 'La risoluzione migliore tra le release compatibili.', '4K prima', 'Risoluzione più bassa prima'],
  seeders: ['Seeders', 'Il massimo rilevato tra le release compatibili.', 'Più seeders prima', 'Meno seeders prima'],
  releaseCount: ['Numero di release', 'Quante release compatibili sono in archivio.', 'Più release prima', 'Meno release prima'],
  title: ['Titolo alfabetico', 'Il titolo del film o della serie.', 'Z → A', 'A → Z']
};
const presets = {latest:['published'], cinema:['released','published'], rated:['rating','votes','published'], quality:['quality','published']};
function renderOrdering(card, cat, focusField) {
  cat.sortBy ||= [{field:'published',direction:'desc'}];
  const host = card.querySelector('.order-editor');
  const unused = Object.keys(sorts).filter(k => !cat.sortBy.some(r=>r.field===k));
  host.innerHTML = `<ol class="sort-list" aria-label="Priorità di ordinamento">${cat.sortBy.map((r,i)=>`<li class="sort-row" data-sort="${r.field}"><button class="drag-handle" draggable="true" aria-label="Trascina ${sorts[r.field][0]}; usa le frecce a destra per spostarlo" title="Trascina per cambiare priorità">⠿</button><span class="sort-number">${i+1}</span><div class="sort-name"><b>${sorts[r.field][0]}</b><small>${sorts[r.field][1]}</small></div><select data-direction="${r.field}" aria-label="Direzione: ${sorts[r.field][0]}"><option value="desc" ${r.direction==='desc'?'selected':''}>${sorts[r.field][2]}</option><option value="asc" ${r.direction==='asc'?'selected':''}>${sorts[r.field][3]}</option></select><div class="sort-actions"><button data-move="-1" ${i===0?'disabled':''} aria-label="Sposta su ${sorts[r.field][0]}">↑</button><button data-move="1" ${i===cat.sortBy.length-1?'disabled':''} aria-label="Sposta giù ${sorts[r.field][0]}">↓</button><button data-delete-sort ${cat.sortBy.length===1?'disabled':''} aria-label="Rimuovi ${sorts[r.field][0]}">×</button></div></li>`).join('')}</ol><div class="add-sort"><label>Aggiungi una priorità<select data-new-sort ${unused.length?'':'disabled'}><option value="">Scegli un criterio…</option>${unused.map(k=>`<option value="${k}">${sorts[k][0]}</option>`).join('')}</select></label><span class="muted">${cat.sortBy.length} di 10 criteri attivi</span></div>`;
  const update = (field) => { dirty(); renderOrdering(card,cat,field); };
  function move(field,to) {
    const from=cat.sortBy.findIndex(r=>r.field===field);
    if(from<0 || to<0 || to>=cat.sortBy.length || from===to) return;
    cat.sortBy.splice(to,0,cat.sortBy.splice(from,1)[0]); update(field);
    card.querySelector('.order-live').textContent=`${sorts[field][0]}: priorità ${to+1}`;
  }
  let dragged = null;
  host.querySelectorAll('.sort-row').forEach(row=> {
    const field=row.dataset.sort;
    row.querySelector('.drag-handle').ondragstart=e=>{ dragged=field; e.dataTransfer.setData('text/plain',field); e.dataTransfer.effectAllowed='move'; row.classList.add('dragging'); };
    row.querySelector('.drag-handle').ondragend=()=>{ dragged=null; host.querySelectorAll('.sort-row').forEach(x=>x.classList.remove('dragging','drop-target')); };
    row.ondragover=e=>{ if(dragged){ e.preventDefault(); e.dataTransfer.dropEffect='move'; row.classList.add('drop-target'); } };
    row.ondragleave=()=>row.classList.remove('drop-target');
    row.ondrop=e=>{ if(!dragged)return; e.preventDefault(); move(dragged,cat.sortBy.findIndex(r=>r.field===field)); dragged=null; };
    row.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>move(field,cat.sortBy.findIndex(r=>r.field===field)+Number(btn.dataset.move)));
    row.querySelector('[data-delete-sort]').onclick=()=>{ if(cat.sortBy.length>1){cat.sortBy=cat.sortBy.filter(r=>r.field!==field);update();} };
    row.querySelector('[data-direction]').onchange=e=>{cat.sortBy.find(r=>r.field===field).direction=e.target.value;dirty();};
  });
  host.querySelector('[data-new-sort]').onchange=e=>{if(e.target.value){cat.sortBy.push({field:e.target.value,direction:e.target.value==='title'?'asc':'desc'});update(e.target.value);}};
  if(focusField) host.querySelector(`[data-sort="${focusField}"] .drag-handle`)?.focus({preventScroll:true});
}
function renderCatalogs() {
  $('catalog-count').textContent = config.catalogs.length;
  $('catalog-list').innerHTML = config.catalogs.map((c, i) => `<article class="catalog-card" data-id="${esc(c.id)}"><div class="card-head"><div class="catalog-icon">${c.type === 'movie' ? '▤' : '▣'}</div><div><small>CATALOGO ${String(i+1).padStart(2,'0')} / ${c.type === 'movie' ? 'FILM' : 'SERIE TV'}</small><h3>${esc(c.name)}</h3></div><div class="card-actions"><button data-preview="${esc(c.id)}">Anteprima ordine ↗</button><button data-remove="${esc(c.id)}" class="danger">Elimina</button></div></div>
  <div class="form-grid"><label>Nome in Stremio<input data-field="name" value="${esc(c.name)}" maxlength="100"></label><label>Tipo di catalogo Stremio<select data-field="type"><option value="movie" ${c.type==='movie'?'selected':''}>Film</option><option value="series" ${c.type==='series'?'selected':''}>Serie TV</option></select></label></div>
  <details class="filters" open><summary><span>01 / Dove cercare e quali release includere</span><small>Sezione EXT · Parole nel nome · Qualità</small></summary><div class="filters-body"><label>Sezione in cui cercare su EXT<select data-field="extCategory">${[['movies','MOVIES — Film'],['tv','TV — Serie'],['all','ALL — Tutte le sezioni']].map(([value,label])=>`<option value="${value}" ${(c.extCategory || (c.type==='movie'?'movies':'tv'))===value?'selected':''}>${label}</option>`).join('')}</select><small class="section-help"></small></label><label>Ricerca inviata alla sorgente<input data-field="query" value="${esc(c.query)}" maxlength="200"><small>Ricerca ampia: i filtri seguenti vengono verificati su ogni risultato.</small></label><p class="release-filter-help">Filtra il nome completo della release, inclusi lingua, formato e gruppo. Separa parole o frasi con virgole. Maiuscole e separatori come punti o trattini non cambiano il risultato: ITA non corrisponde a DIGITAL.</p><div class="form-grid three"><label>Deve contenere tutte queste parole<input data-field="allKeywords" value="${esc(c.allKeywords.join(', '))}" placeholder="2026, ITA"><small>Separate da virgole; devono esserci tutte.</small></label><label>Deve contenere almeno una di queste parole<input data-field="anyKeywords" value="${esc(c.anyKeywords.join(', '))}" placeholder="WEB-DL, BluRay"><small>Vuoto = nessun requisito aggiuntivo.</small></label><label>Non deve contenere queste parole<input data-field="excludeKeywords" value="${esc(c.excludeKeywords.join(', '))}" placeholder="CAM, TS"><small>Basta una corrispondenza per escludere la release.</small></label></div><div class="form-grid"><div><label>Risoluzioni ammesse</label><div class="quality">${['2160p','1080p','720p'].map(q=>`<label><input type="checkbox" data-resolution="${q}" ${c.resolutions.includes(q)?'checked':''}>${q==='2160p'?'4K / 2160p':q}</label>`).join('')}</div></div><label>Seeders minimi<input data-field="minSeeders" type="number" min="0" max="100000" value="${c.minSeeders}"><small>0 include anche le release senza seeders segnalati.</small></label></div></div></details>
  <section class="ordering"><div class="order-heading"><div><span class="eyebrow">02 / COME MOSTRARLI</span><h3>Ordina per</h3></div><span class="priority-badge">In alto = più importante</span></div><p class="order-help">Trascina i criteri dal simbolo ⠿. Il primo decide l’ordine; gli altri risolvono i pari merito. Puoi usare anche le frecce ↑ ↓.</p><div class="presets"><span>Parti da:</span><button data-preset="latest">Nuove release</button><button data-preset="cinema">Uscite recenti</button><button data-preset="rated">Voti più alti</button><button data-preset="quality">Prima il 4K</button></div><div class="order-editor"></div><div class="order-live sr-only" role="status"></div><details class="rating-options"><summary>Opzioni voti e dati mancanti</summary><label>Numero minimo di voti per usare la valutazione<input data-field="minVotes" type="number" min="0" max="1000000" value="${c.minVotes||0}"><small>Ad esempio 50, per limitare l’effetto dei titoli con pochi voti. I film sotto soglia restano nel catalogo, con valutazione non disponibile.</small></label><p>I dati mancanti vanno in fondo, anche con ordine crescente. Voti e popolarità si aggiornano ogni 24 ore durante le scansioni; le recensioni vengono caricate se attivi il criterio.</p></details></section><div class="catalog-status" data-status="${esc(c.id)}">In attesa del primo aggiornamento.</div></article>`).join('') || '<div class="empty">Crea il tuo primo catalogo.</div>';
  document.querySelectorAll('.catalog-card').forEach(card=>{
    const cat=config.catalogs.find(c=>c.id===card.dataset.id); renderOrdering(card,cat);
    updateSectionHelp(card);
    for (const field of ['extCategory','type']) card.querySelector(`[data-field="${field}"]`).onchange=()=>updateSectionHelp(card);
    card.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{cat.sortBy=presets[b.dataset.preset].map(field=>({field,direction:'desc'}));dirty();renderOrdering(card,cat);});
    card.querySelector('[data-field="name"]').oninput=e=>{card.querySelector('.card-head h3').textContent=e.target.value;};
  });
  document.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => { readForm(); config.catalogs = config.catalogs.filter(c => c.id !== b.dataset.remove); renderCatalogs(); dirty(); notice('Catalogo rimosso dalla bozza. Salva per confermare.'); });
  document.querySelectorAll('[data-preview]').forEach(b => b.onclick = guard(() => preview(b.dataset.preview)));
  renderStatus();
}
function renderStatus() {
  document.querySelectorAll('[data-status]').forEach(el => {
    const s = statuses.find(x => x.id === el.dataset.status);
    if (!s) return;
    el.innerHTML = `<strong>${s.count || 0} titoli</strong> · ${s.archivedReleases || 0} release in archivio · ${esc(date(s.updated))}${s.scanned !== undefined ? `<br>${s.scanned} risultati letti nell’ultima scansione · ${(s.unresolved || []).length} titoli da associare` : ''}${s.error ? `<div class="error">${esc(s.error)}</div>` : ''}${(s.warnings || []).map(w => `<div class="warn">${esc(w)}</div>`).join('')}`;
  });
}
function manifestUrl() { return (config.publicUrl || location.origin).replace(/\/$/, '') + config.addonPath; }
function updateInstall() { $('install').href = manifestUrl().replace(/^https?:\/\//, 'stremio://'); }
async function poll() {
  const state = await api('status'); statuses = state.catalogs;
  $('sync-label').textContent = state.running ? 'Aggiornamento in corso' : statuses.some(s => s.error) ? 'Connessione da verificare' : 'In attesa del prossimo aggiornamento';
  $('sync-detail').textContent = state.progress || `${statuses.reduce((sum,s)=>sum+s.count,0)} titoli nei cataloghi · Intervallo ${config.refreshMinutes} minuti`;
  $('refresh').disabled = state.running; renderStatus(); renderMappings();
}
async function save() {
  readForm(); $('save').disabled = true;
  try { await api('config', config); config = await api('config'); renderConnections(); renderCatalogs(); updateInstall(); $('save').textContent = 'Salva configurazione ↗'; notice('Configurazione salvata. I filtri saranno applicati con la nuova scansione; il nuovo ordine è già attivo.'); await poll(); }
  finally { $('save').disabled = false; }
}
function metric(item, field, minVotes) {
  const stats=item.meta._ranking||{};
  if(field==='published')return date(item.published,item.datePrecision);
  if(field==='released')return stats.releaseDate || 'Non disponibile';
  if(field==='quality')return item.resolutions.join(' / ');
  if(field==='title')return item.meta.name;
  if(field==='rating' && (stats.votes||0)<Math.max(1,minVotes))return 'Voti insufficienti';
  const value=field==='seeders'?item.maxSeeders:field==='releaseCount'?item.releaseCount:stats[field];
  return value==null?'Non disponibile':Number(value).toLocaleString('it-IT',{maximumFractionDigits:2});
}
async function preview(id) {
  readForm(); const cat=config.catalogs.find(c=>c.id===id);
  const data = await api('preview/' + encodeURIComponent(id), {sortBy:cat.sortBy,minVotes:cat.minVotes});
  $('preview-title').textContent=cat.name;
  const missing=Object.entries(data.missing).filter(([,count])=>count).map(([field,count])=>`${sorts[field][0]}: ${count} titoli`);
  $('preview-info').textContent=`Anteprima dell’ordine in bozza sui titoli già raccolti (${data.items.length} di ${data.total}). Salva per applicarlo a Stremio. Le modifiche ai filtri richiedono salvataggio e nuova scansione.`;
  $('preview-missing').textContent=missing.length?`Dati non disponibili o sotto soglia — ${missing.join('; ')}. Se hai appena attivato un criterio, salva e attendi l’aggiornamento.`:'';
  $('preview-grid').innerHTML = data.items.map((item,i) => `<article class="preview-item"><span class="preview-rank">#${i+1}</span>${item.meta.poster ? `<img class="poster" loading="lazy" src="${esc(item.meta.poster)}" alt="Locandina di ${esc(item.meta.name)}">` : '<div class="poster">Locandina non disponibile</div>'}<h3>${esc(item.meta.name)}</h3><p>${esc(item.meta.releaseInfo)} · ${esc(item.meta.id)}</p><dl>${cat.sortBy.map(r=>`<dt>${sorts[r.field][0]}</dt><dd>${esc(metric(item,r.field,cat.minVotes))}</dd>`).join('')}</dl><p>${esc(item.release)}</p></article>`).join('') || '<p class="empty">Ancora nessun titolo. Salva la configurazione, aggiorna e controlla lo stato del catalogo.</p>';
  $('preview').showModal();
}
function renderMappings() {
  if ($('tab-matching').hidden || $('tab-matching').contains(document.activeElement)) return;
  const items = [...new Map(statuses.flatMap(s => s.unresolved || []).map(x => [x.key, x])).values()];
  $('unresolved-list').innerHTML = items.length ? '<div class="panel">' + items.map((x,i) => `<div class="mapping-row"><div><b>${esc(x.title)} ${esc(x.year)}</b><small>${esc(x.release)}</small></div><input data-map-input="${i}" placeholder="ID numerico TMDB" type="number" min="1" aria-label="ID TMDB di ${esc(x.title)}"><button data-map="${i}">Associa</button></div>`).join('') + '</div>' : '<div class="empty">Nessun titolo da associare dopo l’ultima scansione.</div>';
  document.querySelectorAll('[data-map]').forEach(b => b.onclick = guard(async () => {
    const x = items[Number(b.dataset.map)], value = document.querySelector(`[data-map-input="${b.dataset.map}"]`).value;
    if (!/^\d+$/.test(value) || Number(value) < 1) throw new Error('Inserisci l’ID numerico dalla pagina TMDB del film o della serie.');
    readForm(); config.overrides[x.key] = x.key.split('|')[0] + ':' + value;
    await api('config', config); notice('Associazione salvata. I cataloghi verranno ricalcolati.');
    renderMappings();
  }));
  $('override-list').innerHTML = Object.entries(config.overrides).map(([key,val],i) => `<div class="mapping-row"><div><b>${esc(key)}</b><small>${esc(val)}</small></div><button data-unmap="${i}" class="danger">Rimuovi</button></div>`).join('') || '<p class="muted">Nessuna associazione manuale.</p>';
  const keys = Object.keys(config.overrides);
  document.querySelectorAll('[data-unmap]').forEach(b => b.onclick = () => { delete config.overrides[keys[Number(b.dataset.unmap)]]; b.blur(); renderMappings(); notice('Associazione rimossa dalla bozza. Salva la configurazione.'); });
}
$('login-form').onsubmit = async (e) => {
  e.preventDefault(); credential = $('password').value;
  try { config = await api('config'); $('password').value = ''; $('login').hidden = true; $('workspace').hidden = false; renderConnections(); renderCatalogs(); updateInstall(); await poll(); timer = setInterval(() => poll().catch(e=>notice(e.message,true)),5000); }
  catch(e) { $('login-error').textContent = e.message; }
};
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active',x === b));
  for (const tab of ['catalogs','connections','matching']) $('tab-' + tab).hidden = tab !== b.dataset.tab;
  $('page-title').textContent = {catalogs:'I tuoi cataloghi.',connections:'Connessioni.',matching:'Associazioni TMDB.'}[b.dataset.tab];
  renderMappings();
});
$('source').onchange = connectionVisibility;
$('save').onclick = guard(save);
$('refresh').onclick = guard(async () => { await api('refresh', {}); notice('Aggiornamento richiesto sulla configurazione salvata.'); await poll(); });
$('add-catalog').onclick = () => { readForm(); const bytes = crypto.getRandomValues(new Uint32Array(2)); config.catalogs.push({id:'catalogo-' + [...bytes].map(n=>n.toString(16)).join(''), name:'Nuovo catalogo',type:'movie',extCategory:'movies',query:'ITA',allKeywords:['ITA'],anyKeywords:[],excludeKeywords:[],resolutions:['2160p','1080p'],minSeeders:0,minVotes:0,sortBy:[{field:'published',direction:'desc'}]}); renderCatalogs(); dirty(); $('catalog-list').lastElementChild.scrollIntoView({behavior:'smooth',block:'center'}); };
$('close-preview').onclick = () => $('preview').close();
$('copy-url').onclick = guard(async () => { const text = manifestUrl(); if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); notice('URL manifest copiato.'); } else { notice('URL manifest: ' + text); } });

$('workspace').addEventListener('input',e=>{if(e.target.matches('input,select'))dirty();});
