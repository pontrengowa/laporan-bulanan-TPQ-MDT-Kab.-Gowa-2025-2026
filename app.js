// app.js - Laporan TPQ & MDT (localStorage)
const $ = q => document.querySelector(q);
const $$ = q => document.querySelectorAll(q);
const fields = {
  namaLembaga: $('#namaLembaga'),
  namaPembina: $('#namaPembina'),
  namaOperator: $('#namaOperator'),
  noIjop: $('#noIjop'),
  alamatLembaga: $('#alamatLembaga'),
  jmlSantriL: $('#jmlSantriL'),
  jmlSantriP: $('#jmlSantriP'),
  laporanBulan: $('#laporanBulan'),
  gambarInputs: ['#gambar1','#gambar2','#gambar3','#gambar4','#gambar5'].map(s=>document.querySelector(s))
};
const form = $('#laporanForm');
const preview = $('#preview');
const tbody = $('#tbody');
const search = $('#search');
const filterBulan = $('#filterBulan');
const btnExportCsv = $('#btnExportCsv');
const btnExportJson = $('#btnExportJson');
const importJson = $('#importJson');
const btnClearAll = $('#btnClearAll');

const STORAGE_KEY = 'laporan_tpq_mdt_v1';

function fileToDataURL(file){ return new Promise((res, rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(r); r.readAsDataURL(file); }); }
function fmtMonth(ym){ if(!ym) return ''; const [y,m]=ym.split('-'); const nama=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']; return nama[Number(m)-1]+' '+y; }

function loadAll(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }catch(e){return [];} }
function saveAll(arr){ localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); }

async function renderTable(){
  const q = (search.value||'').toLowerCase().trim();
  const fb = (filterBulan.value||'').trim();
  let rows = loadAll();
  let display = rows.filter(r=> {
    if(q && !(r.namaLembaga||'').toLowerCase().includes(q) && !(r.namaOperator||'').toLowerCase().includes(q) && !(r.noIjop||'').toLowerCase().includes(q)) return false;
    if(fb && r.laporanBulan!==fb) return false;
    return true;
  });
  tbody.innerHTML = display.map((r,i)=>{
    const thumbs = (r.gambar||[]).slice(0,5).map(g=>`<img src="${g.dataURL}" class="preview-img" />`).join('');
    return `<tr data-id="${r.id}"><td>${i+1}</td><td><b>${r.namaLembaga}</b><br><small>${r.namaOperator}</small></td><td>${r.noIjop}</td><td>${fmtMonth(r.laporanBulan)}</td><td>${r.jmlSantriL} / ${r.jmlSantriP}</td><td>${thumbs}</td><td><div class="btn-group"><button class="btn btn-sm btn-outline-primary" data-act="detail">Detail</button><button class="btn btn-sm btn-outline-secondary" data-act="export">Export</button><button class="btn btn-sm btn-outline-danger" data-act="hapus">Hapus</button></div></td></tr>`;
  }).join('');
}

form.addEventListener('reset', ()=>{ preview.innerHTML=''; });

$$('input[type=file]').forEach(inp=> inp.addEventListener('change', async ()=>{
  preview.innerHTML='';
  for(const sel of fields.gambarInputs){
    if(sel && sel.files && sel.files[0]){
      const url = await fileToDataURL(sel.files[0]);
      const img = document.createElement('img'); img.src = url; img.className='preview-img';
      preview.appendChild(img);
    }
  }
}));

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  try{
    const req = ['namaLembaga','namaPembina','namaOperator','noIjop','alamatLembaga','jmlSantriL','jmlSantriP','laporanBulan'];
    for(const k of req){ if(!fields[k].value){ alert('Mohon lengkapi: '+k); return; } }
    const files = [];
    for(const inp of fields.gambarInputs){
      if(inp && inp.files && inp.files[0]){
        const f=inp.files[0];
        const dataURL = await fileToDataURL(f);
        files.push({name:f.name, type:f.type, dataURL});
      }
    }
    const rows = loadAll();
    const id = Date.now();
    rows.push({
      id,
      namaLembaga: fields.namaLembaga.value.trim(),
      namaPembina: fields.namaPembina.value.trim(),
      namaOperator: fields.namaOperator.value.trim(),
      noIjop: fields.noIjop.value.trim(),
      alamatLembaga: fields.alamatLembaga.value.trim(),
      jmlSantriL: Number(fields.jmlSantriL.value||0),
      jmlSantriP: Number(fields.jmlSantriP.value||0),
      laporanBulan: fields.laporanBulan.value,
      gambar: files
    });
    saveAll(rows);
    form.reset();
    preview.innerHTML='';
    renderTable();
    alert('Data tersimpan');
  }catch(err){ console.error(err); alert('Gagal menyimpan'); }
});

tbody.addEventListener('click', (e)=>{
  const btn = e.target.closest('button');
  const tr = e.target.closest('tr');
  if(!btn || !tr) return;
  const id = Number(tr.dataset.id);
  const rows = loadAll();
  const row = rows.find(r=>r.id===id);
  if(!row) return;
  const act = btn.dataset.act;
  if(act==='hapus'){
    if(confirm('Hapus entri ini?')){
      saveAll(rows.filter(r=>r.id!==id));
      renderTable();
    }
  }else if(act==='export'){
    downloadJSON(`laporan-${row.id}.json`, row);
  }else if(act==='detail'){
    const w = window.open('', '_blank');
    w.document.write(`<h3>Detail Laporan</h3><p><b>${row.namaLembaga}</b><br>Pembina: ${row.namaPembina}<br>Operator: ${row.namaOperator}<br>IJOP: ${row.noIjop}<br>Bulan: ${fmtMonth(row.laporanBulan)}</p>`);
    w.document.write((row.gambar||[]).map(g=>`<img src="${g.dataURL}" style="width:200px;margin:4px;border-radius:8px">`).join(''));
    w.document.close();
  }
});

btnExportCsv.addEventListener('click', ()=>{
  const rows = loadAll();
  const headers = ['id','namaLembaga','namaPembina','namaOperator','noIjop','alamatLembaga','jmlSantriL','jmlSantriP','laporanBulan'];
  const lines = [headers.join(',')];
  for(const r of rows){
    const esc = v=>(''+(v||'')).replace(/"/g,'""');
    lines.push(headers.map(h=>`"${esc(r[h])}"`).join(','));
  }
  download('laporan-tpq-mdt.csv', lines.join('\n'), 'text/csv');
});

btnExportJson.addEventListener('click', ()=>{
  const rows = loadAll();
  downloadJSON('laporan-tpq-mdt.json', rows);
});

importJson.addEventListener('change', async (e)=>{
  const f = e.target.files[0];
  if(!f) return;
  try{
    const text = await f.text();
    const data = JSON.parse(text);
    if(Array.isArray(data)){
      const rows = loadAll();
      for(const item of data){
        const {id,...rest} = item;
        rows.push({...rest, id: Date.now()+Math.floor(Math.random()*1000)});
      }
      saveAll(rows);
      renderTable();
      alert('Impor selesai');
    }else if(typeof data === 'object'){
      const rows = loadAll();
      const {id,...rest} = data;
      rows.push({...rest, id: Date.now()});
      saveAll(rows);
      renderTable();
      alert('Impor selesai');
    }else alert('Format JSON tidak dikenali');
  }catch(err){ alert('Gagal impor: '+err.message); }
  importJson.value='';
});

btnClearAll.addEventListener('click', ()=>{
  if(confirm('Hapus semua data lokal?')){
    localStorage.removeItem(STORAGE_KEY);
    renderTable();
    alert('Semua data dihapus');
  }
});

search.addEventListener('input', renderTable);
filterBulan.addEventListener('change', renderTable);

function download(name, content, mime='text/plain'){
  const blob = new Blob([content], {type:mime});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function downloadJSON(name, obj){ download(name, JSON.stringify(obj,null,2), 'application/json'); }

// PWA install button
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e)=>{
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('btnInstall');
  if(btn) btn.style.display='inline-block';
});
document.getElementById('btnInstall').addEventListener('click', async ()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  document.getElementById('btnInstall').style.display='none';
});

// Init
renderTable();
