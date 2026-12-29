/* GiftGuru: sign up, login and logout with Supabase Auth. Uses the URL and key from db.js */
(() => {
  if (!SUPABASE_URL.startsWith('https://')) return;
  const base = SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, '') + '/auth/v1/';

  const call = async (path, body, token) => {
    const res = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body)
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) throw new Error(data.msg || data.error_description || data.message || 'Something went wrong');
    return data;
  };

  let session = get('gg_session', null);

  const save = s => {
    session = { access_token: s.access_token, refresh_token: s.refresh_token, user: s.user };
    const m = s.user.user_metadata || {};
    const [first = '', ...rest] = (m.full_name || '').split(' ');
    localStorage.gg_session = JSON.stringify(session);
    localStorage.gg_user = JSON.stringify({ f: first, l: rest.join(' '), n: m.full_name || '', e: s.user.email, p: m.phone || '', c: m.city || '' });
    const hello = document.querySelector('.greet small');
    if (hello && first) hello.textContent = hello.textContent.split(',')[0] + ', ' + first;
  };

  const clear = () => {
    session = null;
    localStorage.removeItem('gg_session');
    localStorage.removeItem('gg_user');
    const hello = document.querySelector('.greet small');
    if (hello) hello.textContent = hello.textContent.split(',')[0];
  };

  const busy = (form, on) => form.querySelector('.btn').disabled = on;

  saveUser = async e => {
    e.preventDefault();
    const form = e.target, v = Object.fromEntries(new FormData(form));
    if (v.pw !== v.pw2) return toast('Passwords do not match', 'info');
    busy(form, true);
    try {
      const back = encodeURIComponent(location.origin + location.pathname);
      const data = await call('signup?redirect_to=' + back, {
        email: v.e, password: v.pw,
        data: { full_name: `${v.f} ${v.l}`.trim(), phone: v.p, city: v.c }
      });
      form.reset();
      if (data.access_token) { save(data); account(); toast('Account created'); }
      else { account('in'); toast('Check your email to confirm your account', 'info'); }
    } catch (error) { toast(error.message, 'info'); }
    busy(form, false);
  };

  signIn = async e => {
    e.preventDefault();
    const form = e.target, v = Object.fromEntries(new FormData(form));
    busy(form, true);
    try {
      save(await call('token?grant_type=password', { email: v.e, password: v.pw }));
      account();
      toast('Welcome back');
    } catch (error) { toast(error.message, 'info'); }
    busy(form, false);
  };

  window.logOut = async () => {
    try { await call('logout?scope=local', {}, session.access_token); } catch (e) {}
    clear();
    account('in');
    toast('Logged out');
  };

  const openForm = account;
  account = mode => {
    openForm(mode);
    const box = document.querySelector('#d .acc');
    if (!box) return;
    if (!session) {
      // Remove the demo note and the social buttons, which are not connected
      box.querySelectorAll('.note, .or, .soc').forEach(el => el.remove());
      return;
    }
    const u = get('gg_user', {});
    box.innerHTML = '<h2>My account</h2><div class="box"><h4 id="who"></h4><p id="mail"></p><p id="tel"></p></div>' +
      '<button class="btn full" onclick="openList(\'wish\')">My wishlist</button>' +
      '<button class="alt full" onclick="logOut()">Log out</button>';
    box.querySelector('#who').textContent = u.n || 'GiftGuru member';
    box.querySelector('#mail').textContent = u.e;
    box.querySelector('#tel').textContent = [u.p, u.c].filter(Boolean).join(' · ');
  };

  // Coming back from the confirmation email
  const hash = new URLSearchParams(location.hash.slice(1));
  if (hash.get('access_token')) {
    const token = hash.get('access_token'), refresh = hash.get('refresh_token');
    history.replaceState(null, '', location.pathname);
    call('user', null, token)
      .then(user => { save({ access_token: token, refresh_token: refresh, user }); toast('Email confirmed. You are logged in'); })
      .catch(() => toast('Please log in', 'info'));
  } else if (session) {
    // Renew the saved login when the website opens
    call('token?grant_type=refresh_token', { refresh_token: session.refresh_token })
      .then(save)
      .catch(error => { if (!(error instanceof TypeError)) clear(); });
  }
})();
