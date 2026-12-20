// student-auto.js - Student registration rules, tab switching & student sign-in

function switchAuthTab(tab) {
  const loginForm = document.getElementById('form-login');
  const regForm = document.getElementById('form-register');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-register');
  const msg = document.getElementById('auth-message');

  if (msg) msg.textContent = '';

  if (tab === 'register') {
    if (loginForm) loginForm.classList.add('hidden');
    if (regForm) regForm.classList.remove('hidden');
    if (tabReg) tabReg.className = 'flex-1 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white shadow';
    if (tabLogin) tabLogin.className = 'flex-1 py-2 text-xs font-semibold rounded-lg text-slate-400 hover:text-white';
  } else {
    if (regForm) regForm.classList.add('hidden');
    if (loginForm) loginForm.classList.remove('hidden');
    if (tabLogin) tabLogin.className = 'flex-1 py-2 text-xs font-semibold rounded-lg bg-cyan-600 text-white shadow';
    if (tabReg) tabReg.className = 'flex-1 py-2 text-xs font-semibold rounded-lg text-slate-400 hover:text-white';
  }
}

function setAuthMessage(text, isError = false) {
  const msg = document.getElementById('auth-message');
  if (!msg) return;
  msg.className = isError
    ? 'mt-4 text-xs text-center font-medium text-rose-400'
    : 'mt-4 text-xs text-center font-medium text-emerald-400';
  msg.textContent = text;
}

function handleRegister(e) {
  e.preventDefault();

  const fullName = (document.getElementById('reg-fullname')?.value || '').trim();
  const userId = (document.getElementById('reg-username')?.value || '').trim();
  const role = (document.getElementById('reg-role')?.value || 'STUDENT').toUpperCase();
  const password = (document.getElementById('reg-password')?.value || '').trim();

  if (!fullName || !userId || !password) {
    setAuthMessage('Please fill in all fields.', true);
    return;
  }

  if (password.length < 12) {
    setAuthMessage('Password must be at least 12 characters long.', true);
    return;
  }

  const lowerId = userId.toLowerCase();
  const lowerPass = password.toLowerCase();
  if (lowerPass.includes(lowerId) || lowerId.includes(lowerPass)) {
    setAuthMessage('Password cannot contain or match your User ID.', true);
    return;
  }

  saveAccount({ userId, password, fullName, role });
  saveLastLogin({ userId, password, name: fullName, role });
  setAuthMessage(`${role === 'ADMIN' ? 'Admin' : 'Student'} account saved! Switching to Sign In...`, false);

  setTimeout(() => {
    switchAuthTab('login');
    const loginUserInput = document.getElementById('login-username');
    const loginPassInput = document.getElementById('login-password');
    if (loginUserInput) loginUserInput.value = userId;
    if (loginPassInput) loginPassInput.value = password;
  }, 800);
}

function authenticateStudent(userId, password) {
  const saved = getAccount(userId);
  if (saved && saved.role === 'STUDENT' && saved.password === password) {
    return { userId: saved.userId, password: saved.password, name: saved.fullName, role: 'STUDENT' };
  }
  if (userId === 'W123456' && password === 'student123') {
    return { userId: 'W123456', password, name: 'John Doe', role: 'STUDENT' };
  }
  return null;
}