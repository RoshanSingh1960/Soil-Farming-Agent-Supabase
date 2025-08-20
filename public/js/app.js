import { supabase, adminEmails, getSessionUser, signOut } from './supabase.js';

document.addEventListener('DOMContentLoaded', async () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('show'));
  }

  const user = await getSessionUser();
  const authLinks = document.getElementById('authLinks');
  const logoutWrap = document.getElementById('logoutWrap');
  const adminLinkWrap = document.getElementById('adminLinkWrap');
  if (user) {
    if (authLinks) authLinks.classList.add('hide');
    if (logoutWrap) logoutWrap.classList.remove('hide');
    if (adminLinkWrap && adminEmails.includes(user.email)) {
      adminLinkWrap.classList.remove('hide');
    }
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', signOut);

  // Signup
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('signupName').value.trim();
      const email = document.getElementById('signupEmail').value.trim();
      const password = document.getElementById('signupPassword').value;
      const { error } = await supabase.auth.signUp({ 
        email, 
        password, 
        options: { data: { name } } 
      });
      if (error) return alert(error.message);
      alert('Sign up successful! Now log in.');
      location.href = 'login.html';
    });
  }

  // Login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return alert(error.message);
      alert('Logged in!');
      if (adminEmails.includes(email)) {
        location.href = 'admin.html';
      } else {
        location.href = 'index.html';
      }
    });
  }

  async function requireAdmin() {
    const u = await getSessionUser();
    if (!u || !adminEmails.includes(u.email)) {
      alert('Admin access only.');
      location.href = 'login.html';
      return false;
    }
    return true;
  }

  // Soil form
  const soilForm = document.getElementById('soilForm');
  if (soilForm) {
    if (!(await requireAdmin())) return;
    soilForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const type = document.getElementById('soilType').value.trim();
      const desc = document.getElementById('soilDesc').value.trim();
      const crops = document.getElementById('soilCrops').value.split(',').map(s=>s.trim()).filter(Boolean);
      const { error } = await supabase.from('soils').insert([{ type, description: desc, crops }]);
      if (error) return alert(error.message);
      alert('Soil details saved to Supabase!');
      e.target.reset();
    });
  }

  // Distributor form
  const distributorForm = document.getElementById('distributorForm');
  if (distributorForm) {
    if (!(await requireAdmin())) return;
    distributorForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('distName').value.trim();
      const locationF = document.getElementById('distLocation').value.trim();
      const contact = document.getElementById('distContact').value.trim();
      const { error } = await supabase.from('distributors').insert([{ name, location: locationF, contact }]);
      if (error) return alert(error.message);
      alert('Distributor saved to Supabase!');
      e.target.reset();
    });
  }

  // Soil list
  const soilList = document.getElementById('soilList');
  if (soilList) {
    const search = document.getElementById('soilSearch');
    const load = async () => {
      const { data, error } = await supabase.from('soils').select('*').order('created_at', { ascending: false });
      if (error) { 
        soilList.innerHTML = '<p class="muted">Failed to load soils.</p>'; 
        return; 
      }
      soilList.dataset.raw = JSON.stringify(data || []);
      renderSoils();
    };
    const renderSoils = () => {
      const q = (search?.value || '').toLowerCase();
      const data = JSON.parse(soilList.dataset.raw || '[]');
      soilList.innerHTML = data
        .filter(item => !q || item.type.toLowerCase().includes(q) || (item.crops||[]).join(',').toLowerCase().includes(q))
        .map(item => `
          <article class="card">
            <h3>${item.type}</h3>
            <p>${item.description || ''}</p>
            <div>${(item.crops||[]).map(c=>`<span class="badge">${c}</span>`).join('')}</div>
          </article>
        `).join('');
    };
    if (search) {
      search.addEventListener('input', renderSoils);
    }
    await load();
  }

  // Distributor list
  const distList = document.getElementById('distList');
  if (distList) {
    const search = document.getElementById('distSearch');
    const load = async () => {
      const { data, error } = await supabase.from('distributors').select('*').order('created_at', { ascending: false });
      if (error) { 
        distList.innerHTML = '<p class="muted">Failed to load distributors.</p>'; 
        return; 
      }
      distList.dataset.raw = JSON.stringify(data || []);
      renderDists();
    };
    const renderDists = () => {
      const q = (search?.value || '').toLowerCase();
      const data = JSON.parse(distList.dataset.raw || '[]');
      distList.innerHTML = data
        .filter(item => !q || item.name.toLowerCase().includes(q) || (item.location||'').toLowerCase().includes(q))
        .map(item => `
          <article class="card">
            <h3>${item.name}</h3>
            <p><strong>Location:</strong> ${item.location||''}</p>
            <p><strong>Contact:</strong> ${item.contact||''}</p>
          </article>
        `).join('');
    };
    if (search) {
      search.addEventListener('input', renderDists);
    }
    await load();
  }
});
