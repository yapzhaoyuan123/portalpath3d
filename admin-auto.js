// admin-auto.js - Admin-exclusive customization studio: rename rooms, edit path color, swap doll presets & walk speed

const ADMIN_STUDIO_STORAGE_KEY = 'portalpath_admin_studio_v1';

const DOLL_PRESETS = {
  explorer: {
    id: 'explorer',
    label: 'Explorer Doll (Cyan)',
    shirtColor: 0x06b6d4,
    pantsColor: 0x1e293b,
    skinColor: 0xf1c27d,
    hairColor: 0x0f172a,
    accentColor: 0x38bdf8,
    scale: 1.0
  },
  cyber_purple: {
    id: 'cyber_purple',
    label: 'Cyber Aura Doll (Purple)',
    shirtColor: 0x9333ea,
    pantsColor: 0x1e1b4b,
    skinColor: 0xeac086,
    hairColor: 0xc084fc,
    accentColor: 0xd946ef,
    scale: 1.03
  },
  emerald_scout: {
    id: 'emerald_scout',
    label: 'Campus Scout Doll (Emerald)',
    shirtColor: 0x10b981,
    pantsColor: 0x064e3b,
    skinColor: 0xf3c68f,
    hairColor: 0x1f2937,
    accentColor: 0x34d399,
    scale: 0.98
  },
  crimson_warden: {
    id: 'crimson_warden',
    label: 'Warden Doll (Crimson)',
    shirtColor: 0xe11d48,
    pantsColor: 0x27272a,
    skinColor: 0xd9a066,
    hairColor: 0x18181b,
    accentColor: 0xfb7185,
    scale: 1.05
  }
};

const DEFAULT_ADMIN_SETTINGS = {
  pathColor: '#06b6d4',
  dollPreset: 'explorer',
  walkSpeed: 0.0011,
  renamedRooms: {}
};

let ADMIN_SETTINGS = loadAdminStudioSettings();

function loadAdminStudioSettings() {
  try {
    const raw = localStorage.getItem(ADMIN_STUDIO_STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_ADMIN_SETTINGS));
    const parsed = JSON.parse(raw);
    return {
      pathColor: parsed.pathColor || DEFAULT_ADMIN_SETTINGS.pathColor,
      dollPreset: DOLL_PRESETS[parsed.dollPreset] ? parsed.dollPreset : DEFAULT_ADMIN_SETTINGS.dollPreset,
      walkSpeed: typeof parsed.walkSpeed === 'number' ? parsed.walkSpeed : DEFAULT_ADMIN_SETTINGS.walkSpeed,
      renamedRooms: parsed.renamedRooms && typeof parsed.renamedRooms === 'object' ? parsed.renamedRooms : {}
    };
  } catch (_) {
    return JSON.parse(JSON.stringify(DEFAULT_ADMIN_SETTINGS));
  }
}

function saveAdminStudioSettings() {
  localStorage.setItem(ADMIN_STUDIO_STORAGE_KEY, JSON.stringify(ADMIN_SETTINGS));
}

function applySavedRoomRenames() {
  if (typeof CLASSROOMS === 'undefined' || !ADMIN_SETTINGS.renamedRooms) return;
  Object.entries(ADMIN_SETTINGS.renamedRooms).forEach(([code, newName]) => {
    if (CLASSROOMS[code] && newName) {
      CLASSROOMS[code].name = newName;
    }
  });
}

function applyAdminSettingsToScene() {
  applySavedRoomRenames();

  if (typeof refreshDestinationDropdown === 'function') {
    refreshDestinationDropdown();
  }

  if (typeof pathController !== 'undefined' && pathController) {
    pathController.speed = ADMIN_SETTINGS.walkSpeed;
    if (typeof pathController.setPathColor === 'function') {
      pathController.setPathColor(ADMIN_SETTINGS.pathColor);
    }
  }

  if (typeof applyDollPresetToAvatar === 'function') {
    applyDollPresetToAvatar(ADMIN_SETTINGS.dollPreset);
  }
}

function adminRenameClassroom() {
  const codeSelect = document.getElementById('admin-room-code');
  const nameInput = document.getElementById('admin-room-new-name');
  const feedback = document.getElementById('admin-studio-feedback');

  if (!codeSelect || !nameInput || typeof CLASSROOMS === 'undefined') return;

  const code = codeSelect.value;
  const trimmedName = nameInput.value.trim();

  if (!code || !CLASSROOMS[code]) return;
  if (!trimmedName) {
    if (feedback) feedback.textContent = 'Enter a new classroom name first.';
    return;
  }

  CLASSROOMS[code].name = trimmedName;
  ADMIN_SETTINGS.renamedRooms[code] = trimmedName;
  saveAdminStudioSettings();

  if (typeof refreshDestinationDropdown === 'function') {
    refreshDestinationDropdown(code);
  }
  if (typeof rebuildCampusRooms === 'function') {
    rebuildCampusRooms();
  }

  nameInput.value = '';
  if (feedback) {
    feedback.textContent = `Renamed ${code} → "${trimmedName}"`;
  }
}

function adminUpdatePathColor(hexColor) {
  if (!hexColor) return;
  ADMIN_SETTINGS.pathColor = hexColor;
  saveAdminStudioSettings();

  const picker = document.getElementById('admin-path-color');
  if (picker && picker.value.toLowerCase() !== hexColor.toLowerCase()) {
    picker.value = hexColor;
  }

  if (typeof pathController !== 'undefined' && pathController && typeof pathController.setPathColor === 'function') {
    pathController.setPathColor(hexColor);
  }

  const feedback = document.getElementById('admin-studio-feedback');
  if (feedback) {
    feedback.textContent = `Path color updated to ${hexColor.toUpperCase()}`;
  }
}

function adminSelectDollPreset(presetId) {
  if (!DOLL_PRESETS[presetId]) return;
  ADMIN_SETTINGS.dollPreset = presetId;
  saveAdminStudioSettings();

  if (typeof applyDollPresetToAvatar === 'function') {
    applyDollPresetToAvatar(presetId);
  }

  const feedback = document.getElementById('admin-studio-feedback');
  if (feedback) {
    feedback.textContent = `Character switched to ${DOLL_PRESETS[presetId].label}`;
  }
}

function adminUpdateWalkSpeed(val) {
  const speed = Number(val);
  if (!Number.isFinite(speed) || speed <= 0) return;
  ADMIN_SETTINGS.walkSpeed = speed;
  saveAdminStudioSettings();

  if (typeof pathController !== 'undefined' && pathController) {
    pathController.speed = speed;
  }

  const label = document.getElementById('admin-speed-label');
  if (label) {
    label.textContent = `${(speed * 1000).toFixed(2)}x`;
  }
}

function adminResetStudioDefaults() {
  // Put the original names back on every renamed classroom
  const originals = Object.assign({}, DEFAULT_CLASSROOMS, LEVEL2_CLASSROOMS, LEVEL3_CLASSROOMS, LEVEL4_CLASSROOMS);
  Object.keys(ADMIN_SETTINGS.renamedRooms || {}).forEach((code) => {
    if (CLASSROOMS[code] && originals[code]) CLASSROOMS[code].name = originals[code].name;
  });

  ADMIN_SETTINGS = JSON.parse(JSON.stringify(DEFAULT_ADMIN_SETTINGS));
  saveAdminStudioSettings();
  renderAdminStudioControls();
  applyAdminSettingsToScene();
  if (typeof rebuildCampusRooms === 'function') rebuildCampusRooms();

  const feedback = document.getElementById('admin-studio-feedback');
  if (feedback) {
    feedback.textContent = 'Reset Admin Studio settings to default.';
  }
}

function renderAdminStudioControls() {
  const mount = document.getElementById('admin-editor-mount');
  if (!mount) return;

  const roomOptions = typeof CLASSROOMS !== 'undefined'
    ? Object.values(CLASSROOMS)
        .map((r) => `<option value="${r.code}">${r.code} — ${r.name}</option>`)
        .join('')
    : '';

  const dollOptions = Object.values(DOLL_PRESETS)
    .map(
      (preset) =>
        `<option value="${preset.id}" ${ADMIN_SETTINGS.dollPreset === preset.id ? 'selected' : ''}>${preset.label}</option>`
    )
    .join('');

  const swatches = ['#06b6d4', '#a855f7', '#10b981', '#f59e0b', '#f43f5e'];
  const swatchHtml = swatches
    .map(
      (hex) =>
        `<button type="button" onclick="adminUpdatePathColor('${hex}')" title="${hex}"
          class="w-5 h-5 rounded-full border border-white/25 hover:scale-110 transition" style="background:${hex}"></button>`
    )
    .join('');

  mount.innerHTML = `
    <!-- 1. Rename Classroom -->
    <div class="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
      <div class="text-[11px] font-semibold text-gray-300">Rename Classroom</div>
      <select id="admin-room-code"
        class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-white">
        ${roomOptions}
      </select>
      <div class="flex gap-1.5">
        <input id="admin-room-new-name" type="text" placeholder="New room title..."
          class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-white focus:outline-none focus:border-amber-400" />
        <button type="button" onclick="adminRenameClassroom()"
          class="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold">
          Save
        </button>
      </div>
    </div>

    <!-- 2. Edit Path Color -->
    <div class="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
      <div class="flex items-center justify-between text-[11px]">
        <span class="font-semibold text-gray-300">Path Color</span>
        <div class="flex items-center gap-1.5">
          ${swatchHtml}
          <input id="admin-path-color" type="color" value="${ADMIN_SETTINGS.pathColor}"
            onchange="adminUpdatePathColor(this.value)"
            class="w-6 h-5 rounded bg-transparent border-0 cursor-pointer" />
        </div>
      </div>
    </div>

    <!-- 3. Change Human Character / Doll -->
    <div class="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
      <label for="admin-doll-select" class="block text-[11px] font-semibold text-gray-300">
        Character / Doll Model
      </label>
      <select id="admin-doll-select" onchange="adminSelectDollPreset(this.value)"
        class="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-white focus:outline-none focus:border-amber-400">
        ${dollOptions}
      </select>
    </div>

    <!-- 4. Walk Speed -->
    <div class="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
      <div class="flex items-center justify-between text-[11px]">
        <span class="font-semibold text-gray-300">Avatar Pace</span>
        <span id="admin-speed-label" class="text-amber-300 font-semibold">${(ADMIN_SETTINGS.walkSpeed * 1000).toFixed(2)}x</span>
      </div>
      <input type="range" min="0.0005" max="0.0030" step="0.0001" value="${ADMIN_SETTINGS.walkSpeed}"
        oninput="adminUpdateWalkSpeed(this.value)"
        class="w-full accent-amber-400 cursor-pointer" />
    </div>

    <div class="flex items-center justify-between pt-1">
      <span id="admin-studio-feedback" class="text-[10px] text-emerald-300 truncate max-w-[190px]">Admin tools ready</span>
      <button type="button" onclick="adminResetStudioDefaults()"
        class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] text-gray-300">
        Reset Defaults
      </button>
    </div>
  `;
}

window.addEventListener('DOMContentLoaded', () => {
  applySavedRoomRenames();
  renderAdminStudioControls();
});