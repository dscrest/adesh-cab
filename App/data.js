/* ============================================================
   TAXI Console — data store, icons & shared helpers
   ============================================================ */

const I = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  customers: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6a3 3 0 0 1 0 6"/><path d="M18 19a5 5 0 0 0-3-4.6"/>',
  corporate: '<path d="M3 21V8l9-5 9 5v13"/><path d="M9 21v-6h6v6"/><path d="M9 11h.01M15 11h.01"/>',
  driver: '<circle cx="12" cy="7" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>',
  booking: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>',
  fleet: '<path d="M3 13l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5"/><path d="M3 13h18v4H3z"/><circle cx="7" cy="17.5" r="1.3"/><circle cx="17" cy="17.5" r="1.3"/>',
  car: '<path d="M5 17H3v-4l2-5h12l2 5v4h-2"/><path d="M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  vehicle: '<path d="M5 17h14M6.5 17l-1.2-5.4A2 2 0 0 1 7.2 9h9.6a2 2 0 0 1 1.9 2.6L17.5 17"/><circle cx="7.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
  payment: '<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/><path d="M6 15h3"/>',
  billing: '<path d="M6 2.5h8l4 4V21a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 21z"/><path d="M14 2.5V7h4"/><path d="M9 13h6M9 16.5h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="2.6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.3 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.3a2 2 0 0 0-3.4 0z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',
  chev: '<path d="m4 6 4 4 4-4"/>',
};
function icon(name, w) { return `<svg viewBox="0 0 24 24" width="${w||24}" height="${w||24}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[name]||''}</svg>`; }

let db = { vehicles: [], drivers: [], customers: [], agents: [], trips: [], soa: [], applications: [], nextTripId: 1007 };

function seedData() {
  db.vehicles = [
    { id:1, reg:'MH12AB1234', type:'Sedan', make:'Maruti', model:'Dzire', year:2022, fuel:'Petrol', seats:5, ac:true, homeCity:'Mumbai', currentCity:'Mumbai', status:'Available', insExpiry:'2027-03-31', pucExpiry:'2026-09-30', owner:'Company' },
    { id:2, reg:'MH14CD5678', type:'SUV', make:'Toyota', model:'Innova', year:2021, fuel:'Diesel', seats:7, ac:true, homeCity:'Mumbai', currentCity:'Pune', status:'Available', insExpiry:'2026-11-30', pucExpiry:'2026-08-15', owner:'Company' },
    { id:3, reg:'MH01EF9012', type:'Sedan', make:'Honda', model:'Amaze', year:2023, fuel:'Petrol', seats:5, ac:true, homeCity:'Pune', currentCity:'Pune', status:'On Trip', insExpiry:'2027-06-30', pucExpiry:'2026-12-31', owner:'Company' },
    { id:4, reg:'GJ05GH3456', type:'Luxury', make:'Mercedes', model:'E-Class', year:2023, fuel:'Petrol', seats:4, ac:true, homeCity:'Ahmedabad', currentCity:'Ahmedabad', status:'Available', insExpiry:'2027-01-31', pucExpiry:'2026-07-20', owner:'Vendor' },
    { id:5, reg:'MH03JK7788', type:'Hatchback', make:'Hyundai', model:'i20', year:2020, fuel:'Petrol', seats:5, ac:true, homeCity:'Mumbai', currentCity:'Mumbai', status:'Maintenance', insExpiry:'2026-06-15', pucExpiry:'2026-06-10', owner:'Company' },
    { id:6, reg:'GJ01LM2244', type:'Van', make:'Maruti', model:'Eeco', year:2021, fuel:'CNG', seats:7, ac:false, homeCity:'Ahmedabad', currentCity:'Surat', status:'Available', insExpiry:'2026-10-31', pucExpiry:'2026-09-01', owner:'Vendor' },
  ];
  db.agents = [
    { id:1, company:'Travel Easy Pvt Ltd', contact:'Suresh Shah', mobile:'9876540001', email:'suresh@traveleasy.com', city:'Mumbai', gst:'27AAAAA0000A1Z5', billingDate:1, payTerms:15, creditLimit:500000, outstanding:87500, status:'Active' },
    { id:2, company:'Quick Rides Agency', contact:'Meena Patel', mobile:'9876540002', email:'meena@quickrides.com', city:'Pune', gst:'27BBBBB0000B1Z5', billingDate:1, payTerms:30, creditLimit:200000, outstanding:42000, status:'Active' },
  ];
  db.customers = [
    { id:1, name:'Rahul Verma', mobile:'9876541001', email:'rahul@email.com', city:'Mumbai', type:'Individual', agentId:null, payPref:'UPI', payStatus:'Clear', outstanding:0, trips:8 },
    { id:2, name:'Priya Mehta', mobile:'9876541002', email:'priya@email.com', city:'Pune', type:'Individual', agentId:1, payPref:'Cash', payStatus:'Clear', outstanding:0, trips:12 },
    { id:3, name:'Amit Joshi', mobile:'9876541003', email:'amit@email.com', city:'Mumbai', type:'Corporate', agentId:1, payPref:'Net Banking', payStatus:'Clear', outstanding:0, trips:25 },
    { id:4, name:'Sneha Rao', mobile:'9876541004', email:'sneha@email.com', city:'Ahmedabad', type:'Individual', agentId:2, payPref:'UPI', payStatus:'Clear', outstanding:0, trips:5 },
    { id:5, name:'Vikram Nair', mobile:'9876541005', email:'vikram@email.com', city:'Mumbai', type:'Individual', agentId:null, payPref:'Credit Card', payStatus:'Outstanding', outstanding:3500, trips:3 },
  ];
  db.drivers = [
    { id:1, name:'Ramesh Patil', mobile:'9876542001', license:'MH122021001', licExpiry:'2027-04-30', homeCity:'Mumbai', currentCity:'Mumbai', availability:'Available', vehicleId:1, trips:142 },
    { id:2, name:'Santosh Kumar', mobile:'9876542002', license:'MH142021002', licExpiry:'2026-08-31', homeCity:'Mumbai', currentCity:'Pune', availability:'Available', vehicleId:2, trips:98 },
    { id:3, name:'Anil Sharma', mobile:'9876542003', license:'MH012021003', licExpiry:'2026-06-30', homeCity:'Pune', currentCity:'Pune', availability:'On Trip', vehicleId:3, trips:210 },
    { id:4, name:'Gopal Yadav', mobile:'9876542004', license:'GJ052021004', licExpiry:'2028-01-31', homeCity:'Ahmedabad', currentCity:'Ahmedabad', availability:'Available', vehicleId:4, trips:67 },
    { id:5, name:'Deepak Singh', mobile:'9876542005', license:'MH122021005', licExpiry:'2027-11-30', homeCity:'Mumbai', currentCity:'Mumbai', availability:'Off Duty', vehicleId:null, trips:55 },
  ];
  const today = new Date().toISOString().split('T')[0];
  const d = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().split('T')[0]; };
  db.trips = [
    { id:1001, date:d(12), customerId:2, agentId:1, driverId:1, vehicleId:1, type:'Intercity', direction:'Single Side', from:'Mumbai', to:'Pune', fare:2800, received:0, due:2800, payMode:'Agent Account', payStatus:'Billed to Agent', status:'Completed', estFare:2500 },
    { id:1002, date:d(8), customerId:3, agentId:1, driverId:2, vehicleId:2, type:'Intercity', direction:'Round Trip', from:'Mumbai', to:'Nashik', fare:6500, received:0, due:6500, payMode:'Agent Account', payStatus:'Billed to Agent', status:'Completed', estFare:6000 },
    { id:1003, date:d(5), customerId:1, agentId:null, driverId:1, vehicleId:1, type:'Intercity', direction:'Single Side', from:'Mumbai', to:'Lonavala', fare:1800, received:1800, due:0, payMode:'UPI', payStatus:'Paid', status:'Completed', estFare:1800 },
    { id:1004, date:d(3), customerId:5, agentId:null, driverId:5, vehicleId:null, type:'Intracity', direction:'Single Side', from:'Mumbai', to:'Mumbai', fare:3500, received:0, due:3500, payMode:'Credit Card', payStatus:'Pending', status:'Completed', estFare:3000 },
    { id:1005, date:d(1), customerId:4, agentId:2, driverId:4, vehicleId:4, type:'Intercity', direction:'Single Side', from:'Ahmedabad', to:'Surat', fare:4200, received:0, due:4200, payMode:'Agent Account', payStatus:'Billed to Agent', status:'In Progress', estFare:4000 },
    { id:1006, date:today, customerId:2, agentId:1, driverId:null, vehicleId:null, type:'Intercity', direction:'Single Side', from:'Pune', to:'Mumbai', fare:0, received:0, due:0, payMode:'Agent Account', payStatus:'Pending', status:'Requested', estFare:2500 },
  ];
  db.soa = [
    { id:1, agentId:1, periodStart:'2026-04-01', periodEnd:'2026-04-30', billingDate:'2026-05-01', dueDate:'2026-05-16', trips:18, total:52000, prevOutstanding:15000, netPayable:67000, paid:20000, balance:47000, status:'Partially Paid' },
    { id:2, agentId:2, periodStart:'2026-04-01', periodEnd:'2026-04-30', billingDate:'2026-05-01', dueDate:'2026-05-31', trips:9, total:28000, prevOutstanding:0, netPayable:28000, paid:0, balance:28000, status:'Overdue' },
  ];
  db.applications = [
    { id:1, name:'Arjun Mehta', email:'arjun.mehta@gmail.com', phone:'+91 9876543210', city:'Mumbai', on:'12 Nov 2025', status:'Pending' },
    { id:2, name:'Neha Sharma', email:'nehasharma@mail.com', phone:'+91 9823456712', city:'Pune', on:'10 Nov 2025', status:'Rejected' },
    { id:3, name:'Karan Singh', email:'karan.singh@gmail.com', phone:'+91 9734467880', city:'Mumbai', on:'10 Nov 2025', status:'Pending' },
    { id:4, name:'Priya Kapoor', email:'priyak00@outlook.com', phone:'+91 9971456436', city:'Ahmedabad', on:'9 Nov 2025', status:'Pending' },
    { id:5, name:'Rohit Verma', email:'rohit.v@gmail.com', phone:'+91 9810023455', city:'Surat', on:'8 Nov 2025', status:'Approved' },
    { id:6, name:'Imran Khan', email:'imran.k@gmail.com', phone:'+91 9856712340', city:'Pune', on:'7 Nov 2025', status:'Pending' },
  ];
}

const VEH_TYPES = ['Sedan','SUV','Hatchback','Luxury','Van','Tempo Traveller'];
const PAY_MODES = ['Cash','UPI','Credit Card','Debit Card','Net Banking','Agent Account'];
const TYPE_RATES = { Sedan:{base:500,perKm:12}, SUV:{base:800,perKm:16}, Hatchback:{base:400,perKm:10}, Luxury:{base:2000,perKm:35}, Van:{base:900,perKm:18}, 'Tempo Traveller':{base:1500,perKm:24} };

/* ---------- HELPERS ---------- */
function val(id){ return document.getElementById(id).value; }
function fmt(n){ return '₹' + Number(n||0).toLocaleString('en-IN'); }
function badge(s, map){ return `<span class="badge ${map[s]||'b-neut'}">${s}</span>`; }
function tripStatusBadge(s){ return badge(s, { 'Requested':'b-neut','Confirmed':'b-info','In Progress':'b-info','Completed':'b-ok','Cancelled':'b-neut' }); }
function payStatusBadge(s){ return badge(s, { 'Pending':'b-warn','Paid':'b-ok','Billed to Agent':'b-vio','Partial':'b-warn','Overdue':'b-bad' }); }
function availBadge(s){ return badge(s, { 'Available':'b-ok','On Trip':'b-info','Off Duty':'b-neut','On Leave':'b-neut' }); }
function vehStatusBadge(s){ return badge(s, { 'Available':'b-ok','On Trip':'b-info','Maintenance':'b-warn','Inactive':'b-neut' }); }
function appStatusBadge(s){ return badge(s, { 'Pending':'b-warn','Approved':'b-ok','Rejected':'b-bad' }); }
function vehicleLabel(id){ const v = db.vehicles.find(x=>x.id===id); return v ? `${v.type} · ${v.reg}` : '—'; }
function driverName(id){ const d = db.drivers.find(x=>x.id===id); return d ? d.name : '—'; }
function customerName(id){ const c = db.customers.find(x=>x.id===id); return c ? c.name : '—'; }
function agentName(id){ const a = db.agents.find(x=>x.id===id); return a ? a.company : '—'; }
function daysSince(date){ return Math.floor((new Date() - new Date(date)) / 86400000); }
function initials(name){ return name.split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase(); }
function avatar(name){ return `<span class="avatar">${initials(name)}</span>`; }
function person(name, sub){ return `<div class="person">${avatar(name)}<div><div class="pn">${name}</div>${sub?`<div class="muted" style="font-size:12px">${sub}</div>`:''}</div></div>`; }
function route(from, to){ return `<span class="route"><span>${from}</span><span class="arr">→</span><span>${to}</span></span>`; }

function toast(msg){
  const t = document.getElementById('toast');
  t.innerHTML = icon('check',16) + `<span>${msg}</span>`;
  t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(()=>t.classList.remove('show'), 2600);
}
