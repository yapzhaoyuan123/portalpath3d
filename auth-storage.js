// auth-storage.js - Persistent Student & Admin account storage + automatic & downloadable JSON backup

const STORAGE_KEY_ACCOUNTS = 'portalpath_accounts_v2';
const STORAGE_KEY_BACKUP = 'portalpath_accounts_backup_v2';
const STORAGE_KEY_SESSION = 'portalpath_active_session_v2';

// Default seeded accounts so login always works out-of-the-box
const DEFAULT_SEED_ACCOUNTS = [
  {
    role: 'STUDENT',
    fullName: 'Demo Student',
    userId: 'student_01',
    age: 21,
    password: 'Student@UCSI2026',
    createdAt: '2026-12-01T08:00:00.000Z'
  },
  {
    role: 'ADMIN',
    fullName: 'Campus Admin',
    userId: 'admin_portal',
    age: 28,
    password: 'Admin@UCSI2026!!',
    createdAt: '2026-12-01T08:00:00.000Z'
  }
];

// Read one saved copy. Returns null when it is missing, damaged or empty.
function readAccountList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) && list.length > 0 ? list : null;
  } catch (err) {
    return null;
  }
}

function loadAllAccounts() {
  try {
    const primary = readAccountList(STORAGE_KEY_ACCOUNTS);
    if (primary) return primary;

    // Main copy missing or damaged: use the backup copy, then repair the main copy
    const list = readAccountList(STORAGE_KEY_BACKUP) || [...DEFAULT_SEED_ACCOUNTS];
    saveAllAccounts(list);
    return list;
  } catch (err) {
    console.warn('Account storage read error, falling back to defaults:', err);
    return [...DEFAULT_SEED_ACCOUNTS];
  }
}

function saveAllAccounts(accounts) {
  const serialized = JSON.stringify(accounts, null, 2);
  localStorage.setItem(STORAGE_KEY_ACCOUNTS, serialized);
  // Mirror to secondary backup key in localStorage
  localStorage.setItem(STORAGE_KEY_BACKUP, serialized);
}

function registerAccount({ role, fullName, userId, age, password }) {
  const cleanRole = role === 'ADMIN' ? 'ADMIN' : 'STUDENT';
  const cleanName = (fullName || '').trim();
  const cleanId = (userId || '').trim();
  const numericAge = Number(age);

  if (!cleanName || cleanName.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!cleanId || cleanId.length < 3) {
    return {
      ok: false,
      error: cleanRole === 'ADMIN'
        ? 'Please enter a valid Admin ID (at least 3 characters).'
        : 'Please enter a valid Student ID (at least 3 characters).'
    };
  }
  if (!Number.isFinite(numericAge) || numericAge < 15 || numericAge > 99) {
    return { ok: false, error: 'Please enter a valid age between 15 and 99.' };
  }
  if (!password || password.length < 12) {
    return { ok: false, error: 'Password must be at least 12 characters long.' };
  }
  if (password.toLowerCase() === cleanId.toLowerCase()) {
    return { ok: false, error: 'Password cannot be the same as your ID.' };
  }

  const accounts = loadAllAccounts();
  const duplicate = accounts.find(
    (acc) => acc.userId.toLowerCase() === cleanId.toLowerCase() && acc.role === cleanRole
  );
  if (duplicate) {
    return {
      ok: false,
      error: `That ${cleanRole === 'ADMIN' ? 'Admin ID' : 'Student ID'} is already registered.`
    };
  }

  const newAccount = {
    role: cleanRole,
    fullName: cleanName,
    userId: cleanId,
    age: numericAge,
    password,
    createdAt: new Date().toISOString()
  };

  accounts.push(newAccount);
  saveAllAccounts(accounts);
  saveActiveSession(newAccount);

  return { ok: true, account: newAccount };
}

function authenticateAccount(role, userId, password) {
  const cleanRole = role === 'ADMIN' ? 'ADMIN' : 'STUDENT';
  const cleanId = (userId || '').trim();

  if (!cleanId || !password) {
    return { ok: false, error: 'Please enter both your ID and password.' };
  }

  const accounts = loadAllAccounts();
  const found = accounts.find(
    (acc) =>
      acc.role === cleanRole &&
      acc.userId.toLowerCase() === cleanId.toLowerCase() &&
      acc.password === password
  );

  if (!found) {
    return {
      ok: false,
      error: `Invalid ${cleanRole === 'ADMIN' ? 'Admin' : 'Student'} ID or password.`
    };
  }

  saveActiveSession(found);
  return { ok: true, account: found };
}

function saveActiveSession(account) {
  const sessionData = {
    role: account.role,
    fullName: account.fullName,
    userId: account.userId,
    age: account.age,
    loggedInAt: new Date().toISOString()
  };
  localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(sessionData));
}

function getActiveSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function clearActiveSession() {
  localStorage.removeItem(STORAGE_KEY_SESSION);
}

// Downloadable JSON backup file of all Student & Admin accounts
function downloadAccountsBackupFile() {
  const accounts = loadAllAccounts();
  const payload = {
    app: 'PortalPath 3D — UCSI Campus Navigation',
    exportedAt: new Date().toISOString(),
    totalAccounts: accounts.length,
    accounts
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `portalpath_backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Restore Student & Admin accounts from a previously exported JSON backup file
function restoreAccountsFromBackupFile(file, onDone) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const imported = Array.isArray(parsed) ? parsed : parsed.accounts;
      if (!Array.isArray(imported)) {
        if (typeof onDone === 'function') onDone({ ok: false, error: 'Invalid backup file format.' });
        return;
      }
      const existing = loadAllAccounts();
      const mergedMap = new Map();
      [...existing, ...imported].forEach((acc) => {
        if (acc && acc.userId && acc.role && acc.password) {
          mergedMap.set(`${acc.role}:${acc.userId.toLowerCase()}`, acc);
        }
      });
      const merged = Array.from(mergedMap.values());
      saveAllAccounts(merged);
      if (typeof onDone === 'function') onDone({ ok: true, count: merged.length });
    } catch (_) {
      if (typeof onDone === 'function') onDone({ ok: false, error: 'Could not parse JSON backup file.' });
    }
  };
  reader.readAsText(file);
}