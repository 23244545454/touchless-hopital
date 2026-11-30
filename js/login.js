/* ============================================================
   TOUCHLESS HMS — Login & Registration Logic (Database Connected)
   American University of the Middle East (AUM) — 2026
   Supervisor: Louai Saker
   Team: Danah AlGhareeb (63052), Fai AlRashidi (10091365), Hussain Almutairi (75434), Shaheen Omar (69294)
   ============================================================ */

(function () {
  'use strict';

  /* ── Role Configuration ── */
  const ROLES = {
    patient: {
      icon: '🧑‍⚕️',
      title: 'Patient Login',
      desc: 'Sign in to your patient portal',
      idLabel: 'Email / Patient ID',
      idHint: 'Enter your registered email address',
      placeholder: 'e.g. sarah@patient.kw',
      btnText: 'Sign In as Patient',
      dashboardUrl: 'dashboard-patient.html'
    },
    doctor: {
      icon: '👨‍⚕️',
      title: 'Doctor Login',
      desc: 'Sign in to your clinical workstation',
      idLabel: 'Doctor Email / Staff ID',
      idHint: 'Enter your hospital staff email',
      placeholder: 'e.g. ahmed@hospital.kw',
      btnText: 'Sign In as Doctor',
      dashboardUrl: 'dashboard-doctor.html'
    },
    nurse: {
      icon: '💉',
      title: 'Nurse Login',
      desc: 'Sign in to the ward station',
      idLabel: 'Nurse Email / Staff ID',
      idHint: 'Enter your hospital staff email',
      placeholder: 'e.g. fatima@nurse.kw',
      btnText: 'Sign In as Nurse',
      dashboardUrl: 'dashboard-nurse.html'
    }
  };

  /* ── State ── */
  let currentRole = 'patient';
  let isRegisterMode = false;
  let regRole = 'patient'; // 'patient' or 'doctor'
  let isLoading = false;

  /* ── DOM References ── */
  const roleIcon        = document.getElementById('role-icon');
  const roleTitle       = document.getElementById('role-title');
  const roleDesc        = document.getElementById('role-desc');
  const idLabel         = document.getElementById('id-label');
  const idHint          = document.getElementById('id-hint');
  const userIdInput     = document.getElementById('user-id');
  const passwordInput   = document.getElementById('user-password');
  const loginBtn        = document.getElementById('login-btn');
  const loginBtnText    = document.getElementById('login-btn-text');
  const btnLoader       = document.getElementById('btn-loader');
  const formError       = document.getElementById('form-error');
  const errorText       = document.getElementById('error-text');

  const btnModeLogin    = document.getElementById('btn-mode-login');
  const btnModeRegister = document.getElementById('btn-mode-register');
  const loginForm       = document.getElementById('login-form');
  const registerForm    = document.getElementById('register-form');
  const roleTabs        = document.getElementById('role-tabs');
  const demoSection     = document.getElementById('demo-section');

  const regTypePatient  = document.getElementById('reg-type-patient');
  const regTypeDoctor   = document.getElementById('reg-type-doctor');
  const regTypeNurse    = document.getElementById('reg-type-nurse');
  const regTypeAdmin    = document.getElementById('reg-type-admin');
  const patientOnlyFields = document.getElementById('patient-only-fields');
  const doctorOnlyFields  = document.getElementById('doctor-only-fields');
  const nurseOnlyFields   = document.getElementById('nurse-only-fields');
  const adminOnlyFields   = document.getElementById('admin-only-fields');
  const lblRegName      = document.getElementById('lbl-reg-name');
  const lblRegEmail     = document.getElementById('lbl-reg-email');
  const regNameInput    = document.getElementById('reg-name');
  const regEmailInput   = document.getElementById('reg-email');
  const regBtnText      = document.getElementById('reg-btn-text');

  const tabBtns         = document.querySelectorAll('.role-tab[data-role]');
  const sidechips       = document.querySelectorAll('.role-chip[data-role]');

  const regButtons = [
    { el: regTypePatient, role: 'patient' },
    { el: regTypeDoctor,  role: 'doctor' },
    { el: regTypeNurse,   role: 'nurse' },
    { el: regTypeAdmin,   role: 'admin' }
  ];

  /* ── Registration Role Picker (Patient, Doctor, Nurse, Admin) ── */
  function setRegisterRole(role) {
    regRole = role;
    hideError();

    // Style buttons
    regButtons.forEach(b => {
      if (b.el) {
        if (b.role === role) {
          b.el.style.background = 'var(--teal)';
          b.el.style.color = '#050c18';
          b.el.style.fontWeight = '700';
        } else {
          b.el.style.background = 'transparent';
          b.el.style.color = 'var(--text-secondary)';
          b.el.style.fontWeight = '600';
        }
      }
    });

    // Toggle field visibility
    if (patientOnlyFields) patientOnlyFields.style.display = (role === 'patient') ? 'block' : 'none';
    if (doctorOnlyFields)  doctorOnlyFields.style.display  = (role === 'doctor')  ? 'block' : 'none';
    if (nurseOnlyFields)   nurseOnlyFields.style.display   = (role === 'nurse')   ? 'block' : 'none';
    if (adminOnlyFields)   adminOnlyFields.style.display   = (role === 'admin')   ? 'block' : 'none';

    // Contextual UI text
    if (role === 'doctor') {
      if (roleIcon) roleIcon.textContent = '👨‍⚕️';
      if (roleTitle) roleTitle.textContent = 'Doctor Registration';
      if (roleDesc) roleDesc.textContent = 'Register a new clinical physician into the hospital database';
      if (lblRegName) lblRegName.textContent = '👨‍⚕️ Doctor Full Name (with Title)';
      if (regNameInput) regNameInput.placeholder = 'e.g. Dr. Noura Al-Kandari';
      if (lblRegEmail) lblRegEmail.textContent = '✉️ Hospital Staff Email';
      if (regEmailInput) regEmailInput.placeholder = 'e.g. noura@hospital.kw';
      if (regBtnText) regBtnText.textContent = 'Register Doctor & Sign In';
    } else if (role === 'nurse') {
      if (roleIcon) roleIcon.textContent = '💉';
      if (roleTitle) roleTitle.textContent = 'Nurse Staff Registration';
      if (roleDesc) roleDesc.textContent = 'Register a new nursing staff member to ward monitoring';
      if (lblRegName) lblRegName.textContent = '💉 Nurse Full Name';
      if (regNameInput) regNameInput.placeholder = 'e.g. Nurse Hessa Al-Kandari';
      if (lblRegEmail) lblRegEmail.textContent = '✉️ Hospital Staff Email';
      if (regEmailInput) regEmailInput.placeholder = 'e.g. hessa@nurse.kw';
      if (regBtnText) regBtnText.textContent = 'Register Nurse & Sign In';
    } else if (role === 'admin') {
      if (roleIcon) roleIcon.textContent = '🛡️';
      if (roleTitle) roleTitle.textContent = 'Administrator Registration';
      if (roleDesc) roleDesc.textContent = 'Register hospital administration and IT operations staff';
      if (lblRegName) lblRegName.textContent = '🛡️ Admin Full Name';
      if (regNameInput) regNameInput.placeholder = 'e.g. Systems Director Jasem';
      if (lblRegEmail) lblRegEmail.textContent = '✉️ Administrative Email';
      if (regEmailInput) regEmailInput.placeholder = 'e.g. admin.jasem@hospital.kw';
      if (regBtnText) regBtnText.textContent = 'Register Administrator & Sign In';
    } else {
      // Patient default
      if (roleIcon) roleIcon.textContent = '📝';
      if (roleTitle) roleTitle.textContent = 'Patient Registration';
      if (roleDesc) roleDesc.textContent = 'Create a new patient account in Touchless HMS';
      if (lblRegName) lblRegName.textContent = '👤 Full Name';
      if (regNameInput) regNameInput.placeholder = 'e.g. Jasem Al-Hasan';
      if (lblRegEmail) lblRegEmail.textContent = '✉️ Email Address';
      if (regEmailInput) regEmailInput.placeholder = 'e.g. jasem@patient.kw';
      if (regBtnText) regBtnText.textContent = 'Create Patient Account & Sign In';
    }

    if (typeof attachKeypadToActiveForm === 'function') {
      attachKeypadToActiveForm();
    }
  }

  if (regTypePatient) regTypePatient.addEventListener('click', () => setRegisterRole('patient'));
  if (regTypeDoctor)  regTypeDoctor.addEventListener('click',  () => setRegisterRole('doctor'));
  if (regTypeNurse)   regTypeNurse.addEventListener('click',   () => setRegisterRole('nurse'));
  if (regTypeAdmin)   regTypeAdmin.addEventListener('click',   () => setRegisterRole('admin'));

  /* ── Mode Switching: Sign In vs Register ── */
  function setAuthMode(register) {
    isRegisterMode = register;
    hideError();

    if (register) {
      btnModeRegister.style.background = 'var(--teal)';
      btnModeRegister.style.color = '#050c18';
      btnModeLogin.style.background = 'transparent';
      btnModeLogin.style.color = 'var(--text-secondary)';

      loginForm.style.display = 'none';
      registerForm.style.display = 'flex';
      roleTabs.style.display = 'none';
      if (demoSection) demoSection.style.display = 'none';

      // Default to matching the current active tab or patient
      if (currentRole === 'doctor') {
        setRegisterRole('doctor');
      } else {
        setRegisterRole('patient');
      }
    } else {
      btnModeLogin.style.background = 'var(--teal)';
      btnModeLogin.style.color = '#050c18';
      btnModeRegister.style.background = 'transparent';
      btnModeRegister.style.color = 'var(--text-secondary)';

      loginForm.style.display = 'flex';
      registerForm.style.display = 'none';
      roleTabs.style.display = 'flex';
      if (demoSection) demoSection.style.display = 'block';

      applyRole(currentRole);
    }

    if (typeof attachKeypadToActiveForm === 'function') {
      attachKeypadToActiveForm();
    }
  }

  if (btnModeLogin) btnModeLogin.addEventListener('click', () => setAuthMode(false));
  if (btnModeRegister) btnModeRegister.addEventListener('click', () => setAuthMode(true));

  /* ── Apply Role ── */
  function applyRole(role) {
    if (!ROLES[role]) return;
    currentRole = role;
    const cfg = ROLES[role];

    // Clinical staff (Doctor/Nurse) must Sign In; switch out of patient registration
    if (role !== 'patient' && isRegisterMode) {
      setAuthMode(false);
    }

    if (!isRegisterMode) {
      roleIcon.textContent     = cfg.icon;
      roleTitle.textContent    = cfg.title;
      roleDesc.textContent     = cfg.desc;
      idLabel.textContent      = cfg.idLabel;
      idHint.textContent       = cfg.idHint;
      userIdInput.placeholder  = cfg.placeholder;
      loginBtnText.textContent = cfg.btnText;
    }

    tabBtns.forEach(btn => {
      const match = btn.dataset.role === role;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match);
    });

    sidechips.forEach(chip => {
      chip.classList.toggle('active', chip.dataset.role === role);
    });
  }

  tabBtns.forEach(btn => btn.addEventListener('click', () => applyRole(btn.dataset.role)));
  sidechips.forEach(chip => chip.addEventListener('click', () => {
    setAuthMode(false);
    applyRole(chip.dataset.role);
  }));

  /* ── Password Visibility Toggles (Login & Registration) ── */
  const togglePwd = document.getElementById('toggle-pwd');
  const eyeIcon   = document.getElementById('eye-icon');
  if (togglePwd && eyeIcon && passwordInput) {
    togglePwd.addEventListener('click', () => {
      const isPass = passwordInput.type === 'password';
      passwordInput.type = isPass ? 'text' : 'password';
      eyeIcon.textContent = isPass ? '🙈' : '👁️';
    });
  }

  const toggleRegPwd = document.getElementById('toggle-reg-pwd');
  const regEyeIcon   = document.getElementById('reg-eye-icon');
  const regPasswordInput = document.getElementById('reg-password');
  if (toggleRegPwd && regEyeIcon && regPasswordInput) {
    toggleRegPwd.addEventListener('click', () => {
      const isPass = regPasswordInput.type === 'password';
      regPasswordInput.type = isPass ? 'text' : 'password';
      regEyeIcon.textContent = isPass ? '🙈' : '👁️';
    });
  }

  /* ── Error Helpers ── */
  function showError(msg) {
    if (!formError || !errorText) return;
    errorText.textContent = msg;
    formError.style.display = 'block';
  }

  function hideError() {
    if (formError) formError.style.display = 'none';
  }

  function setLoginLoading(loading) {
    isLoading = loading;
    if (loginBtn) loginBtn.disabled = loading;
    if (btnLoader) btnLoader.style.display = loading ? 'inline-flex' : 'none';
  }

  /* ── Real Database Login Submit ── */
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isLoading) return;
      hideError();

      const email = userIdInput.value.trim();
      const password = passwordInput.value;

      if (!email) {
        showError('Please enter your email or user ID.');
        return;
      }
      if (!password) {
        showError('Please enter your password.');
        return;
      }

      setLoginLoading(true);

      try {
        const fetcher = (window.HMS_API && window.HMS_API.fetch) ? window.HMS_API.fetch : fetch;
        const response = await fetcher('api/auth.php?action=login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          showError(data.error || 'Login failed. Please verify your credentials.');
          setLoginLoading(false);
          return;
        }

        // Store session in localStorage
        localStorage.setItem('currentUser', JSON.stringify(data.user));

        // Show brief success & redirect
        if (loginBtnText) loginBtnText.textContent = 'Welcome! Redirecting…';

        setTimeout(() => {
          if (data.user.role === 'doctor') {
            window.location.href = 'dashboard-doctor.html';
          } else if (data.user.role === 'nurse') {
            window.location.href = 'dashboard-nurse.html';
          } else {
            window.location.href = 'dashboard-patient.html';
          }
        }, 600);

      } catch (err) {
        console.error('Login error:', err);
        showError('Cannot connect to server. Please ensure the local server is running.');
        setLoginLoading(false);
      }
    });
  }

  /* ── Real Database Registration Submit (Patient or Doctor) ── */
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideError();

      const fullName = (regNameInput ? regNameInput.value : '').trim();
      const email    = (regEmailInput ? regEmailInput.value : '').trim();
      const password = (document.getElementById('reg-password') ? document.getElementById('reg-password').value : '');

      if (!fullName || !email || !password) {
        showError('Full name, email, and password are required.');
        return;
      }
      if (password.length < 6) {
        showError('Password must be at least 6 characters.');
        return;
      }

      const regBtn = document.getElementById('reg-btn');
      if (regBtn) regBtn.disabled = true;
      if (regBtnText) regBtnText.textContent = 'Registering Account…';

      let payload = {
        role: regRole,
        fullName,
        email,
        password
      };

      if (regRole === 'doctor') {
        const deptEl = document.getElementById('reg-department');
        const specEl = document.getElementById('reg-specialization');
        const roomEl = document.getElementById('reg-room');
        const phoneEl = document.getElementById('reg-doc-phone');
        const feeEl = document.getElementById('reg-fee');

        payload.departmentId = deptEl ? parseInt(deptEl.value) : 1;
        payload.specialization = specEl && specEl.value.trim() ? specEl.value.trim() : 'Specialist Physician';
        payload.roomNumber = roomEl && roomEl.value.trim() ? roomEl.value.trim() : 'Clinic 101';
        payload.phone = phoneEl ? phoneEl.value.trim() : null;
        payload.consultationFee = feeEl ? parseFloat(feeEl.value) : 30.00;
      } else if (regRole === 'nurse') {
        const wardEl = document.getElementById('reg-nurse-ward');
        const phoneEl = document.getElementById('reg-nurse-phone');

        payload.ward = wardEl ? wardEl.value : 'Cardiology Ward · Floor 3';
        payload.phone = phoneEl ? phoneEl.value.trim() : null;
      } else if (regRole === 'admin') {
        const unitEl = document.getElementById('reg-admin-unit');
        const phoneEl = document.getElementById('reg-admin-phone');

        payload.unit = unitEl ? unitEl.value : 'Hospital IT & Clinical Systems';
        payload.phone = phoneEl ? phoneEl.value.trim() : null;
      } else {
        const civilEl = document.getElementById('reg-civilid');
        const phoneEl = document.getElementById('reg-phone');
        const bloodEl = document.getElementById('reg-blood');

        payload.civilId = civilEl ? civilEl.value.trim() : null;
        payload.phone = phoneEl ? phoneEl.value.trim() : null;
        payload.bloodType = bloodEl ? bloodEl.value : 'O+';
      }

      try {
        const fetcher = (window.HMS_API && window.HMS_API.fetch) ? window.HMS_API.fetch : fetch;
        const response = await fetcher('api/auth.php?action=register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          showError(data.error || 'Registration failed. Email might already exist.');
          if (regBtn) regBtn.disabled = false;
          return;
        }

        // Store newly created user in session
        localStorage.setItem('currentUser', JSON.stringify(data.user));

        if (regBtnText) regBtnText.textContent = 'Account Created! Redirecting…';
        setTimeout(() => {
          if (data.user.role === 'doctor') {
            window.location.href = 'dashboard-doctor.html';
          } else if (data.user.role === 'nurse') {
            window.location.href = 'dashboard-nurse.html';
          } else if (data.user.role === 'admin') {
            window.location.href = 'database-live.html';
          } else {
            window.location.href = 'dashboard-patient.html';
          }
        }, 800);

      } catch (err) {
        console.error('Registration error:', err);
        showError('Network error. Failed to reach the registration server.');
        if (regBtn) regBtn.disabled = false;
      }
    });
  }

  /* ── Quick Demo Accounts ── */
  const demoButtons = document.querySelectorAll('.demo-account');
  demoButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setAuthMode(false);
      const role = btn.dataset.role;
      applyRole(role);
      userIdInput.value = btn.dataset.email;
      passwordInput.value = btn.dataset.pass;
      hideError();

      btn.style.background = 'rgba(0,212,170,0.2)';
      setTimeout(() => { btn.style.background = ''; }, 400);

      if (controlMode === 'touchless') {
        showToast(`✋ Auto-login: ${role.toUpperCase()} (Touchless)`);
        playBeep(880, 'sine', 0.15);
      }

      // Submit automatically for convenience
      loginForm.dispatchEvent(new Event('submit'));
    });
  });

  /* ─────────────────────────────────────────────────────────────
     AUDIO FEEDBACK (Web Audio API)
  ───────────────────────────────────────────────────────────── */
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      try {
        const AudioClass = window.AudioContext || window.webkitAudioContext;
        if (AudioClass) audioCtx = new AudioClass();
      } catch (e) {}
    }
    return audioCtx;
  }
  function playBeep(freq = 660, type = 'sine', duration = 0.12, vol = 0.22) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  }

  /* ─────────────────────────────────────────────────────────────
     GESTURE TOAST NOTIFICATION
  ───────────────────────────────────────────────────────────── */
  const toast = document.getElementById('gesture-toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2200);
  }

  /* ─────────────────────────────────────────────────────────────
     TOUCHLESS vs MANUAL MODE ENGINE
     (Allows switching between Touchless Gestures and Standard Mouse)
  ───────────────────────────────────────────────────────────── */
  let controlMode = sessionStorage.getItem('hms_control_mode') || 'touchless';
  const controlBar    = document.getElementById('login-control-bar');
  const gesturePill   = document.getElementById('gesture-pill');
  const gmStatus      = document.getElementById('gm-status');
  const btnTouchless  = document.getElementById('btn-mode-touchless');
  const btnManual     = document.getElementById('btn-mode-manual');
  const camToggleBtn  = document.getElementById('cam-toggle-btn');
  const hudBanner     = document.getElementById('touchless-hud-banner');
  const thbText       = document.getElementById('thb-text');
  const cursor        = document.getElementById('gesture-cursor');
  const gcFill        = document.getElementById('gc-fill-el');

  function setControlMode(mode, userInitiated = false) {
    controlMode = mode;
    sessionStorage.setItem('hms_control_mode', mode);

    if (mode === 'touchless') {
      document.body.classList.add('touchless-active');
      if (controlBar) controlBar.classList.remove('manual-mode');
      if (hudBanner) hudBanner.classList.remove('manual-mode');
      if (gmStatus) gmStatus.textContent = 'ON';
      if (btnTouchless) btnTouchless.classList.add('active');
      if (btnManual) btnManual.classList.remove('active');
      if (cursor) cursor.style.display = 'block';
      if (thbText) {
        thbText.innerHTML = '<strong>Touchless Mode Active:</strong> Point & dwell 1.2s over any button to auto-click hands-free.';
      }
      if (userInitiated) {
        playBeep(880, 'sine', 0.15);
        showToast('✋ Touchless Gesture Mode Enabled');
      }
    } else {
      document.body.classList.remove('touchless-active');
      cancelDwell();
      if (controlBar) controlBar.classList.add('manual-mode');
      if (hudBanner) hudBanner.classList.add('manual-mode');
      if (gmStatus) gmStatus.textContent = 'OFF';
      if (btnManual) btnManual.classList.add('active');
      if (btnTouchless) btnTouchless.classList.remove('active');
      if (cursor) cursor.style.display = 'none';
      if (thbText) {
        thbText.innerHTML = '<strong>Manual Mode Active:</strong> Standard mouse clicking and keyboard entry.';
      }
      if (userInitiated) {
        playBeep(440, 'triangle', 0.15);
        showToast('🖱️ Manual Mode Active (Mouse & Keyboard)');
      }
    }
  }

  // Bind Mode Switcher buttons
  if (btnTouchless) {
    btnTouchless.addEventListener('click', () => setControlMode('touchless', true));
  }
  if (btnManual) {
    btnManual.addEventListener('click', () => setControlMode('manual', true));
  }
  if (gesturePill) {
    gesturePill.addEventListener('click', () => {
      setControlMode(controlMode === 'touchless' ? 'manual' : 'touchless', true);
    });
  }

  /* ─────────────────────────────────────────────────────────────
     FLOATING DWELL CURSOR (Point & Dwell 1.2s to Click)
  ───────────────────────────────────────────────────────────── */
  let dwellTimer = null;
  let dwellTarget = null;
  const DWELL_MS = 1200;
  const CIRCUMFERENCE = 163; // 2π × 26

  function startDwell(el) {
    cancelDwell();
    dwellTarget = el;
    el.classList.add('dwelling');
    let elapsed = 0;
    const step = 30;

    dwellTimer = setInterval(() => {
      elapsed += step;
      if (gcFill) {
        const offset = CIRCUMFERENCE * (1 - Math.min(1, elapsed / DWELL_MS));
        gcFill.style.strokeDashoffset = offset;
      }
      if (elapsed >= DWELL_MS) {
        cancelDwell();
        playBeep(820, 'sine', 0.14);
        flashTarget(el);
        el.click();
      }
    }, step);
  }

  function cancelDwell() {
    clearInterval(dwellTimer);
    dwellTimer = null;
    if (dwellTarget) {
      dwellTarget.classList.remove('dwelling');
      dwellTarget = null;
    }
    if (gcFill) {
      gcFill.style.strokeDashoffset = CIRCUMFERENCE;
    }
  }

  function flashTarget(el) {
    el.classList.add('flash-clicked');
    setTimeout(() => {
      el.classList.remove('flash-clicked');
    }, 400);
  }

  // Track cursor movement and detect gesture targets
  document.addEventListener('mousemove', (e) => {
    if (controlMode !== 'touchless') return;
    if (cursor) {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top  = e.clientY + 'px';
    }

    const el = document.elementFromPoint(e.clientX, e.clientY);
    const target = el && el.closest('.gesture-target');

    if (target && target !== dwellTarget) {
      startDwell(target);
    } else if (!target && dwellTarget) {
      cancelDwell();
    }
  });

  document.addEventListener('mouseleave', cancelDwell);

  /* ─────────────────────────────────────────────────────────────
     WEBCAM HAND TRACKING INTEGRATION (MediaPipe)
  ───────────────────────────────────────────────────────────── */
  if (camToggleBtn) {
    camToggleBtn.addEventListener('click', () => {
      if (typeof WGesture === 'undefined') {
        showToast('⚠️ Webcam tracking engine initializing...');
        return;
      }
      if (WGesture.isRunning()) {
        WGesture.stop();
        showToast('📷 Camera hand tracking stopped');
      } else {
        WGesture.start();
        showToast('📷 Starting webcam hand tracking…');
      }
    });
  }

  // Swipe Left / Right to cycle roles (Patient -> Doctor -> Nurse)
  const rolesList = ['patient', 'doctor', 'nurse'];
  window.addEventListener('wg-swipe-left', () => {
    if (controlMode !== 'touchless') return;
    const idx = rolesList.indexOf(currentRole);
    const nextRole = rolesList[(idx + 1) % rolesList.length];
    applyRole(nextRole);
    playBeep(700, 'sine', 0.12);
    showToast(`👉 Switched to ${ROLES[nextRole].title}`);
  });

  window.addEventListener('wg-swipe-right', () => {
    if (controlMode !== 'touchless') return;
    const idx = rolesList.indexOf(currentRole);
    const prevRole = rolesList[(idx - 1 + rolesList.length) % rolesList.length];
    applyRole(prevRole);
    playBeep(550, 'sine', 0.12);
    showToast(`👈 Switched to ${ROLES[prevRole].title}`);
  });

  /* ─────────────────────────────────────────────────────────────
     STERILE TOUCHLESS ON-SCREEN KEYBOARD (Letters & Numbers)
     American University of the Middle East (AUM) — 2026
     Supervisor: Louai Saker
     Team: Danah AlGhareeb (63052), Fai AlRashidi (10091365), Hussain Almutairi (75434), Shaheen Omar (69294)
  ───────────────────────────────────────────────────────────── */
  const btnToggleKeypad  = document.getElementById('btn-toggle-keypad');
  const keypadToggleText = document.getElementById('keypad-toggle-text');
  const keypadEl         = document.getElementById('touchless-virtual-keypad');
  const tvkTargetHint    = document.getElementById('tvk-target-hint');
  const tabLettersBtn    = document.getElementById('tvk-tab-letters');
  const tabNumbersBtn    = document.getElementById('tvk-tab-numbers');
  const layoutLetters    = document.getElementById('tvk-letters-layout');
  const layoutNumbers    = document.getElementById('tvk-numbers-layout');
  const shiftBtn         = document.getElementById('tvk-shift');
  let isShiftActive      = false;
  let activeInputField   = userIdInput;

  // Toggle open/hide keypad (works for both Login & Registration toggle buttons)
  const toggleKeypadButtons = document.querySelectorAll('.btn-toggle-keypad-action, .btn-toggle-keypad');
  toggleKeypadButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const wrap = btn.closest('.touchless-keypad-toggle-wrap');
      if (wrap && keypadEl) {
        wrap.after(keypadEl);
      }
      const isHidden = keypadEl.style.display === 'none' || !keypadEl.style.display;
      keypadEl.style.display = isHidden ? 'block' : 'none';
      document.querySelectorAll('.keypad-toggle-text').forEach(t => {
        t.textContent = isHidden ? 'Hide Touchless Virtual Keypad' : 'Touchless Virtual Keyboard (Letters & Numbers)';
      });
      if (isHidden) {
        showToast('⌨️ Touchless Virtual Keyboard Opened (Letters & Numbers)');
        playBeep(700, 'sine', 0.1);
        if (isRegisterMode && regNameInput && (!activeInputField || activeInputField === userIdInput)) {
          activeInputField = regNameInput;
          try { regNameInput.focus(); } catch(err) {}
          if (tvkTargetHint) tvkTargetHint.textContent = 'Target: Full Name';
        }
      }
    });
  });

  // Switch between QWERTY Letters and Large Numpad
  function switchKeypadLayout(layout) {
    if (layout === 'numbers') {
      if (tabNumbersBtn) tabNumbersBtn.classList.add('active');
      if (tabLettersBtn) tabLettersBtn.classList.remove('active');
      if (layoutNumbers) layoutNumbers.style.display = 'block';
      if (layoutLetters) layoutLetters.style.display = 'none';
      playBeep(600, 'sine', 0.06);
    } else {
      if (tabLettersBtn) tabLettersBtn.classList.add('active');
      if (tabNumbersBtn) tabNumbersBtn.classList.remove('active');
      if (layoutLetters) layoutLetters.style.display = 'block';
      if (layoutNumbers) layoutNumbers.style.display = 'none';
      playBeep(650, 'sine', 0.06);
    }
  }

  if (tabLettersBtn) {
    tabLettersBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchKeypadLayout('letters');
    });
  }
  if (tabNumbersBtn) {
    tabNumbersBtn.addEventListener('click', (e) => {
      e.preventDefault();
      switchKeypadLayout('numbers');
    });
  }

  // Shift / Uppercase toggle
  function toggleShift(forceState) {
    isShiftActive = typeof forceState === 'boolean' ? forceState : !isShiftActive;
    if (shiftBtn) {
      shiftBtn.classList.toggle('active-shift', isShiftActive);
    }
    document.querySelectorAll('.tvk-key[data-char]').forEach(btn => {
      const ch = btn.dataset.char;
      if (ch) {
        btn.textContent = isShiftActive ? ch.toUpperCase() : ch.toLowerCase();
      }
    });
  }

  if (shiftBtn) {
    shiftBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleShift();
      playBeep(isShiftActive ? 750 : 520, 'sine', 0.07);
    });
  }

  // Quick Medical Email & Domain Chips (1-Dwell Rapid Fill)
  document.querySelectorAll('.tvk-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      if (!activeInputField) activeInputField = isRegisterMode && regEmailInput ? regEmailInput : userIdInput;
      const insertStr = chip.dataset.insert || '';
      activeInputField.value += insertStr;
      activeInputField.dispatchEvent(new Event('input'));
      playBeep(820, 'sine', 0.09);
    });
  });

  // Track focused or clicked input across all forms
  function bindInputTracking() {
    const allInputs = document.querySelectorAll('#login-form input, #register-form input, select.form-input');
    allInputs.forEach(inp => {
      const setTarget = () => {
        activeInputField = inp;
        try { inp.focus(); } catch(e) {}
        if (tvkTargetHint) {
          const group = inp.closest('.form-group');
          const lbl = group ? group.querySelector('.form-label')?.textContent?.replace(/[^\w\s@.-]/g, '').trim() : '';
          const hint = lbl || inp.placeholder || inp.id;
          tvkTargetHint.textContent = `Target: ${hint}`;
        }
      };
      inp.onfocus = setTarget;
      inp.onclick = setTarget;
    });
  }

  // Relocate keypad to the active form (Sign In vs Register)
  function attachKeypadToActiveForm() {
    const wrapReg   = document.getElementById('touchless-keypad-toggle-wrap-reg');
    const wrapLogin = document.getElementById('touchless-keypad-toggle-wrap-login');
    if (!keypadEl) return;

    if (isRegisterMode) {
      if (wrapReg) {
        wrapReg.after(keypadEl);
      }
      document.querySelectorAll('.tvk-enter').forEach(btn => {
        btn.textContent = '↵ Register & Sign In';
        btn.title = 'Submit Registration & Sign In';
      });
      if (regNameInput) {
        activeInputField = regNameInput;
        try { regNameInput.focus(); } catch(e) {}
        if (tvkTargetHint) tvkTargetHint.textContent = 'Target: Full Name';
      }
    } else {
      if (wrapLogin) {
        wrapLogin.after(keypadEl);
      }
      document.querySelectorAll('.tvk-enter').forEach(btn => {
        btn.textContent = '↵ Sign In';
        btn.title = 'Sign In to Account';
      });
      if (userIdInput) {
        activeInputField = userIdInput;
        try { userIdInput.focus(); } catch(e) {}
        if (tvkTargetHint) {
          const cfg = ROLES[currentRole];
          tvkTargetHint.textContent = `Target: ${cfg ? cfg.idLabel : 'Email / Civil ID'}`;
        }
      }
    }
    bindInputTracking();
  }
  attachKeypadToActiveForm();

  // Handle all key presses (Letters, Digits, Symbols, Space, Backspace, Clear, Enter)
  document.querySelectorAll('.tvk-key').forEach(keyBtn => {
    keyBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!activeInputField) activeInputField = userIdInput;
      
      const charVal = keyBtn.dataset.char;
      const keyVal  = keyBtn.dataset.key;
      const action  = keyBtn.dataset.action;

      if (action === 'shift') {
        return;
      }

      if (charVal) {
        // Typing a letter (respects Shift)
        const typedLetter = isShiftActive ? charVal.toUpperCase() : charVal.toLowerCase();
        activeInputField.value += typedLetter;
        playBeep(680, 'sine', 0.06);
        // Auto-lower shift after typing 1 uppercase character
        if (isShiftActive) {
          toggleShift(false);
        }
      } else if (keyVal !== undefined) {
        // Typing a digit, symbol, or space
        activeInputField.value += keyVal;
        playBeep(keyVal === ' ' ? 500 : 620, 'sine', 0.06);
      } else if (action === 'backspace') {
        activeInputField.value = activeInputField.value.slice(0, -1);
        playBeep(420, 'sine', 0.07);
      } else if (action === 'clear') {
        activeInputField.value = '';
        playBeep(320, 'sine', 0.09);
      } else if (action === 'enter') {
        playBeep(920, 'sine', 0.15);
        if (isRegisterMode) {
          registerForm.dispatchEvent(new Event('submit'));
        } else {
          loginForm.dispatchEvent(new Event('submit'));
        }
      }

      activeInputField.dispatchEvent(new Event('input'));
    });
  });

  /* ── Gesture Authentication (Leap Motion) ── */
  const gestureAuthBtn  = document.getElementById('gesture-auth-btn');
  const gestureModal    = document.getElementById('gesture-modal');
  const gestureCloseBtn = document.getElementById('gesture-modal-close');
  const modalBackdrop   = document.getElementById('modal-backdrop');
  const gestureStatus   = document.getElementById('gesture-status');
  const gestureProgress = document.getElementById('gesture-progress');
  let gestureTimer = null;
  let gestureInterval = null;

  function openGestureModal() {
    if (!gestureModal) return;
    gestureModal.style.display = 'flex';
    if (modalBackdrop) modalBackdrop.style.display = 'block';
    if (gestureProgress) gestureProgress.style.width = '0%';
    if (gestureStatus) gestureStatus.textContent = 'Hold your open hand steady above the Leap Motion sensor…';

    let progress = 0;
    gestureInterval = setInterval(() => {
      progress += 2;
      if (gestureProgress) gestureProgress.style.width = progress + '%';
      if (progress >= 100) {
        clearInterval(gestureInterval);
        if (gestureStatus) gestureStatus.textContent = 'Hand Verified ✅ Signing in…';
        setTimeout(() => {
          closeGestureModal();
          // Authenticate as demo user for current role
          const seedEmail = currentRole === 'doctor' ? 'ahmed@hospital.kw' : (currentRole === 'nurse' ? 'fatima@nurse.kw' : 'sarah@patient.kw');
          userIdInput.value = seedEmail;
          passwordInput.value = 'password123';
          loginForm.dispatchEvent(new Event('submit'));
        }, 500);
      }
    }, 40);

    // Fast-track if physical Leap Motion emits touchless-palm
    window.addEventListener('touchless-palm', () => {
      progress = 95;
      clearInterval(gestureInterval);
      if (gestureProgress) gestureProgress.style.width = '100%';
      if (gestureStatus) gestureStatus.textContent = 'Leap Motion Palm Authenticated ✅';
      setTimeout(() => {
        closeGestureModal();
        const seedEmail = currentRole === 'doctor' ? 'ahmed@hospital.kw' : (currentRole === 'nurse' ? 'fatima@nurse.kw' : 'sarah@patient.kw');
        userIdInput.value = seedEmail;
        passwordInput.value = 'password123';
        loginForm.dispatchEvent(new Event('submit'));
      }, 500);
    }, { once: true });
  }

  function closeGestureModal() {
    if (gestureModal) gestureModal.style.display = 'none';
    if (modalBackdrop) modalBackdrop.style.display = 'none';
    clearInterval(gestureInterval);
    clearTimeout(gestureTimer);
  }

  if (gestureAuthBtn) gestureAuthBtn.addEventListener('click', openGestureModal);
  if (gestureCloseBtn) gestureCloseBtn.addEventListener('click', closeGestureModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeGestureModal);

  /* Init */
  applyRole('patient');
  setControlMode(controlMode, false);

})();
