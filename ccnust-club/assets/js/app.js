(function(){
  const ADMIN = {
    robotics: { email: 'admin@robotics.com', password: '12345' },
    eee: { email: 'admin@eee.com', password: '12345' }
  };

  // Storage keys
  function storageKeyPending(section){ return section + 'PendingMembers'; }
  function storageKeyMembers(section){ return section + 'Members'; }
  function storageKeyEvents(section){ return section + 'Events'; }
  function storageKeyNotices(section){ return section + 'Notices'; }
  function storageKeySession(){ return 'loggedInUser'; }

  function readJSON(key, fallback){
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : (fallback ?? null); } catch { return fallback ?? null; }
  }
  function writeJSON(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

  // Seed demo content if empty
  function seedIfEmpty(section){
    if(!readJSON(storageKeyEvents(section))){
      writeJSON(storageKeyEvents(section), [
        { title: 'Intro to Arduino', date: '2025-11-30', img: 'https://images.pexels.com/photos/32894980/pexels-photo-32894980.jpeg', text: 'Hands-on session with microcontrollers.' },
        { title: 'Line Follower Workshop', date: '2025-12-10', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop', text: 'Build and test your first robot.' }
      ]);
    }
    if(!readJSON(storageKeyNotices(section))){
      writeJSON(storageKeyNotices(section), [
        { title: 'Recruitment Open', text: 'Apply before Dec 15.' },
        { title: 'Weekly Meetup', text: 'Every Thursday 4 PM, Lab 203.' }
      ]);
    }
  }

  // Auth API
  function registerUser(section, user){
    const pendingKey = storageKeyPending(section);
    const membersKey = storageKeyMembers(section);
    const pendings = readJSON(pendingKey, []);
    const members = readJSON(membersKey, []);
    if(pendings.find(u => u.email === user.email) || members.find(u => u.email === user.email)){
      throw new Error('User already exists or pending approval');
    }
    pendings.push({ fullName: user.fullName, email: user.email, studentId: user.studentId, password: user.password, section, department: user.department || section, bio: user.bio || '', photo: user.photo || '' });
    writeJSON(pendingKey, pendings);
  }

  function login(section, email, password){
    // Admin check
    const admin = ADMIN[section];
    if(admin && admin.email === email && admin.password === password){
      const session = { email, role: 'admin', section };
      writeJSON(storageKeySession(), session);
      return session;
    }
    const users = readJSON(storageKeyMembers(section), []);
    const user = users.find(u => u.email === email && u.password === password);
    if(!user){ throw new Error('Invalid credentials'); }
    const session = { email: user.email, role: 'user', section };
    writeJSON(storageKeySession(), session);
    return session;
  }

  function logout(){ localStorage.removeItem(storageKeySession()); }
  function getSession(){ return readJSON(storageKeySession(), null); }

  // UI helpers
  function wireNavbar(section){
    const hamburger = document.querySelector('.hamburger');
    const links = document.querySelector('.nav-links');
    if(hamburger && links){ hamburger.addEventListener('click', () => links.classList.toggle('open')); }

    const loginLink = document.querySelector('[data-login-link]');
    const logoutBtn = document.querySelector('[data-logout-btn]');
    const session = getSession();
    if(session && session.section === section){
      if(loginLink) loginLink.style.display = 'none';
      if(logoutBtn){
        logoutBtn.style.display = 'inline-flex';
        logoutBtn.addEventListener('click', (e)=>{ e.preventDefault(); logout(); location.href = 'login.html'; });
      }
    } else {
      if(loginLink) loginLink.style.display = 'inline-flex';
      if(logoutBtn) logoutBtn.style.display = 'none';
    }
  }

  function renderMembers(section){
    const grid = document.getElementById('membersGrid');
    if(!grid) return;
    const users = readJSON(storageKeyMembers(section), []);
    const q = (document.getElementById('searchInput')||{});
    function draw(filter=''){
      const f = filter.toLowerCase();
      grid.innerHTML = '';
      users.filter(u => !f || u.fullName.toLowerCase().includes(f) || (u.studentId||'').toLowerCase().includes(f))
        .forEach(u => {
          const card = document.createElement('div');
          card.className = 'card';
          const img = u.photo || 'https://avatars.githubusercontent.com/u/9919?s=200&v=4';
          const bio = u.bio || '';
          card.innerHTML = `<img src="${img}" alt="${u.fullName}" style="width:100%;height:160px;object-fit:cover;border-radius:10px;margin-bottom:10px;"><h3>${u.fullName}</h3><p class=\"muted\">${u.email}</p><p>ID: ${u.studentId||'-'}</p><p>${bio}</p>`;
          grid.appendChild(card);
        });
    }
    draw('');
    if(q && q.addEventListener){ q.addEventListener('input', e => draw(e.target.value)); }
  }

  function renderTeam(section){
    const grid = document.getElementById('teamGrid');
    if(!grid) return;
    const users = readJSON(storageKeyMembers(section), []);
    const q = (document.getElementById('searchInput')||{});
    function draw(filter=''){
      const f = filter.toLowerCase();
      grid.innerHTML = '';
      users.filter(u => !f || u.fullName.toLowerCase().includes(f) || (u.studentId||'').toLowerCase().includes(f))
        .forEach(u => {
          const card = document.createElement('div');
          card.className = 'card';
          const img = u.photo || 'https://avatars.githubusercontent.com/u/9919?s=200&v=4';
          const bio = u.bio || 'Club member';
          card.innerHTML = `<img src="${img}" alt="${u.fullName}" style="width:100%;height:160px;object-fit:cover;border-radius:10px;margin-bottom:10px;"><h3>${u.fullName}</h3><p class=\"muted\">ID: ${u.studentId||'-'}</p><p>${bio}</p>`;
          grid.appendChild(card);
        });
    }
    draw('');
    if(q && q.addEventListener){ q.addEventListener('input', e => draw(e.target.value)); }
  }

  function renderEvents(section){
    const list = document.getElementById('eventsList');
    if(!list) return;
    const events = readJSON(storageKeyEvents(section), []);
    list.innerHTML = '';
    events.forEach(ev => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <img src="${ev.img}" alt="${ev.title}" style="border-radius:10px; margin-bottom:10px;">
        <h3>${ev.title}</h3>
        <p class="muted">${ev.date}</p>
        <p>${ev.text}</p>
      `;
      list.appendChild(card);
    });
  }

  function renderNotices(section){
    const list = document.getElementById('noticeList');
    if(!list) return;
    const notices = readJSON(storageKeyNotices(section), []);
    list.innerHTML = '';
    notices.forEach(n => {
      const div = document.createElement('div');
      div.className = 'notice';
      div.innerHTML = `<h3>${n.title}</h3><p class="muted">${n.text}</p>`;
      list.appendChild(div);
    });
  }

  function renderGallery(){
    const grid = document.getElementById('galleryGrid');
    if(!grid) return;
    const imgs = [
      'https://images.pexels.com/photos/186464/pexels-photo-186464.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
      'https://images.pexels.com/photos/32894980/pexels-photo-32894980.jpeg',
      'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=1200&auto=format&fit=crop',
      'https://images.pexels.com/photos/32894980/pexels-photo-32894980.jpeg',
      'https://images.pexels.com/photos/163100/circuit-circuit-board-resistor-computer-163100.jpeg?auto=compress&cs=tinysrgb&w=400',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1521790361543-f645cf042ec4?q=80&w=1200&auto=format&fit=crop'
    ];
    grid.innerHTML = '';
    imgs.forEach((src,i)=>{
      const item = document.createElement('div');
      item.className = 'item';
      item.innerHTML = `<img src="${src}" alt="Gallery ${i+1}">`;
      item.addEventListener('click', ()=> openModal(i, imgs));
      grid.appendChild(item);
    });
  }


// ----------------------
// Render EEE Gallery
// ----------------------
function renderEEEgallery() {
    const grid = document.getElementById('galleryGrideee');
    if (!grid) return;

    const imgs = [
        'https://images.pexels.com/photos/163100/circuit-circuit-board-resistor-computer-163100.jpeg?auto=compress&cs=tinysrgb&w=600',
        'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1581091011273-7a5a9cce13b5?q=80&w=1200&auto=format&fit=crop',
        'https://images.pexels.com/photos/325185/pexels-photo-325185.jpeg?auto=compress&cs=tinysrgb&w=600',
        'https://images.unsplash.com/photo-1581091870627-3a5c2a14f6a5?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1581091215367-59ab6b88a3c6?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1200&auto=format&fit=crop',
        'https://images.pexels.com/photos/1337247/pexels-photo-1337247.jpeg?auto=compress&cs=tinysrgb&w=600'
    ];

    grid.innerHTML = '';
    imgs.forEach((src, i) => {
        const item = document.createElement('div');
        item.className = 'item';
        item.innerHTML = `<img src="${src}" alt="EEE Image ${i+1}">`;
        item.addEventListener('click', () => openModal(src));
        grid.appendChild(item);
    });
}

// ----------------------
// Image Modal
// ----------------------
function openModal(src) {
    document.getElementById('imgModal').style.display = 'block';
    document.getElementById('modalImg').src = src;
}

document.getElementById('closeModal')?.addEventListener('click', () => {
    document.getElementById('imgModal').style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target.id === 'imgModal') {
        document.getElementById('imgModal').style.display = 'none';
    }
});

// ----------------------
// Auto Load Gallery
// ----------------------
document.addEventListener("DOMContentLoaded", () => {
    renderEEEgallery();
});





  // Simple lightbox
  function openModal(index, sources){
    let modal = document.querySelector('.modal');
    if(!modal){
      modal = document.createElement('div');
      modal.className = 'modal';
      modal.innerHTML = `
        <div class="nav"><button data-prev>◀</button><button data-next>▶</button></div>
        <img class="modal-content" alt="preview">
      `;
      modal.addEventListener('click', (e)=>{ if(e.target === modal) modal.classList.remove('open'); });
      document.body.appendChild(modal);
    }
    const img = modal.querySelector('img');
    function set(i){ img.src = sources[i]; img.dataset.idx = i; }
    set(index);
    modal.classList.add('open');
    modal.querySelector('[data-prev]').onclick = (e)=>{ e.stopPropagation(); const i = (+img.dataset.idx + sources.length - 1) % sources.length; set(i); };
    modal.querySelector('[data-next]').onclick = (e)=>{ e.stopPropagation(); const i = (+img.dataset.idx + 1) % sources.length; set(i); };
  }

  // Admin helpers (simple forms)
  function addEvent(section, ev){
    const key = storageKeyEvents(section);
    const list = readJSON(key, []); list.unshift(ev); writeJSON(key, list);
  }
  function addNotice(section, n){
    const key = storageKeyNotices(section);
    const list = readJSON(key, []); list.unshift(n); writeJSON(key, list);
  }

  function renderAdmin(section){
    if(!/\/admin\//.test(location.pathname)) return;
    const sess = getSession();
    if(!(sess && sess.role === 'admin' && sess.section === section)){
      location.href = '../login.html';
      return;
    }
    // Pending list
    const pendingWrap = document.getElementById('pendingList');
    if(pendingWrap){
      const pendings = readJSON(storageKeyPending(section), [])
        .map((u, idx) => ({...u, _idx: idx}));
      pendingWrap.innerHTML = '';
      pendings.forEach(u => {
        const div = document.createElement('div');
        div.className = 'notice';
        div.innerHTML = `<strong>${u.fullName}</strong> — ${u.email} (ID: ${u.studentId}) <div class=\"actions\" style=\"margin-top:8px;\"><button class=\"btn btn-accent\" data-approve='${u._idx}'>Approve</button><button class=\"btn\" data-reject='${u._idx}' style=\"margin-left:8px;\">Reject</button></div>`;
        pendingWrap.appendChild(div);
      });
      pendingWrap.addEventListener('click', (e)=>{
        const approve = e.target.getAttribute('data-approve');
        const reject = e.target.getAttribute('data-reject');
        if(approve !== null){
          const pend = readJSON(storageKeyPending(section), []);
          const members = readJSON(storageKeyMembers(section), []);
          const idx = +approve;
          if(pend[idx]){
            members.push(pend[idx]);
            pend.splice(idx,1);
            writeJSON(storageKeyMembers(section), members);
            writeJSON(storageKeyPending(section), pend);
            renderAdmin(section);
          }
        }
        if(reject !== null){
          const pend = readJSON(storageKeyPending(section), []);
          const idx = +reject; if(pend[idx]){ pend.splice(idx,1); writeJSON(storageKeyPending(section), pend); renderAdmin(section);} }
      });
    }
    // Manage notices
    const manageNotices = document.getElementById('manageNotices');
    if(manageNotices){
      const notices = readJSON(storageKeyNotices(section), []);
      manageNotices.innerHTML = '';
      notices.forEach((n,i)=>{
        const row = document.createElement('div');
        row.className = 'notice';
        row.innerHTML = `<strong>${n.title}</strong> — <span class=\"muted\">${n.text}</span> <button class=\"btn\" data-del-notice='${i}' style=\"margin-left:8px;\">Delete</button>`;
        manageNotices.appendChild(row);
      });
      manageNotices.addEventListener('click', (e)=>{
        const idx = e.target.getAttribute('data-del-notice');
        if(idx !== null){ const list = readJSON(storageKeyNotices(section), []); list.splice(+idx,1); writeJSON(storageKeyNotices(section), list); renderAdmin(section);} });
    }
    // Manage events
    const manageEvents = document.getElementById('manageEvents');
    if(manageEvents){
      const events = readJSON(storageKeyEvents(section), []);
      manageEvents.innerHTML = '';
      events.forEach((ev,i)=>{
        const row = document.createElement('div');
        row.className = 'notice';
        row.innerHTML = `<strong>${ev.title}</strong> — <span class=\"muted\">${ev.date}</span> <button class=\"btn\" data-del-event='${i}' style=\"margin-left:8px;\">Delete</button>`;
        manageEvents.appendChild(row);
      });
      manageEvents.addEventListener('click', (e)=>{
        const idx = e.target.getAttribute('data-del-event');
        if(idx !== null){ const list = readJSON(storageKeyEvents(section), []); list.splice(+idx,1); writeJSON(storageKeyEvents(section), list); renderAdmin(section);} });
    }
  }

  // Page bootstrap
  document.addEventListener('DOMContentLoaded', function(){
    const section = document.body.getAttribute('data-section'); // 'robotics' | 'eee' | null
    if(section){ seedIfEmpty(section); wireNavbar(section); }

    // Register
    const regForm = document.getElementById('registerForm');
    if(regForm){
      regForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const fullName = regForm.fullName.value.trim();
        const email = regForm.email.value.trim();
        const studentId = regForm.studentId.value.trim();
        const password = regForm.password.value;
        try { registerUser(section, { fullName, email, studentId, password }); alert('Registration successful!'); location.href = 'login.html'; }
        catch(err){ alert(err.message); }
      });
    }

    // Login
    const loginForm = document.getElementById('loginForm');
    if(loginForm){
      loginForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const email = loginForm.email.value.trim();
        const password = loginForm.password.value;
        try {
          const sess = login(section, email, password);
          if(sess.role === 'admin') location.href = 'admin/index.html';
          else location.href = 'members.html';
        } catch(err){ alert(err.message); }
      });
    }

    // Members and Team
    renderMembers(section);
    renderTeam(section);
    // Events
    renderEvents(section);
    // Notices
    renderNotices(section);
    // Gallery
    renderGallery();

    // Admin forms
    const addEventForm = document.getElementById('addEventForm');
    if(addEventForm){
      addEventForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const title = addEventForm.title.value.trim();
        const date = addEventForm.date.value.trim();
        const img = addEventForm.img.value.trim();
        const text = addEventForm.text.value.trim();
        addEvent(section, { title, date, img, text });
        alert('Event added');
        addEventForm.reset();
      });
    }
    const addNoticeForm = document.getElementById('addNoticeForm');
    if(addNoticeForm){
      addNoticeForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        const title = addNoticeForm.title.value.trim();
        const text = addNoticeForm.text.value.trim();
        addNotice(section, { title, text });
        alert('Notice added');
        addNoticeForm.reset();
      });
    }

    // Admin rendering and guard
    renderAdmin(section);
  });
})();


