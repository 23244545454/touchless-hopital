// =====================================================================
// js/api.js — Touchless HMS Universal Adaptive API Client
// Automatically handles:
//  1. Apache & XAMPP on Port 8000 / 80 (with or without mod_rewrite)
//  2. GitHub Pages live hosting (https://*.github.io/*) with client-side mock DB
//  3. Direct local file execution (file:///*)
//  4. Node.js server (node server.js on Port 3000)
//  5. Automatic offline failover
// American University of the Middle East (AUM) — Graduation Project 2026
// Supervisor: Louai Saker
// Authors: Danah AlGhareeb (63052), Fai AlRashidi (10091365), Hussain Almutairi (75434), Shaheen Omar (69294)
// =====================================================================

(function (window) {
  'use strict';

  const isGitHubPages = window.location.hostname.endsWith('github.io');
  const isFileProto   = window.location.protocol === 'file:';

  // Compute base directory of current web page
  function getBasePath() {
    const path = window.location.pathname;
    const lastSlash = path.lastIndexOf('/');
    return lastSlash >= 0 ? path.substring(0, lastSlash + 1) : '/';
  }

  // Canonical mapping from REST path to direct PHP script
  const ROUTE_MAP = {
    '/api/auth/login': 'api/auth.php?action=login',
    '/api/auth/register': 'api/auth.php?action=register',
    '/api/departments': 'api/departments.php',
    '/api/doctors': 'api/doctors.php',
    '/api/appointments': 'api/appointments.php',
    '/api/prescriptions': 'api/prescriptions.php',
    '/api/vitals': 'api/vitals.php',
    '/api/patients': 'api/patients.php'
  };

  /* ─────────────────────────────────────────────────────────────
     CLIENT-SIDE IN-MEMORY / LOCALSTORAGE STORE (FOR GITHUB PAGES)
  ───────────────────────────────────────────────────────────── */
  const DEFAULT_DEPARTMENTS = [
    { id: 1, name: 'Cardiology', floor: 'Floor 3', icon: '❤️' },
    { id: 2, name: 'Neurology', floor: 'Floor 4', icon: '🧠' },
    { id: 3, name: 'Pediatrics', floor: 'Floor 2', icon: '👶' },
    { id: 4, name: 'Orthopedics', floor: 'Floor 1', icon: '🦴' },
    { id: 5, name: 'Internal Medicine', floor: 'Floor 2', icon: '🩺' }
  ];

  const DEFAULT_DOCTORS = [
    {
      id: 1, user_id: 1, department_id: 1, full_name: 'Dr. Ahmed Al-Rashidi',
      specialization: 'Senior Consultant Cardiologist', department_name: 'Cardiology',
      department_floor: 'Floor 3', department_icon: '❤️', room_number: 'Clinic 301',
      available_days: 'Sun,Mon,Tue,Wed,Thu', consultation_fee: '35.00', rating: '4.95',
      avatar: '👨‍⚕️', email: 'ahmed@hospital.kw'
    },
    {
      id: 2, user_id: 2, department_id: 2, full_name: 'Dr. Reem Al-Zahra',
      specialization: 'Consultant Neurologist', department_name: 'Neurology',
      department_floor: 'Floor 4', department_icon: '🧠', room_number: 'Clinic 405',
      available_days: 'Sun,Tue,Thu', consultation_fee: '40.00', rating: '4.88',
      avatar: '👩‍⚕️', email: 'reem@hospital.kw'
    },
    {
      id: 3, user_id: 3, department_id: 4, full_name: 'Dr. Khalid Al-Mutairi',
      specialization: 'Orthopedic & Spine Surgeon', department_name: 'Orthopedics',
      department_floor: 'Floor 1', department_icon: '🦴', room_number: 'Clinic 112',
      available_days: 'Mon,Wed,Thu', consultation_fee: '35.00', rating: '4.92',
      avatar: '👨‍⚕️', email: 'khalid@hospital.kw'
    },
    {
      id: 4, user_id: 4, department_id: 3, full_name: 'Dr. Maryam Al-Sabah',
      specialization: 'Consultant Pediatrician', department_name: 'Pediatrics',
      department_floor: 'Floor 2', department_icon: '👶', room_number: 'Clinic 208',
      available_days: 'Sun,Mon,Tue,Wed', consultation_fee: '25.00', rating: '4.97',
      avatar: '👩‍⚕️', email: 'maryam@hospital.kw'
    },
    {
      id: 5, user_id: 5, department_id: 5, full_name: 'Dr. Faisal Al-Enezi',
      specialization: 'Internal Medicine Specialist', department_name: 'Internal Medicine',
      department_floor: 'Floor 2', department_icon: '🩺', room_number: 'Clinic 214',
      available_days: 'Sun,Mon,Wed,Thu', consultation_fee: '30.00', rating: '4.85',
      avatar: '👨‍⚕️', email: 'faisal@hospital.kw'
    }
  ];

  const DEFAULT_USERS = [
    { id: 6, fullName: 'Sarah Al-Mansouri', email: 'sarah@patient.kw', role: 'patient', patientId: 1, civilId: '298010101822', bloodType: 'O+' },
    { id: 1, fullName: 'Dr. Ahmed Al-Rashidi', email: 'ahmed@hospital.kw', role: 'doctor', doctorId: 1, departmentId: 1, specialization: 'Senior Consultant Cardiologist', roomNumber: 'Clinic 301', consultationFee: 35.00 },
    { id: 7, fullName: 'Nurse Fatima Al-Ali', email: 'fatima@nurse.kw', role: 'nurse', ward: 'Cardiology Ward · Floor 3' },
    { id: 8, fullName: 'Admin Jasem', email: 'admin@hospital.kw', role: 'admin' }
  ];

  const DEFAULT_APPOINTMENTS = [
    {
      id: 101, patient_id: 1, patient_name: 'Sarah Al-Mansouri', doctor_id: 1,
      doctor_name: 'Dr. Ahmed Al-Rashidi', department_name: 'Cardiology',
      appointment_date: new Date().toISOString().split('T')[0], appointment_time: '10:30 AM',
      status: 'In-Consultation', priority: 'Critical', reason: 'Arrhythmia & chest tightness follow-up',
      room_number: 'Clinic 301', blood_type: 'O+'
    },
    {
      id: 102, patient_id: 2, patient_name: 'Bader Al-Otaibi', doctor_id: 1,
      doctor_name: 'Dr. Ahmed Al-Rashidi', department_name: 'Cardiology',
      appointment_date: new Date().toISOString().split('T')[0], appointment_time: '11:15 AM',
      status: 'Pending', priority: 'Stable', reason: 'Routine ECG checkup',
      room_number: 'Clinic 301', blood_type: 'A+'
    }
  ];

  const DEFAULT_PRESCRIPTIONS = [
    {
      id: 201, patient_id: 1, doctor_name: 'Dr. Ahmed Al-Rashidi',
      medication_name: 'Amlodipine 5mg', dosage: '5mg', frequency: 'Once Daily (Morning)',
      duration: '30 days', instructions: 'Take with full glass of water after breakfast',
      created_at: '2026-11-20'
    },
    {
      id: 202, patient_id: 1, doctor_name: 'Dr. Ahmed Al-Rashidi',
      medication_name: 'Atorvastatin 20mg', dosage: '20mg', frequency: 'Once Daily (Bedtime)',
      duration: '60 days', instructions: 'Monitor lipid profile after 6 weeks',
      created_at: '2026-11-21'
    }
  ];

  function getStore(key, defaultVal) {
    try {
      const data = localStorage.getItem('hms_gh_' + key);
      return data ? JSON.parse(data) : defaultVal;
    } catch (e) {
      return defaultVal;
    }
  }

  function setStore(key, val) {
    try {
      localStorage.setItem('hms_gh_' + key, JSON.stringify(val));
    } catch (e) {}
  }

  function createMockResponse(data, status = 200) {
    const jsonStr = JSON.stringify(data);
    if (typeof Response === 'function') {
      return new Response(jsonStr, {
        status: status,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return {
      ok: status >= 200 && status < 300,
      status: status,
      json: async () => data,
      text: async () => jsonStr
    };
  }

  /* ── Client Mock Router for GitHub Pages ── */
  async function handleMockRoute(urlStr, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const url = new URL(urlStr, 'http://localhost');
    const path = url.pathname;
    const searchParams = url.searchParams;

    let body = {};
    if (options.body) {
      try {
        body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
      } catch (e) {}
    }

    // 1. Auth: Login
    if (path.includes('auth') && (searchParams.get('action') === 'login' || path.endsWith('/login'))) {
      const email = (body.email || '').toLowerCase().trim();
      const users = getStore('users', DEFAULT_USERS);
      const user = users.find(u => u.email.toLowerCase() === email) || users[0];
      return createMockResponse({
        success: true,
        message: 'Authenticated via GitHub Pages Client Engine',
        user: user
      });
    }

    // 2. Auth: Register
    if (path.includes('auth') && (searchParams.get('action') === 'register' || path.endsWith('/register'))) {
      const users = getStore('users', DEFAULT_USERS);
      const newId = users.length + 10;
      const newUser = {
        id: newId,
        fullName: body.fullName || 'Registered User',
        email: body.email,
        role: body.role || 'patient',
        patientId: newId,
        civilId: body.civilId || '298000000000',
        bloodType: body.bloodType || 'O+'
      };
      users.push(newUser);
      setStore('users', users);
      return createMockResponse({
        success: true,
        message: 'Account registered successfully (Client Database)',
        user: newUser
      });
    }

    // 3. Doctors List
    if (path.includes('doctors')) {
      const deptId = searchParams.get('department_id');
      const search = (searchParams.get('search') || '').toLowerCase().trim();
      let doctors = DEFAULT_DOCTORS;
      if (deptId && deptId !== '0') {
        doctors = doctors.filter(d => String(d.department_id) === String(deptId));
      }
      if (search) {
        doctors = doctors.filter(d =>
          d.full_name.toLowerCase().includes(search) ||
          d.specialization.toLowerCase().includes(search) ||
          d.department_name.toLowerCase().includes(search)
        );
      }
      return createMockResponse({
        success: true,
        doctors: doctors,
        total: doctors.length
      });
    }

    // 4. Departments
    if (path.includes('departments')) {
      return createMockResponse({
        success: true,
        departments: DEFAULT_DEPARTMENTS
      });
    }

    // 5. Appointments
    if (path.includes('appointments')) {
      const appts = getStore('appointments', DEFAULT_APPOINTMENTS);

      if (method === 'POST') {
        const newAppt = {
          id: appts.length + 101,
          patient_id: body.patientId || 1,
          doctor_id: body.doctorId || 1,
          doctor_name: body.doctorName || 'Dr. Ahmed Al-Rashidi',
          department_name: body.departmentName || 'Cardiology',
          appointment_date: body.appointmentDate || new Date().toISOString().split('T')[0],
          appointment_time: body.appointmentTime || '10:00 AM',
          status: 'Confirmed',
          reason: body.reason || 'Medical checkup',
          room_number: 'Clinic 301'
        };
        appts.push(newAppt);
        setStore('appointments', appts);
        return createMockResponse({ success: true, message: 'Appointment booked successfully', appointment: newAppt });
      }

      if (method === 'PATCH' || method === 'PUT') {
        return createMockResponse({ success: true, message: 'Appointment status updated' });
      }

      const patientId = searchParams.get('patient_id');
      const doctorId  = searchParams.get('doctor_id');
      let filtered = appts;
      if (patientId) filtered = filtered.filter(a => String(a.patient_id) === String(patientId));
      if (doctorId)  filtered = filtered.filter(a => String(a.doctor_id) === String(doctorId));

      return createMockResponse({ success: true, appointments: filtered });
    }

    // 6. Prescriptions
    if (path.includes('prescriptions')) {
      const rxs = getStore('prescriptions', DEFAULT_PRESCRIPTIONS);
      if (method === 'POST') {
        const newRx = {
          id: rxs.length + 201,
          patient_id: body.patientId || 1,
          doctor_name: 'Dr. Ahmed Al-Rashidi',
          medication_name: body.medicationName || 'Prescribed Med',
          dosage: body.dosage || '10mg',
          frequency: body.frequency || 'Once daily',
          duration: body.duration || '30 days',
          instructions: body.instructions || 'As advised',
          created_at: new Date().toISOString().split('T')[0]
        };
        rxs.unshift(newRx);
        setStore('prescriptions', rxs);
        return createMockResponse({ success: true, message: 'Prescription issued', prescription: newRx });
      }
      return createMockResponse({ success: true, prescriptions: rxs });
    }

    // 7. Vitals
    if (path.includes('vitals')) {
      return createMockResponse({
        success: true,
        vitals: [
          { id: 1, heart_rate: 74, blood_pressure: '120/80', spo2: 98, temperature: 36.8, recorded_at: new Date().toISOString() }
        ]
      });
    }

    return createMockResponse({ success: true, message: 'OK' });
  }

  /**
   * Resolves direct URL for local XAMPP / Apache.
   */
  function resolveDirectUrl(endpoint) {
    const base = getBasePath();
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : '/' + endpoint;
    const [pathPart, queryPart] = cleanEndpoint.split('?');

    if (ROUTE_MAP[pathPart]) {
      const target = ROUTE_MAP[pathPart];
      const separator = target.includes('?') ? '&' : '?';
      return base + target + (queryPart ? separator + queryPart : '');
    }

    const apptMatch = pathPart.match(/^\/api\/appointments\/(\d+)$/);
    if (apptMatch) {
      return base + `api/appointments.php?id=${apptMatch[1]}` + (queryPart ? '&' + queryPart : '');
    }

    const docMatch = pathPart.match(/^\/api\/doctors\/(\d+)$/);
    if (docMatch) {
      return base + `api/doctors.php?id=${docMatch[1]}` + (queryPart ? '&' + queryPart : '');
    }

    return base + endpoint.replace(/^\//, '');
  }

  /**
   * Resilient fetch:
   * 1. If on GitHub Pages or file:// protocol -> use instant client mock database.
   * 2. If on local web server -> try real PHP/MySQL API first; on 404/failure fallback gracefully.
   */
  async function apiFetch(endpoint, options = {}) {
    if (isGitHubPages || isFileProto) {
      return handleMockRoute(endpoint, options);
    }

    const directUrl = resolveDirectUrl(endpoint);
    try {
      const res = await fetch(directUrl, options);
      if (res.status !== 404 && res.status !== 405) {
        return res;
      }
    } catch (e) {
      console.warn(`[HMS_API] Direct server fetch failed for ${directUrl}:`, e);
    }

    // Offline / GitHub Pages fallback
    return handleMockRoute(endpoint, options);
  }

  // Export to window
  window.HMS_API = {
    getBasePath: getBasePath,
    resolveDirectUrl: resolveDirectUrl,
    fetch: apiFetch,
    isGitHubPages: isGitHubPages
  };

})(window);
