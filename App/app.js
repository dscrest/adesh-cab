/* ============================================================
   TAXI Console — application logic & navigation
   ============================================================ */

/* ---------- NAV MODEL ---------- */
const NAV = [
  { group: 'Operations' },
  { id:'dashboard', icon:'dashboard', label:'Dashboard' },
  { id:'customers', icon:'customers', label:'Customers' },
  { id:'corporate', icon:'corporate', label:'Corporate Client' },
  { icon:'driver', label:'Drivers', sub:[
    { id:'drivers-onboarded', label:'Onboarded' },
    { id:'drivers-applications', label:'Driver Applications' },
    { id:'drivers-docs', label:'Docs Updated' },
  ]},
  { icon:'booking', label:'Bookings', sub:[
    { id:'bookings-all', label:'All Bookings' },
    { id:'bookings-assign', label:'Assign a Driver' },
  ]},
  { id:'fleets', icon:'fleet', label:'Fleets' },
  { icon:'vehicle', label:'Vehicles', sub:[
    { id:'vehicle-types', label:'Vehicle Types' },
    { id:'vehicle-fleet', label:'Fleet Vehicles' },
  ]},
  { group: 'Finance' },
  { id:'payments', icon:'payment', label:'Payments' },
  { id:'agent-billing', icon:'billing', label:'Client Billing' },
];

const TITLES = {
  dashboard:['Operations','Dashboard'], customers:['Operations','Customers'], corporate:['Operations','Corporate Client'],
  'drivers-onboarded':['Drivers','Onboarded Drivers'], 'drivers-applications':['Drivers','Driver Applications'], 'drivers-docs':['Drivers','Document Status'],
  'bookings-all':['Bookings','All Bookings'], 'bookings-assign':['Bookings','Assign a Driver'],
  fleets:['Operations','Fleets'], 'vehicle-types':['Vehicles','Vehicle Types'], 'vehicle-fleet':['Vehicles','Fleet Vehicles'],
  payments:['Finance','Payments'], 'agent-billing':['Finance','Client Billing'],
};
const RENDER = {
  dashboard: renderDashboard, customers: renderCustomers, corporate: renderAgents,
  'drivers-onboarded': renderDrivers, 'drivers-applications': renderApplications, 'drivers-docs': renderDocs,
  'bookings-all': renderTrips, 'bookings-assign': renderBookForm, fleets: renderFleets,
  'vehicle-types': renderVehicleTypes, 'vehicle-fleet': renderVehicles, payments: renderPayments, 'agent-billing': renderSOA,
};

function buildNav() {
  const nav = document.getElementById('nav');
  nav.innerHTML = NAV.map(item => {
    if (item.group) return `<div class="nav-group">${item.group}</div>`;
    if (item.sub) {
      const subId = 'sub-' + item.label.toLowerCase().replace(/\s+/g,'-');
      return `<a class="parent" onclick="toggleSub('${subId}')">${icon(item.icon,18)} ${item.label} <span class="chev">${icon('chev',14)}</span></a>
        <div class="subnav" id="${subId}">${item.sub.map(s=>`<a data-page="${s.id}" onclick="go('${s.id}')">${s.label}</a>`).join('')}</div>`;
    }
    return `<a data-page="${item.id}" onclick="go('${item.id}')">${icon(item.icon,18)} ${item.label}</a>`;
  }).join('');
}
function toggleSub(id) { document.getElementById(id)?.classList.toggle('open'); }

function go(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#nav a').forEach(a => a.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (!page) return;
  page.classList.add('active');
  const link = document.querySelector(`#nav a[data-page="${id}"]`);
  if (link) {
    link.classList.add('active');
    const sub = link.closest('.subnav');
    if (sub) { sub.classList.add('open'); sub.previousElementSibling?.classList.add('open'); }
  }
  const [crumb, title] = TITLES[id] || ['', id];
  document.getElementById('crumb').textContent = crumb;
  document.getElementById('page-title').textContent = title;
  window.scrollTo({ top: 0 });
  RENDER[id]?.();
}

/* ---------- DASHBOARD ---------- */
function kpiCard(h, title, stats, footL, footV) {
  return `<div class="kpi" style="--h:${h}">
    <div class="kpi-head"><span class="kpi-dot"></span><span class="kpi-title">${title}</span></div>
    <div class="kpi-stats">${stats.map(s=>`<div class="kpi-stat"><div class="l">${s[0]}</div><div class="v">${s[1]}</div></div>`).join('')}</div>
    <div class="kpi-foot"><span class="l">${footL}</span><span class="v">${footV}</span></div>
  </div>`;
}
function renderDashboard() {
  const thisMonth = new Date().toISOString().slice(0,7);
  const completed = db.trips.filter(t => t.status === 'Completed');
  const todayB = db.trips.filter(t => daysSince(t.date) === 0).length;
  const weekB = db.trips.filter(t => daysSince(t.date) <= 7).length;
  const monthB = db.trips.filter(t => t.date.startsWith(thisMonth)).length;

  const revAll = completed.reduce((s,t)=>s+t.fare,0);
  const revWeek = completed.filter(t=>daysSince(t.date)<=7).reduce((s,t)=>s+t.fare,0);
  const revMonth = completed.filter(t=>t.date.startsWith(thisMonth)).reduce((s,t)=>s+t.fare,0);
  const revToday = completed.filter(t=>daysSince(t.date)===0).reduce((s,t)=>s+t.fare,0);

  const dIdle = db.drivers.filter(d=>d.availability==='Available').length;
  const dRide = db.drivers.filter(d=>d.availability==='On Trip').length;
  const dOff = db.drivers.filter(d=>d.availability==='Off Duty'||d.availability==='On Leave').length;

  const cDirect = db.customers.filter(c=>!c.agentId).length;
  const cCorp = db.customers.filter(c=>c.agentId).length;
  const cOut = db.customers.filter(c=>c.outstanding>0).length;

  const pending = db.trips.filter(t=>t.payStatus==='Pending'&&t.status==='Completed');
  const pendingAmt = pending.reduce((s,t)=>s+t.due,0);
  const overdueAmt = pending.filter(t=>daysSince(t.date)>7).reduce((s,t)=>s+t.due,0);
  const billedAmt = db.trips.filter(t=>t.payStatus==='Billed to Agent').reduce((s,t)=>s+t.fare,0);

  const vAvail = db.vehicles.filter(v=>v.status==='Available').length;
  const vTrip = db.vehicles.filter(v=>v.status==='On Trip').length;
  const vMaint = db.vehicles.filter(v=>v.status==='Maintenance').length;

  document.getElementById('kpi-grid').innerHTML =
    kpiCard(248, 'Bookings', [['Today',todayB],['This Week',weekB],['This Month',monthB]], 'Overall', db.trips.length) +
    kpiCard(155, 'Earnings', [['Today',fmt(revToday)],['This Week',fmt(revWeek)],['This Month',fmt(revMonth)]], 'Overall', fmt(revAll)) +
    kpiCard(64,  'Drivers', [['Idle',dIdle],['On Ride',dRide],['Offline',dOff]], 'Overall', db.drivers.length) +
    kpiCard(295, 'Customers', [['Direct',cDirect],['Corporate',cCorp],['Outstanding',cOut]], 'Overall', db.customers.length) +
    kpiCard(25,  'Payouts Due', [['Pending',fmt(pendingAmt)],['Overdue',fmt(overdueAmt)],['Billed',fmt(billedAmt)]], 'Overall', fmt(pendingAmt+billedAmt)) +
    kpiCard(200, 'Vehicles', [['Available',vAvail],['On Trip',vTrip],['Service',vMaint]], 'Overall', db.vehicles.length);

  // Driver applications (top 4)
  document.getElementById('dash-apps').innerHTML = db.applications.slice(0,4).map((a,i)=>`<tr>
    <td class="sr">${i+1}.</td>
    <td>${person(a.name)}</td>
    <td class="muted">${a.email}</td>
    <td class="muted num">${a.phone}</td>
    <td class="muted">${a.on}</td>
    <td>${appStatusBadge(a.status)}</td>
    <td><button class="btn-icon" title="Review" onclick="go('drivers-applications')">${icon('eye',16)}</button></td>
  </tr>`).join('');

  // Driver availability by city
  const cityMap = {};
  db.drivers.forEach(d => { (cityMap[d.currentCity] ||= {avail:0,total:0}); cityMap[d.currentCity].total++; if (d.availability==='Available') cityMap[d.currentCity].avail++; });
  document.getElementById('driver-city').innerHTML = Object.entries(cityMap).sort((a,b)=>b[1].total-a[1].total).map(([city,c])=>`
    <div class="mini-stat"><div class="city">${icon('pin',15)} ${city}</div>
      <div class="bar-wrap"><div class="bar-track"><div class="bar-fill" style="width:${c.total?Math.round(c.avail/c.total*100):0}%"></div></div>
      <span class="num" style="min-width:54px;text-align:right;color:var(--ink-2)"><b style="color:var(--ok)">${c.avail}</b> / ${c.total}</span></div>
    </div>`).join('');

  // Recent bookings
  const recent = [...db.trips].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  document.querySelector('#dash-trips tbody').innerHTML = recent.map(t=>`<tr>
    <td class="mono">${t.date.slice(5)}</td><td>${route(t.from,t.to)}</td><td>${driverName(t.driverId)}</td>
    <td class="right"><span class="money">${t.fare?fmt(t.fare):'<span class="muted" style="font-weight:400">—</span>'}</span></td>
    <td>${tripStatusBadge(t.status)}</td></tr>`).join('');
}

/* ---------- APPLICATIONS ---------- */
function renderApplications() {
  const sf = val('app-status-filter');
  const data = db.applications.filter(a => !sf || a.status === sf);
  document.getElementById('app-count').textContent = data.length;
  document.getElementById('apps-tbody').innerHTML = data.map((a,i)=>{
    let action = '<span class="muted" style="font-size:12px">—</span>';
    if (a.status === 'Pending') action = `<div style="display:inline-flex;gap:7px;justify-content:flex-end">
      <button class="btn btn-accent btn-sm" onclick="actApplication(${a.id},'Approved')">Approve</button>
      <button class="btn btn-outline btn-sm" onclick="actApplication(${a.id},'Rejected')">Reject</button></div>`;
    return `<tr>
      <td class="sr">${i+1}.</td>
      <td>${person(a.name)}</td>
      <td class="muted">${a.email}</td>
      <td class="muted num">${a.phone}</td>
      <td>${a.city}</td>
      <td class="muted">${a.on}</td>
      <td>${appStatusBadge(a.status)}</td>
      <td class="right">${action}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="8" class="empty">No applications match this filter</td></tr>';
}
function actApplication(id, status) {
  const a = db.applications.find(x=>x.id===id); if (!a) return;
  a.status = status;
  if (status === 'Approved') {
    db.drivers.push({ id: Math.max(0,...db.drivers.map(d=>d.id))+1, name:a.name, mobile:a.phone.replace(/\D/g,'').slice(-10),
      license:'PENDING', licExpiry:'', homeCity:a.city, currentCity:a.city, availability:'Off Duty', vehicleId:null, trips:0 });
  }
  renderApplications();
  toast(`${a.name} ${status.toLowerCase()}${status==='Approved'?' & added to roster':''}`);
}

/* ---------- DOCS ---------- */
function docState(dateStr) {
  if (!dateStr) return { cls:'b-neut', label:'Missing', pct:0 };
  const days = -daysSince(dateStr);
  if (days < 0) return { cls:'b-bad', label:'Expired', pct:0 };
  if (days < 60) return { cls:'b-warn', label:'Expiring', pct:60 };
  return { cls:'b-ok', label:'Valid', pct:100 };
}
function renderDocs() {
  let expiring = 0, expired = 0;
  const rows = db.drivers.map(d => {
    const v = db.vehicles.find(x=>x.id===d.vehicleId);
    const lic = docState(d.licExpiry);
    const ins = v ? docState(v.insExpiry) : { cls:'b-neut', label:'No vehicle', pct:0 };
    const puc = v ? docState(v.pucExpiry) : { cls:'b-neut', label:'No vehicle', pct:0 };
    const states = [lic, ins, puc];
    const valid = states.filter(s=>s.label==='Valid').length;
    const pct = Math.round(valid/3*100);
    if (states.some(s=>s.label==='Expired')) expired++;
    else if (states.some(s=>s.label==='Expiring')) expiring++;
    const meterColor = pct===100 ? 'var(--ok)' : pct>=66 ? 'var(--warn)' : 'var(--bad)';
    const overall = states.some(s=>s.label==='Expired') ? badge('Action needed',{'Action needed':'b-bad'})
                  : states.some(s=>s.label==='Expiring') ? badge('Review soon',{'Review soon':'b-warn'})
                  : badge('Compliant',{'Compliant':'b-ok'});
    return `<tr>
      <td>${person(d.name, v ? v.reg : 'No vehicle')}</td>
      <td>${d.licExpiry?`<span class="num">${d.licExpiry}</span> ${badge(lic.label,{[lic.label]:lic.cls})}`:'<span class="muted">—</span>'}</td>
      <td>${v?`<span class="num">${v.insExpiry}</span> ${badge(ins.label,{[ins.label]:ins.cls})}`:'<span class="muted">—</span>'}</td>
      <td>${v?`<span class="num">${v.pucExpiry}</span> ${badge(puc.label,{[puc.label]:puc.cls})}`:'<span class="muted">—</span>'}</td>
      <td><div class="doc-meter"><div class="dt"><div class="df" style="width:${pct}%;background:${meterColor}"></div></div><span class="num muted">${pct}%</span></div></td>
      <td>${overall}</td>
    </tr>`;
  }).join('');
  document.getElementById('docs-tbody').innerHTML = rows;
  document.getElementById('docs-summary').textContent = `${expired} expired · ${expiring} expiring soon`;
}

/* ---------- FLEETS ---------- */
function renderFleets() {
  const cities = {};
  db.drivers.forEach(d => { (cities[d.currentCity] ||= {drivers:0,avail:0,veh:0,onTrip:0}); cities[d.currentCity].drivers++; if (d.availability==='Available') cities[d.currentCity].avail++; });
  db.vehicles.forEach(v => { (cities[v.currentCity] ||= {drivers:0,avail:0,veh:0,onTrip:0}); cities[v.currentCity].veh++; if (v.status==='On Trip') cities[v.currentCity].onTrip++; });
  document.getElementById('fleets-grid').innerHTML = Object.entries(cities).sort((a,b)=>b[1].veh-a[1].veh).map(([city,c])=>`
    <div class="tile">
      <div class="th"><b>${city}</b><div class="ti">${icon('pin',20)}</div></div>
      <div class="trow"><span class="k">Vehicles</span><span class="vv">${c.veh}</span></div>
      <div class="trow"><span class="k">On trip now</span><span class="vv">${c.onTrip}</span></div>
      <div class="trow"><span class="k">Drivers</span><span class="vv">${c.drivers}</span></div>
      <div class="trow"><span class="k">Available drivers</span><span class="vv" style="color:var(--ok)">${c.avail}</span></div>
    </div>`).join('');
}

/* ---------- VEHICLE TYPES ---------- */
function renderVehicleTypes() {
  document.getElementById('types-grid').innerHTML = VEH_TYPES.map(type => {
    const list = db.vehicles.filter(v=>v.type===type);
    const avail = list.filter(v=>v.status==='Available').length;
    const r = TYPE_RATES[type] || {base:0,perKm:0};
    return `<div class="tile">
      <div class="th"><b>${type}</b><div class="ti">${icon('car',20)}</div></div>
      <div class="trow"><span class="k">Base fare</span><span class="vv">${fmt(r.base)}</span></div>
      <div class="trow"><span class="k">Per km</span><span class="vv">${fmt(r.perKm)}</span></div>
      <div class="trow"><span class="k">In fleet</span><span class="vv">${list.length}</span></div>
      <div class="trow"><span class="k">Available</span><span class="vv" style="color:${avail?'var(--ok)':'var(--ink-3)'}">${avail}</span></div>
    </div>`;
  }).join('');
}

/* ---------- VEHICLES ---------- */
function renderVehicles() {
  const search = val('veh-search').toLowerCase(), type = val('veh-type-filter'), status = val('veh-status-filter');
  const data = db.vehicles.filter(v =>
    (!search || v.reg.toLowerCase().includes(search) || v.model.toLowerCase().includes(search) || v.make.toLowerCase().includes(search)) &&
    (!type || v.type === type) && (!status || v.status === status));
  document.getElementById('veh-count').textContent = data.length;
  document.getElementById('vehicles-tbody').innerHTML = data.map(v => {
    const insExpired = new Date(v.insExpiry) < new Date();
    return `<tr>
      <td class="t-name mono">${v.reg}</td>
      <td><span class="pill">${v.type}</span></td>
      <td>${v.make} ${v.model} <span class="muted">· ${v.year}</span></td>
      <td class="num">${v.seats}</td>
      <td>${v.homeCity}</td>
      <td class="t-name">${v.currentCity}</td>
      <td>${vehStatusBadge(v.status)}</td>
      <td><span class="num" style="color:${insExpired?'var(--bad)':'var(--ink-2)'}">${v.insExpiry||'—'}</span></td>
      <td class="right"><button class="btn-icon" title="Edit" onclick="toast('Edit form coming soon')">${icon('edit',16)}</button></td>
    </tr>`;
  }).join('') || '<tr><td colspan="9" class="empty">No vehicles match your filters</td></tr>';
}

/* ---------- DRIVERS ---------- */
function renderDrivers() {
  const cities = [...new Set(db.drivers.map(d=>d.currentCity))].sort();
  const cf = document.getElementById('drv-city-filter'); const cur = cf.value;
  cf.innerHTML = '<option value="">All Cities</option>' + cities.map(c=>`<option ${c===cur?'selected':''}>${c}</option>`).join('');
  const search = val('drv-search').toLowerCase(), city = cf.value, avail = val('drv-avail-filter');
  const data = db.drivers.filter(d =>
    (!search || d.name.toLowerCase().includes(search) || d.mobile.includes(search)) &&
    (!city || d.currentCity === city) && (!avail || d.availability === avail));
  document.getElementById('drv-count').textContent = data.length;
  document.getElementById('drivers-tbody').innerHTML = data.map(d => `<tr>
    <td>${person(d.name)}</td>
    <td class="mono">${d.mobile}</td>
    <td class="mono muted">${d.license}</td>
    <td>${d.homeCity}</td>
    <td class="t-name">${d.currentCity}</td>
    <td>${availBadge(d.availability)}</td>
    <td>${d.vehicleId ? vehicleLabel(d.vehicleId) : '<span class="muted">—</span>'}</td>
    <td class="num">${d.trips}</td>
    <td class="right"><button class="btn btn-outline btn-sm" onclick="toggleDriverAvail(${d.id})">${d.availability==='Available'?'Set Off Duty':'Set Available'}</button></td>
  </tr>`).join('') || '<tr><td colspan="9" class="empty">No drivers match your filters</td></tr>';
}
function toggleDriverAvail(id) {
  const d = db.drivers.find(x=>x.id===id); if (!d) return;
  d.availability = d.availability === 'Available' ? 'Off Duty' : 'Available';
  renderDrivers();
}

/* ---------- CUSTOMERS ---------- */
function renderCustomers() {
  const search = val('cust-search').toLowerCase(), af = val('cust-agent-filter');
  const data = db.customers.filter(c =>
    (!search || c.name.toLowerCase().includes(search) || c.mobile.includes(search)) &&
    (af !== 'direct' || !c.agentId));
  document.getElementById('cust-count').textContent = data.length;
  document.getElementById('customers-tbody').innerHTML = data.map(c => `<tr>
    <td>${person(c.name, c.email)}</td>
    <td class="mono">${c.mobile}</td>
    <td>${c.city||'—'}</td>
    <td><span class="pill">${c.type}</span></td>
    <td>${c.agentId ? `<span style="color:var(--vio);font-weight:600">${agentName(c.agentId)}</span>` : '<span class="muted">Direct</span>'}</td>
    <td>${c.payPref}</td>
    <td>${c.payStatus==='Outstanding'?`<span class="badge b-bad">${fmt(c.outstanding)} due</span>`:'<span class="badge b-ok">Clear</span>'}</td>
    <td class="num">${c.trips}</td>
    <td class="right"><button class="btn-icon" title="Edit" onclick="toast('Edit form coming soon')">${icon('edit',16)}</button></td>
  </tr>`).join('') || '<tr><td colspan="9" class="empty">No customers match your filters</td></tr>';
}

/* ---------- AGENTS / CORPORATE ---------- */
function renderAgents() {
  document.getElementById('agt-count').textContent = db.agents.length;
  const ord = (n)=> n+(n===1?'st':n===2?'nd':n===3?'rd':'th');
  document.getElementById('agents-tbody').innerHTML = db.agents.map(a => {
    const util = a.creditLimit ? a.outstanding/a.creditLimit : 0;
    return `<tr>
      <td>${person(a.company, a.gst)}</td>
      <td>${a.contact}</td>
      <td class="mono">${a.mobile}</td>
      <td>${a.city}</td>
      <td class="num">${ord(a.billingDate)}</td>
      <td class="right"><span class="num">${fmt(a.creditLimit)}</span></td>
      <td class="right"><span class="money" style="color:${util>0.8?'var(--bad)':'var(--warn)'}">${fmt(a.outstanding)}</span></td>
      <td>${badge(a.status,{'Active':'b-ok','Inactive':'b-neut','Suspended':'b-bad'})}</td>
      <td class="right"><button class="btn-icon" title="Edit" onclick="toast('Edit form coming soon')">${icon('edit',16)}</button></td>
    </tr>`;
  }).join('') || '<tr><td colspan="9" class="empty">No corporate clients yet</td></tr>';
}

/* ---------- TRIPS ---------- */
function renderTrips() {
  const from = val('trip-from'), to = val('trip-to'), st = val('trip-status-filter'), pf = val('trip-pay-filter');
  const data = db.trips.filter(t =>
    (!from || t.date >= from) && (!to || t.date <= to) && (!st || t.status === st) && (!pf || t.payStatus === pf));
  data.sort((a,b)=>b.date.localeCompare(a.date));
  document.getElementById('trip-count').textContent = data.length;
  document.getElementById('trips-tbody').innerHTML = data.map(t => {
    let action = '';
    if (t.status === 'Requested') action = `<button class="btn btn-outline btn-sm" onclick="confirmTrip(${t.id})">Confirm</button>`;
    else if (t.status === 'Confirmed' || t.status === 'In Progress') action = `<button class="btn btn-accent btn-sm" onclick="openCompleteModal(${t.id})">Complete</button>`;
    return `<tr>
      <td class="cell-id">#${t.id}</td>
      <td class="mono">${t.date.slice(5)}</td>
      <td>${customerName(t.customerId)}${t.agentId?`<div class="muted" style="font-size:11.5px">via ${agentName(t.agentId)}</div>`:''}</td>
      <td>${route(t.from,t.to)}</td>
      <td><span class="muted">${t.type}</span></td>
      <td>${driverName(t.driverId)}</td>
      <td class="muted">${t.vehicleId?vehicleLabel(t.vehicleId):'—'}</td>
      <td class="right"><span class="money">${t.fare?fmt(t.fare):'<span class="muted" style="font-weight:400">est '+fmt(t.estFare)+'</span>'}</span></td>
      <td>${payStatusBadge(t.payStatus)}</td>
      <td>${tripStatusBadge(t.status)}</td>
      <td class="right">${action}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="11" class="empty">No bookings match your filters</td></tr>';
}
function clearTripFilters() { ['trip-from','trip-to','trip-status-filter','trip-pay-filter'].forEach(id=>document.getElementById(id).value=''); renderTrips(); }
function confirmTrip(id) { const t = db.trips.find(x=>x.id===id); if (!t) return; t.status='Confirmed'; renderTrips(); toast(`Trip #${id} confirmed`); }
function markPaid(id) { const t = db.trips.find(x=>x.id===id); if (!t) return; t.payStatus='Paid'; t.received=t.fare; t.due=0; renderPayments(); toast(`Trip #${id} marked paid`); }

/* ---------- BOOK RIDE ---------- */
let bookView = 'grid';
function renderBookForm() {
  const sel = document.getElementById('book-customer');
  sel.innerHTML = '<option value="">Select customer…</option>' +
    db.customers.map(c=>`<option value="${c.id}">${c.name} · ${c.mobile}${c.agentId?' — '+agentName(c.agentId):''}</option>`).join('');
  document.getElementById('book-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('book-msg').innerHTML = '';
  document.getElementById('drivers-box').innerHTML = '<span class="muted">Enter pickup city and vehicle type, then find available drivers.</span>';
  setBookView(bookView);
  renderGrid();
}
function setBookView(v) {
  bookView = v;
  document.getElementById('book-grid-view').style.display = v==='grid' ? 'block' : 'none';
  document.getElementById('book-form-view').style.display = v==='form' ? 'block' : 'none';
  document.getElementById('grid-actions').style.display = v==='grid' ? 'flex' : 'none';
  document.getElementById('seg-grid').classList.toggle('active', v==='grid');
  document.getElementById('seg-form').classList.toggle('active', v==='form');
}

let gridRows = [];
function blankRow() {
  return { rid:'r'+Math.random().toString(36).slice(2,8), customerId:'', date:new Date().toISOString().split('T')[0],
    from:'', to:'', type:'Intercity', dir:'Single Side', vtype:'', driverId:'', estFare:'', payMode:'Cash' };
}
function availableDrivers(city, vtype) {
  return db.drivers.filter(d =>
    d.availability === 'Available' && d.currentCity.toLowerCase() === (city||'').trim().toLowerCase() &&
    (!vtype || (d.vehicleId && db.vehicles.find(v=>v.id===d.vehicleId && v.type===vtype && v.status==='Available'))));
}
function rowState(r) {
  const filled = r.customerId || r.from || r.to;
  if (!filled) return 'empty';
  return (r.customerId && r.date && r.from.trim() && r.to.trim()) ? 'ready' : 'partial';
}
function driverOptions(r) {
  const avail = availableDrivers(r.from, r.vtype);
  let html = '<option value="">— assign later —</option>';
  if (avail.length) html += avail.map(d=>`<option value="${d.id}" ${String(d.id)===String(r.driverId)?'selected':''}>${d.name}</option>`).join('');
  else if ((r.from||'').trim()) html += '<option value="" disabled>No driver free here</option>';
  return html;
}
function renderGrid() {
  if (gridRows.length === 0) for (let i=0;i<4;i++) gridRows.push(blankRow());
  const custOpt = (v) => db.customers.map(c=>`<option value="${c.id}" ${String(c.id)===String(v)?'selected':''}>${c.name} · ${c.mobile}</option>`).join('');
  const sel = (opts, v) => opts.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('');
  document.getElementById('grid-tbody').innerHTML = gridRows.map((r,i) => {
    const st = rowState(r);
    return `<tr data-rid="${r.rid}">
      <td><div class="grid-rownum ${st}">${i+1}</div></td>
      <td data-idx="${i}" data-field="customerId"><select class="cell"><option value="">Customer…</option>${custOpt(r.customerId)}</select></td>
      <td data-idx="${i}" data-field="date"><input class="cell num" type="date" value="${r.date}"></td>
      <td data-idx="${i}" data-field="from"><input class="cell" type="text" placeholder="Pickup" value="${r.from}"></td>
      <td data-idx="${i}" data-field="to"><input class="cell" type="text" placeholder="Drop" value="${r.to}"></td>
      <td data-idx="${i}" data-field="type"><select class="cell">${sel(['Intercity','Intracity'], r.type)}</select></td>
      <td data-idx="${i}" data-field="dir"><select class="cell">${sel(['Single Side','Round Trip'], r.dir)}</select></td>
      <td data-idx="${i}" data-field="vtype"><select class="cell"><option value="">Any</option>${sel(VEH_TYPES, r.vtype)}</select></td>
      <td data-idx="${i}" data-field="driverId" class="cell-driver"><select class="cell">${driverOptions(r)}</select></td>
      <td data-idx="${i}" data-field="estFare"><input class="cell num" type="number" placeholder="₹0" value="${r.estFare}"></td>
      <td data-idx="${i}" data-field="payMode"><select class="cell">${sel(PAY_MODES, r.payMode)}</select></td>
      <td><button class="grid-rm" title="Remove row" onclick="removeGridRow('${r.rid}')">${icon('plus',15)}</button></td>
    </tr>`;
  }).join('');
  updateGridSummary();
}
function onGridEdit(e) {
  const cell = e.target.closest('[data-field]'); if (!cell) return;
  const i = +cell.dataset.idx, field = cell.dataset.field;
  gridRows[i][field] = e.target.value;
  if (field === 'from' || field === 'vtype') {
    const r = gridRows[i];
    if (!availableDrivers(r.from, r.vtype).some(d=>String(d.id)===String(r.driverId))) r.driverId = '';
    const drvCell = document.querySelector(`#grid-tbody tr[data-rid="${r.rid}"] .cell-driver select`);
    if (drvCell) drvCell.innerHTML = driverOptions(r);
  }
  const rn = document.querySelector(`#grid-tbody tr[data-rid="${gridRows[i].rid}"] .grid-rownum`);
  if (rn) rn.className = 'grid-rownum ' + rowState(gridRows[i]);
  updateGridSummary();
}
function updateGridSummary() {
  const ready = gridRows.filter(r=>rowState(r)==='ready').length;
  const partial = gridRows.filter(r=>rowState(r)==='partial').length;
  document.getElementById('grid-summary').innerHTML = `<b>${ready}</b> ready${partial?` · <span style="color:var(--warn)">${partial} incomplete</span>`:''}`;
}
function addGridRow(focus) {
  const r = blankRow(); gridRows.push(r); renderGrid();
  if (focus) document.querySelector(`#grid-tbody tr[data-rid="${r.rid}"] [data-field="customerId"] select`)?.focus();
}
function removeGridRow(rid) {
  gridRows = gridRows.filter(r=>r.rid!==rid);
  if (gridRows.length === 0) gridRows.push(blankRow());
  renderGrid();
}
function bookAllGrid() {
  const msg = document.getElementById('grid-msg');
  const ready = gridRows.filter(r=>rowState(r)==='ready');
  const partial = gridRows.filter(r=>rowState(r)==='partial');
  if (!ready.length) { msg.innerHTML = `<div class="alert alert-warn">${icon('alert',17)}<div>No complete rows yet. Each booking needs a <b>customer</b>, <b>date</b>, <b>pickup</b> and <b>drop</b> city.</div></div>`; return; }
  let booked = 0;
  ready.forEach(r => {
    const cust = db.customers.find(c=>c.id===parseInt(r.customerId)); if (!cust) return;
    const drvId = parseInt(r.driverId) || null;
    const drv = drvId ? db.drivers.find(d=>d.id===drvId) : null;
    const veh = drv && drv.vehicleId ? db.vehicles.find(v=>v.id===drv.vehicleId) : null;
    db.trips.push({ id: db.nextTripId++, date:r.date, customerId:cust.id, agentId:cust.agentId||null,
      driverId:drvId, vehicleId:veh?veh.id:null, type:r.type, direction:r.dir, from:r.from.trim(), to:r.to.trim(),
      estFare:parseFloat(r.estFare)||0, fare:0, received:0, due:0, payMode:r.payMode, payStatus:'Pending', status: drv ? 'Confirmed' : 'Requested' });
    if (drv) { drv.availability = 'On Trip'; if (veh) veh.status = 'On Trip'; }
    booked++;
  });
  gridRows = gridRows.filter(r=>rowState(r)==='partial');
  while (gridRows.length < 3) gridRows.push(blankRow());
  renderGrid();
  toast(`${booked} ride${booked>1?'s':''} booked`);
  msg.innerHTML = `<div class="alert alert-info">${icon('check',17)}<div><b>${booked}</b> ride${booked>1?'s':''} saved.${partial.length?` ${partial.length} incomplete row${partial.length>1?'s':''} kept.`:''} <a onclick="go('bookings-all')">View bookings →</a></div></div>`;
}
function findDrivers() {
  const city = val('book-from').trim(), vtype = val('book-veh-type');
  const box = document.getElementById('drivers-box');
  const drvSel = document.getElementById('book-driver'), vehSel = document.getElementById('book-vehicle');
  if (!city || !vtype) { box.innerHTML = '<span class="muted">Enter pickup city and vehicle type first.</span>'; return; }
  const avail = db.drivers.filter(d => d.currentCity.toLowerCase() === city.toLowerCase() && d.availability === 'Available' && d.vehicleId &&
    db.vehicles.find(v=>v.id===d.vehicleId && v.type===vtype && v.status==='Available'));
  drvSel.innerHTML = '<option value="">Select driver…</option>';
  vehSel.innerHTML = '<option value="">Auto-assigned from driver</option>';
  if (!avail.length) { box.innerHTML = `<div class="alert alert-bad">${icon('alert',17)}<div>No available <b>${vtype}</b> drivers in <b>${city}</b>. Try a nearby city or reschedule.</div></div>`; return; }
  box.innerHTML = avail.map(d => { const v = db.vehicles.find(x=>x.id===d.vehicleId);
    return `<div class="driver-card">${avatar(d.name)}<div class="meta"><b>${d.name}</b><span>${v.make} ${v.model} · ${v.reg} · ${v.seats} seats</span></div><span class="badge b-ok">Available</span></div>`; }).join('');
  avail.forEach(d => { drvSel.innerHTML += `<option value="${d.id}">${d.name} · ${d.mobile}</option>`;
    const v = db.vehicles.find(x=>x.id===d.vehicleId); vehSel.innerHTML += `<option value="${v.id}">${v.make} ${v.model} (${v.reg})</option>`; });
}
function bookRide() {
  const custId = parseInt(val('book-customer')), date = val('book-date'), from = val('book-from').trim(), to = val('book-to').trim(),
        drvId = parseInt(val('book-driver')), vehId = parseInt(val('book-vehicle')), type = val('book-trip-type'),
        dir = val('book-direction'), payMode = val('book-pay-mode'), estFare = parseFloat(val('book-est-fare'))||0;
  const msg = document.getElementById('book-msg');
  if (!custId || !date || !from || !to || !drvId || !vehId) { msg.innerHTML = `<div class="alert alert-warn">${icon('alert',17)}<div>Please complete all required fields and select a driver & vehicle.</div></div>`; return; }
  const cust = db.customers.find(c=>c.id===custId);
  const trip = { id: db.nextTripId++, date, customerId:custId, agentId:cust.agentId||null, driverId:drvId, vehicleId:vehId, type, direction:dir, from, to,
    estFare, fare:0, received:0, due:0, payMode, payStatus:'Pending', status:'Confirmed' };
  const drv = db.drivers.find(d=>d.id===drvId), veh = db.vehicles.find(v=>v.id===vehId);
  drv.availability = 'On Trip'; veh.status = 'On Trip';
  db.trips.push(trip);
  msg.innerHTML = `<div class="alert alert-info">${icon('check',17)}<div>Trip <b>#${trip.id}</b> booked — ${drv.name} assigned. Opening bookings…</div></div>`;
  setTimeout(()=>go('bookings-all'), 1100);
}

/* ---------- COMPLETE TRIP ---------- */
let completingTripId = null;
function openCompleteModal(id) {
  completingTripId = id;
  const t = db.trips.find(x=>x.id===id), d = db.drivers.find(x=>x.id===t.driverId);
  document.getElementById('complete-info').innerHTML =
    `<div style="display:flex;justify-content:space-between;align-items:center"><div><div class="cell-id" style="margin-bottom:2px">Trip #${t.id}</div>${route(t.from,t.to)}</div><div style="text-align:right"><div class="muted" style="font-size:11px">Est. Fare</div><div class="money">${fmt(t.estFare)}</div></div></div><div class="muted" style="font-size:12px;margin-top:8px">Driver: ${d?d.name:'—'}</div>`;
  document.getElementById('comp-fare').value = t.estFare || '';
  ['comp-dist','comp-received','comp-ref'].forEach(i=>document.getElementById(i).value='');
  document.getElementById('comp-toll').value = 0; document.getElementById('comp-allowance').value = 0;
  openModal('complete-modal');
}
function completeTrip() {
  const t = db.trips.find(x=>x.id===completingTripId); if (!t) return;
  const fare = parseFloat(val('comp-fare'))||0, received = parseFloat(val('comp-received'))||0;
  t.fare = fare + (parseFloat(val('comp-toll'))||0) + (parseFloat(val('comp-allowance'))||0);
  t.received = received;
  t.due = t.payMode === 'Agent Account' ? 0 : Math.max(0, t.fare - received);
  t.payStatus = t.payMode === 'Agent Account' ? 'Billed to Agent' : (t.due === 0 ? 'Paid' : (received > 0 ? 'Partial' : 'Pending'));
  t.status = 'Completed';
  const drv = db.drivers.find(d=>d.id===t.driverId);
  if (drv) { drv.currentCity = t.to; drv.availability = 'Available'; drv.trips++; }
  const veh = db.vehicles.find(v=>v.id===t.vehicleId);
  if (veh) { veh.currentCity = t.to; veh.status = 'Available'; }
  if (t.agentId) { const ag = db.agents.find(a=>a.id===t.agentId); if (ag) ag.outstanding += t.fare; }
  const cust = db.customers.find(c=>c.id===t.customerId); if (cust) cust.trips++;
  closeModal('complete-modal'); renderTrips();
  toast(`Trip #${t.id} completed · ${drv?.name} now in ${t.to}`);
}

/* ---------- PAYMENTS ---------- */
function renderPayments() {
  const from = val('pay-from'), to = val('pay-to'), status = val('pay-status-filter');
  let data = db.trips.filter(t => (!from || t.date >= from) && (!to || t.date <= to));
  if (status === 'Pending') data = data.filter(t=>t.payStatus==='Pending'&&t.status==='Completed');
  else if (status === 'Paid') data = data.filter(t=>t.payStatus==='Paid');
  else if (status === 'Overdue') data = data.filter(t=>t.payStatus==='Pending'&&daysSince(t.date)>7&&t.status==='Completed');
  else if (status === 'Billed to Agent') data = data.filter(t=>t.payStatus==='Billed to Agent');
  else data = data.filter(t=>t.status==='Completed'||t.payStatus!=='Pending');
  data.sort((a,b)=>b.date.localeCompare(a.date));

  const pendingAmt = db.trips.filter(t=>t.payStatus==='Pending'&&t.status==='Completed').reduce((s,t)=>s+t.due,0);
  const overdueAmt = db.trips.filter(t=>t.payStatus==='Pending'&&daysSince(t.date)>7&&t.status==='Completed').reduce((s,t)=>s+t.due,0);
  const collectedAmt = data.filter(t=>t.payStatus==='Paid').reduce((s,t)=>s+t.received,0);
  const agentAmt = data.filter(t=>t.payStatus==='Billed to Agent').reduce((s,t)=>s+t.fare,0);
  document.getElementById('pay-kpi-pending').textContent = fmt(pendingAmt);
  document.getElementById('pay-kpi-overdue').textContent = fmt(overdueAmt);
  document.getElementById('pay-kpi-collected').textContent = fmt(collectedAmt);
  document.getElementById('pay-kpi-agent').textContent = fmt(agentAmt);

  document.getElementById('payments-tbody').innerHTML = data.map(t => {
    const days = daysSince(t.date), od = days>7 && t.payStatus==='Pending';
    const payer = t.agentId ? agentName(t.agentId) : customerName(t.customerId);
    return `<tr>
      <td class="cell-id">#${t.id}</td>
      <td class="mono">${t.date.slice(5)}</td>
      <td>${payer}</td>
      <td>${route(t.from,t.to)}</td>
      <td class="right"><span class="money">${fmt(t.fare)}</span></td>
      <td class="right"><span class="money recv">${fmt(t.received)}</span></td>
      <td class="right"><span class="money ${t.due>0?'due':''}">${fmt(t.due)}</span></td>
      <td class="muted">${t.payMode}</td>
      <td class="right"><span class="num" style="color:${od?'var(--bad)':'var(--ink-3)'};font-weight:${od?600:400}">${days}d</span></td>
      <td>${payStatusBadge(t.payStatus)}</td>
      <td class="right">${t.payStatus==='Pending'&&t.status==='Completed'?`<button class="btn btn-accent btn-sm" onclick="markPaid(${t.id})">Mark Paid</button>`:''}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="11" class="empty">No records match your filters</td></tr>';
}
function clearPayFilters() { ['pay-from','pay-to','pay-status-filter'].forEach(id=>document.getElementById(id).value=''); renderPayments(); }

/* ---------- SOA ---------- */
function renderSOA() {
  document.getElementById('soa-tbody').innerHTML = db.soa.map(s => `<tr>
    <td>${person(agentName(s.agentId))}</td>
    <td class="mono">${s.periodStart.slice(0,7)}</td>
    <td class="num">${s.trips}</td>
    <td class="right"><span class="money">${fmt(s.total)}</span></td>
    <td class="right"><span class="money recv">${fmt(s.paid)}</span></td>
    <td class="right"><span class="money ${s.balance>0?'due':''}">${fmt(s.balance)}</span></td>
    <td class="mono">${s.dueDate}</td>
    <td>${badge(s.status,{'Draft':'b-neut','Sent':'b-info','Partially Paid':'b-warn','Paid':'b-ok','Overdue':'b-bad'})}</td>
    <td class="right"><button class="btn btn-outline btn-sm" onclick="recordAgentPayment(${s.id})">Record Payment</button></td>
  </tr>`).join('') || '<tr><td colspan="9" class="empty">No statements generated yet</td></tr>';
}
function generateSOA() {
  const today = new Date().toISOString().split('T')[0], month = today.slice(0,7), start = month + '-01';
  const end = new Date(new Date().getFullYear(), new Date().getMonth()+1, 0).toISOString().split('T')[0];
  let added = 0;
  db.agents.filter(a=>a.status==='Active').forEach(a => {
    if (db.soa.find(s=>s.agentId===a.id && s.periodStart===start)) return;
    const trips = db.trips.filter(t=>t.agentId===a.id && t.date>=start && t.date<=end && t.status==='Completed');
    const total = trips.reduce((s,t)=>s+t.fare,0);
    const dueDate = new Date(new Date().getFullYear(), new Date().getMonth()+1, a.billingDate + a.payTerms).toISOString().split('T')[0];
    db.soa.push({ id: db.soa.length+1, agentId:a.id, periodStart:start, periodEnd:end, billingDate:today, dueDate,
      trips:trips.length, total, prevOutstanding:a.outstanding-total, netPayable:a.outstanding, paid:0, balance:a.outstanding, status:'Sent' });
    added++;
  });
  renderSOA();
  toast(added ? `Generated ${added} statement${added>1?'s':''}` : 'Statements already current');
}
function recordAgentPayment(soaId) {
  const amt = parseFloat(prompt('Enter payment amount received (₹):'));
  if (!amt || isNaN(amt)) return;
  const soa = db.soa.find(s=>s.id===soaId); if (!soa) return;
  soa.paid += amt; soa.balance = Math.max(0, soa.netPayable - soa.paid);
  soa.status = soa.balance === 0 ? 'Paid' : 'Partially Paid';
  const ag = db.agents.find(a=>a.id===soa.agentId); if (ag) ag.outstanding = Math.max(0, ag.outstanding - amt);
  renderSOA();
  toast(`${fmt(amt)} recorded for ${agentName(soa.agentId)}`);
}

/* ---------- SAVE FUNCTIONS ---------- */
function saveVehicle() {
  const reg = val('v-reg').trim();
  if (!reg) { toast('Registration number required'); return; }
  if (db.vehicles.find(v=>v.reg===reg)) { toast('Vehicle already exists'); return; }
  const homeCity = val('v-home-city').trim() || 'Unknown';
  db.vehicles.push({ id: Math.max(0,...db.vehicles.map(v=>v.id))+1, reg, type:val('v-type'), make:val('v-make'), model:val('v-model'),
    year:val('v-year'), fuel:val('v-fuel'), seats:parseInt(val('v-seats'))||5, ac:val('v-ac')==='1', homeCity, currentCity:homeCity,
    status:'Available', insExpiry:val('v-ins'), pucExpiry:val('v-puc'), owner:val('v-owner') });
  closeModal('vehicle-modal'); go('vehicle-fleet'); toast('Vehicle added');
}
function saveDriver() {
  const name = val('d-name').trim(), mobile = val('d-mobile').trim();
  if (!name || !mobile) { toast('Name and mobile required'); return; }
  db.drivers.push({ id: Math.max(0,...db.drivers.map(d=>d.id))+1, name, mobile, license:val('d-license'), licExpiry:val('d-lic-exp'),
    homeCity:val('d-home'), currentCity:val('d-current')||val('d-home'), availability:val('d-avail'), vehicleId:parseInt(val('d-vehicle'))||null, trips:0 });
  closeModal('driver-modal'); go('drivers-onboarded'); toast('Driver added');
}
function saveCustomer() {
  const name = val('c-name').trim(), mobile = val('c-mobile').trim();
  if (!name || !mobile) { toast('Name and mobile required'); return; }
  db.customers.push({ id: Math.max(0,...db.customers.map(c=>c.id))+1, name, mobile, email:val('c-email'), city:val('c-city'),
    type:val('c-type'), agentId:parseInt(val('c-agent'))||null, payPref:val('c-pay-pref'), payStatus:'Clear', outstanding:0, trips:0 });
  closeModal('customer-modal'); go('customers'); toast('Customer added');
}
function saveAgent() {
  const company = val('a-company').trim(), mobile = val('a-mobile').trim();
  if (!company || !mobile) { toast('Company name and mobile required'); return; }
  db.agents.push({ id: Math.max(0,...db.agents.map(a=>a.id))+1, company, contact:val('a-contact'), mobile, email:val('a-email'),
    city:val('a-city'), gst:val('a-gst'), billingDate:parseInt(val('a-billing-date'))||1, payTerms:parseInt(val('a-pay-terms'))||15,
    creditLimit:parseFloat(val('a-credit'))||0, outstanding:0, status:val('a-status') });
  closeModal('agent-modal'); go('corporate'); toast('Corporate client added');
}
function populateModalSelects() {
  const agentOpts = db.agents.map(a=>`<option value="${a.id}">${a.company}</option>`).join('');
  document.getElementById('c-agent').innerHTML = '<option value="">Direct customer</option>' + agentOpts;
  const vehOpts = db.vehicles.filter(v=>v.status==='Available').map(v=>`<option value="${v.id}">${v.reg} (${v.type})</option>`).join('');
  document.getElementById('d-vehicle').innerHTML = '<option value="">None</option>' + vehOpts;
}
function openModal(id) { populateModalSelects(); document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  seedData();
  buildNav();
  document.querySelectorAll('.modal-overlay').forEach(m => m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(m=>m.classList.remove('open')); });
  const gt = document.getElementById('grid-tbody');
  gt.addEventListener('input', onGridEdit);
  gt.addEventListener('change', onGridEdit);
  gt.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      const tr = e.target.closest('tr');
      if (tr && tr.parentElement.lastElementChild === tr) { e.preventDefault(); addGridRow(true); }
    }
  });
  go('dashboard');
});
