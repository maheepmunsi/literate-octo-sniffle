/* board.js - manages hobbies and status synchronization via localStorage */
(function(){
  const STORAGE_KEY = 'hobbies_v1';

  const defaultHobbies = [
    {id:1,title:'Learn guitar',status:'not'},
    {id:2,title:'Bake cookies',status:'progress'},
    {id:3,title:'Holiday photos',status:'done'},
    {id:4,title:'Plant indoor herbs',status:'not'},
    {id:5,title:'Read a book',status:'progress'},
    {id:6,title:'Make ornaments',status:'not'},
    {id:7,title:'Sketching',status:'not'},
    {id:8,title:'Call family',status:'done'},
    {id:9,title:'Build model',status:'progress'}
  ];

  function load(){
    const raw = localStorage.getItem(STORAGE_KEY);
    try{ return raw ? JSON.parse(raw) : defaultHobbies.slice(); }catch(e){return defaultHobbies.slice()}
  }

  function save(hobbies){ localStorage.setItem(STORAGE_KEY, JSON.stringify(hobbies)); }

  function uid(){return Date.now() + Math.floor(Math.random()*1000)}

  // Pagination state
  let currentPage = 1;
  let pageSize = 6;

  function createCard(h){
    const card = document.createElement('article');
    card.className = 'card';
    const title = document.createElement('h3'); title.textContent = h.title;
    const meta = document.createElement('div'); meta.className='meta';
    const badge = document.createElement('div'); badge.className='badge ' + (h.status==='done'? 'done' : h.status==='progress'? 'progress' : 'not');
    badge.textContent = (h.status==='done'? 'Completed' : h.status==='progress'? 'In progress' : 'Not started');
    meta.appendChild(badge);

    const actions = document.createElement('div'); actions.className='actions';
    ['not','progress','done'].forEach(s=>{
      const btn = document.createElement('button'); btn.className='btn-small';
      btn.textContent = s==='not'? 'Not' : s==='progress'? 'Progress' : 'Done';
      btn.style.background = s==='done'? 'var(--accent2)' : s==='progress'? 'var(--accent)' : 'transparent';
      btn.style.color = s==='not'? '#222' : '#fff';
      btn.onclick = ()=>{ updateStatus(h.id,s) };
      actions.appendChild(btn);
    })

    card.appendChild(title); card.appendChild(meta); card.appendChild(actions);
    return card;
  }

  function paginate(items, page, size){
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total/size));
    const p = Math.min(Math.max(1, page), totalPages);
    const start = (p-1)*size;
    const pageItems = items.slice(start, start+size);
    return {pageItems, totalPages, page: p, total};
  }

  function renderHobbyBoard(){
    const root = document.getElementById('board'); if(!root) return;
    root.innerHTML = '';
    const hobbies = load();
    const {pageItems, totalPages, page} = paginate(hobbies, currentPage, pageSize);
    pageItems.forEach(h=> root.appendChild(createCard(h)));
    renderPager(totalPages, page);
  }

  function renderPager(totalPages, page){
    const pager = document.getElementById('pager'); if(!pager) return;
    pager.innerHTML = '';
    const createBtn = (text, disabled, cb)=>{
      const b = document.createElement('button'); b.textContent = text; b.disabled = !!disabled; b.className='btn-small'; b.style.padding='8px 12px'; b.onclick = cb; return b;
    }

    pager.appendChild(createBtn('Prev', page<=1, ()=>{ currentPage = Math.max(1, page-1); renderHobbyBoard(); }));

    // show page numbers (compact when many)
    const windowSize = 5;
    const half = Math.floor(windowSize/2);
    let start = Math.max(1, page-half);
    let end = Math.min(totalPages, start+windowSize-1);
    start = Math.max(1, end-windowSize+1);

    for(let i=start;i<=end;i++){
      const btn = createBtn(String(i), false, ()=>{ currentPage = i; renderHobbyBoard(); });
      if(i===page){ btn.style.fontWeight='700'; btn.style.background='rgba(255,255,255,0.12)'; }
      pager.appendChild(btn);
    }

    pager.appendChild(createBtn('Next', page>=totalPages, ()=>{ currentPage = Math.min(totalPages, page+1); renderHobbyBoard(); }));
  }

  function renderStatusBoard(){
    const listRoot = document.getElementById('statusList');
    const countsRoot = document.getElementById('counts');
    if(!listRoot || !countsRoot) return;
    const hobbies = load();
    listRoot.innerHTML = '';
    const byStatus = {not:0,progress:0,done:0};
    hobbies.forEach(h=> byStatus[h.status] = (byStatus[h.status]||0)+1);

    countsRoot.innerHTML = `
      <div class="badge not">Not started: ${byStatus.not}</div>
      <div class="badge progress">In progress: ${byStatus.progress}</div>
      <div class="badge done">Completed: ${byStatus.done}</div>
    `;

    hobbies.forEach(h=>{
      const row = document.createElement('div'); row.className='card';
      const title = document.createElement('h3'); title.textContent = h.title;
      const badge = document.createElement('div'); badge.className='badge ' + h.status; badge.style.marginTop='8px'; badge.textContent = h.status==='done'? 'Completed' : h.status==='progress'? 'In progress' : 'Not started';
      const actions = document.createElement('div'); actions.className='actions';
      ['not','progress','done'].forEach(s=>{
        const b = document.createElement('button'); b.className='btn-small'; b.textContent = s==='not'? 'Not' : s==='progress'? 'Progress' : 'Done';
        b.onclick = ()=>{ updateStatus(h.id,s); renderStatusBoard(); };
        actions.appendChild(b);
      })
      row.appendChild(title); row.appendChild(badge); row.appendChild(actions);
      listRoot.appendChild(row);
    })
  }

  function updateStatus(id,status){
    const hobbies = load();
    const idx = hobbies.findIndex(x=>x.id===id);
    if(idx!==-1){ hobbies[idx].status = status; save(hobbies); }
    renderHobbyBoard(); renderStatusBoard();
  }

  function addHobby(title){
    if(!title || !title.trim()) return;
    const hobbies = load();
    hobbies.unshift({id:uid(),title:title.trim(),status:'not'});
    save(hobbies);
    currentPage = 1; // show newest on first page
    renderHobbyBoard(); renderStatusBoard();
  }

  function initSnow(){
    const container = document.querySelector('.snow'); if(!container) return;
    for(let i=0;i<18;i++){ const s=document.createElement('span'); s.textContent='❄'; s.style.left=(Math.random()*100|0)+'%'; s.style.fontSize=(8+Math.random()*28|0)+'px'; s.style.animationDuration=(8+Math.random()*16|0)+'s'; s.style.opacity = 0.6+Math.random()*0.4; container.appendChild(s); }
  }

  // init on DOM ready
  document.addEventListener('DOMContentLoaded',()=>{
    initSnow();
    // Add handlers if on hobby page
    const addBtn = document.getElementById('addBtn');
    if(addBtn){
      addBtn.addEventListener('click',()=>{ const v=document.getElementById('newHobby').value; addHobby(v); document.getElementById('newHobby').value=''; });
    }

    const pageSizeEl = document.getElementById('pageSize');
    if(pageSizeEl){
      pageSize = parseInt(pageSizeEl.value,10) || pageSize;
      pageSizeEl.addEventListener('change', (e)=>{ pageSize = parseInt(e.target.value,10)||pageSize; currentPage = 1; renderHobbyBoard(); });
    }

    // render depending on page
    renderHobbyBoard(); renderStatusBoard();
  });

})();
