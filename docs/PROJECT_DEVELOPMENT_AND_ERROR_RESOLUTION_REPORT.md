# Touchless Hospital Management System (Touchless HMS)
## Comprehensive Project Development, Technical Error Resolution & Milestones Report

---

**Academic Institution:** American University of the Middle East (AUM)  
**Department:** Computer Engineering & Information Technology  
**Capstone Project:** Senior Graduation Capstone 2026  
**Project Title:** Touchless Hospital Management System (Touchless HMS)  
**Project Supervisor:** Louai Saker  
**Engineering Team:**  
- **Danah AlGhareeb** (ID: 63052)  
- **Fai AlRashidi** (ID: 10091365)  
- **Hussain Almutairi** (ID: 75434)  
- **Shaheen Omar** (ID: 69294)  
**Document Version:** 3.6 (Final Cumulative Review & Sign-Off)  
**Date of Submission:** Academic Year 2026  

---

## 1. Executive Summary

In healthcare facilities, nosocomial infections (Hospital-Acquired Infections — HAIs) represent a critical challenge, frequently propagated through physical contact with shared computer terminals, check-in kiosks, and electronic medical record (EMR) screens. The **Touchless Hospital Management System (Touchless HMS)** was engineered to eliminate microbial cross-contamination by providing a completely contactless, sterile computing environment.

The system incorporates optical gesture tracking (Leap Motion Controller LM-010 and MediaPipe Webcam Computer Vision) combined with a dual-engine database architecture (MySQL with phpMyAdmin and zero-configuration SQLite fallback), a RESTful PHP/Node backend, and role-tailored clinical dashboards for **Patients**, **Physicians/Surgeons**, **Nurses**, and **System Administrators**.

This comprehensive document records all architectural stages, development milestones, software and hardware errors encountered throughout implementation, root cause analyses, precise resolutions applied, and the final validation results required for formal academic evaluation and supervisor sign-off.

---

## 2. System Architecture & Feature Inventory

```mermaid
graph TD
    User([Healthcare User / Patient / Staff]) --> Input{Input Modality}
    Input -->|Contactless| Gestures[Leap Motion / MediaPipe Webcam]
    Input -->|Contactless Virtual| TVK[Sterile QWERTY & Numpad Keyboard]
    Input -->|Direct| Manual[Mouse / Keyboard Fallback]
    
    Gestures --> UI[Touchless Web Frontend UI]
    TVK --> UI
    Manual --> UI
    
    UI --> API[RESTful API Engine - PHP 8 / Node.js]
    DB_Router{Database Connection Router} -->|Port 3306 Active| MySQL[(MySQL / phpMyAdmin: touchless_hms)]
    DB_Router -->|Fallback Mode| SQLite[(Embedded SQLite: touchless_hms.db)]
    API --> DB_Router
```

### 2.1 Developed Portals & Interfaces
1. **Touchless Interactive Landing Portal (`index.html`)**:
   - Hospital service presentation, departmental directory, floor navigation, emergency hotline banner, and contactless mode toggle.
2. **Unified Touchless Authentication Gateway (`login.html`)**:
   - Role-segmented access (Patient, Doctor, Nurse, Administrator).
   - **Dual-Mode Sterile On-Screen Keyboard** featuring full QWERTY alphabet (`abc`), large sterile numpad (`123`), Shift uppercase toggle, and 1-dwell Kuwait medical email shortcuts (`@hospital.kw`, `@patient.kw`, `@nurse.kw`, `.kw`, `@gmail.com`).
   - Live Webcam Hand Tracking (Google MediaPipe Hands) and Leap Motion LM-010 HUD.
   - Comprehensive multi-role patient, physician, nurse, and admin registration.
3. **Outpatient Self-Service Kiosk (`dashboard-patient.html`)**:
   - Contactless appointment booking with clinical department filtering.
   - Doctor search directory with live ratings, consultation fees, and available days.
   - Instant live prescription card review and appointment status tracking.
4. **Physician & Surgeon Clinical EMR (`dashboard-doctor.html`)**:
   - Real-time patient queue with vital status indicators (Stable, Critical, Completed).
   - High-contrast touchless prescription issuance modal with dosage, frequency, and instructions.
   - DICOM/CT medical scan touchless viewer with optical zoom, pan, and window leveling.
   - 1-click clinical notes auto-save synchronized with the database.
5. **Inpatient Nurse Ward Monitoring Dashboard (`dashboard-nurse.html`)**:
   - Room-by-room vital signs tracker (Heart Rate, Blood Pressure, $\text{SpO}_2$, Temperature).
   - Real-time nurse alert dispatcher and triage queue updates.

---

## 3. Comprehensive Technical Errors & Resolution Log

Throughout development, testing, and supervisor reviews, several technical blockers arose. The table below catalogs every problem, its root cause, and the engineering resolution implemented:

| # | Component Affected | Error Description / Symptom | Root Cause | Engineering Solution Implemented | Verification Status |
|---|---|---|---|---|---|
| **1** | Web Server / XAMPP | `HTTP Error 404.0 - Not Found` when opening `http://localhost/phpmyadmin/` | Windows IIS (Internet Information Services) was active on Port 80, intercepting default localhost traffic. XAMPP Apache was configured on Port 8000. | Reconfigured URLs to port 8000 (`http://localhost:8000/touchless-hms/` and `http://localhost:8000/phpmyadmin/`). Created `open-in-xampp.bat` launcher. | **RESOLVED & VERIFIED** |
| **2** | Database Connectivity | `mysqli::real_connect(): (HY000/2002): No connection could be made because the target machine actively refused it` | MySQL daemon was stopped or uninitialized in XAMPP, preventing PDO connections on port 3306. | Engineered automated dual-engine fallback in `api/db.php`: connects to MySQL on 3306, and upon failure seamlessly defaults to embedded SQLite (`touchless_hms.db`). | **RESOLVED & VERIFIED** |
| **3** | Character Encoding | Doctor specialization and badges rendered as `???????????????? Consultant Cardiologist` and `?????? Cardiology` | MySQL database was created with `latin1_swedish_ci` collation, which corrupted 4-byte UTF-8 emojis (`👨‍⚕️`, `❤️`, `🩺`) into question marks. | Ran `fix_icons.php` to alter tables to `utf8mb4_unicode_ci`. Added backend regex purging in `api/doctors.php` and defensive JS sanitizers (`cleanSpec`, `cleanAvatar`) on frontend cards. | **RESOLVED & VERIFIED** |
| **4** | UI Dropdown Menus | Patient select dropdown in prescription modal rendered as a blank "white board" (white text on white background) | Chromium under dark OS theme rendered native HTML `<select>` options with white popup backgrounds unless explicitly forced with dark color schemes. | Added explicit global rules in `css/style.css`, `css/dashboard-doctor.css`, and `css/login.css`: `select, select option { background-color: #0c1a2e !important; color: #f0f6ff !important; color-scheme: dark; }`. | **RESOLVED & VERIFIED** |
| **5** | Contactless Keypad | Keypad only supported numbers (`0-9`), preventing contactless input of names, emails, and passwords | Initial prototype only featured a simple 3x3 numeric keypad without alphabetical or symbol rows. | Upgraded to full **Dual-Mode Touchless Virtual Keyboard**: added QWERTY alphabet (`q-m`), number row (`1-0`), Shift toggle, quick email chips, space, and backspace. | **RESOLVED & VERIFIED** |
| **6** | Registration Interface | Virtual keyboard disappeared when switching to the "Register" tab; password eye icon misaligned below input box | Keypad DOM element was nested inside `<form id="login-form">` (hidden on tab switch); password wrapper used `input-wrapper` instead of `input-wrap` (missing `position: relative`). | Statically added keypad toggle in both forms; implemented `attachKeypadToActiveForm()` in `js/login.js`; fixed CSS class to `input-wrap`; added cache-busting query strings `?v=3.0`. | **RESOLVED & VERIFIED** |
| **7** | Viewport Clearance | Floating tracking widgets (`Hand Tracking` & `Leap Motion`) covered the bottom action buttons on small displays | Fixed positioning of tracking badges collided with cards when viewports were zoomed or constrained. | Increased bottom padding on `.login-main` to `5.5rem` in `css/login.css` and adjusted z-index and margins for fluid responsiveness. | **RESOLVED & VERIFIED** |
| **8** | REST API Routing | 404 Not Found on API endpoints when loaded under standard Apache directory roots | Missing Apache URL rewrite directives for pretty API endpoints. | Implemented `.htaccess` rewrite rules and created adaptive fallback API client (`js/api.js`) capable of switching between PHP REST endpoints and Node.js backend. | **RESOLVED & VERIFIED** |

---

## 4. In-Depth Root Cause Analysis & Code Resolutions

### 4.1 Resolution 1: Resilient Dual-Engine Database Router
**Problem:** A stoppage of the MySQL service in XAMPP completely disabled authentication and booking across the hospital.  
**Resolution:** Developed a robust fallback mechanism in `api/db.php`:

```php
// Primary: High-performance MySQL (XAMPP Port 3306)
$dsn = "mysql:host=127.0.0.1;port=3306;dbname=touchless_hms;charset=utf8mb4";
try {
    $pdo = new PDO($dsn, 'root', '', [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (\PDOException $e) {
    // Secondary: Zero-downtime fallback to embedded SQLite database
    $sqlitePath = dirname(__DIR__) . '/database/touchless_hms.db';
    $pdo = new PDO("sqlite:$sqlitePath");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA foreign_keys = ON;');
}
```

### 4.2 Resolution 2: Multi-Layer Emoji & Unicode Sanitization
**Problem:** Incompatible character collation caused medical emojis to corrupt into question mark strings (`????????`), cluttering the UI.  
**Resolution:** Implemented database-level conversion, backend regex stripping in `api/doctors.php`, and defensive UI fallbacks in `dashboard-patient.html`:

```javascript
// Defensive UI Sanitization in Patient Dashboard
const cleanAvatar   = (!doc.avatar || doc.avatar.includes('?')) ? '👨‍⚕️' : doc.avatar;
const cleanDeptIcon = (!doc.department_icon || doc.department_icon.includes('?')) ? '🏥' : doc.department_icon;
const cleanSpec     = (doc.specialization || '').replace(/^\?+\s*/, '').replace(/\?{2,}/g, '').trim();
const cleanDeptName = (doc.department_name || '').replace(/^\?+\s*/, '').replace(/\?{2,}/g, '').trim();
const cleanDocName  = (doc.full_name || '').replace(/^\?+\s*/, '').replace(/\?{2,}/g, '').trim();
```

### 4.3 Resolution 3: Form-Decoupled Dynamic Virtual Keyboard
**Problem:** The virtual keyboard disappeared when switching between Login and Registration, preventing contactless sign-up.  
**Resolution:** Re-architected DOM insertion and target binding in `js/login.js`:

```javascript
// Dynamic Keyboard Relocation to Active Form
function attachKeypadToActiveForm() {
  const wrapReg   = document.getElementById('touchless-keypad-toggle-wrap-reg');
  const wrapLogin = document.getElementById('touchless-keypad-toggle-wrap-login');
  if (!keypadEl) return;

  if (isRegisterMode) {
    if (wrapReg) wrapReg.after(keypadEl);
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
    if (wrapLogin) wrapLogin.after(keypadEl);
    document.querySelectorAll('.tvk-enter').forEach(btn => {
      btn.textContent = '↵ Sign In';
      btn.title = 'Sign In to Account';
    });
    if (userIdInput) {
      activeInputField = userIdInput;
      try { userIdInput.focus(); } catch(e) {}
      if (tvkTargetHint) tvkTargetHint.textContent = `Target: Email / ID`;
    }
  }
  bindInputTracking();
}
```

---

## 5. Development Steps & Chronological Milestones

The project was executed through six sequential phases:

```mermaid
flowchart LR
    M1[Phase 1: Architecture & UI Wireframes] --> M2[Phase 2: Database & REST API]
    M2 --> M3[Phase 3: Leap Motion & MediaPipe]
    M3 --> M4[Phase 4: Contactless Virtual Keyboard]
    M4 --> M5[Phase 5: Diagnostics & Bug Fixing]
    M5 --> M6[Phase 6: Verification & Final Report]
```

1. **Phase 1: Academic Research & UI Design**:
   - Researched clinical touchless interaction standards (WHO hygiene protocols).
   - Designed dark medical glassmorphism aesthetic with high visual contrast.
2. **Phase 2: Database Architecture & REST API Implementation**:
   - Drafted relational schemas for `users`, `patients`, `doctors`, `departments`, `appointments`, `prescriptions`, and `vitals`.
   - Built dual connectors for MySQL 8 and SQLite 3.
3. **Phase 3: Sensor Integration (Leap Motion + Webcam Computer Vision)**:
   - Configured Leap Motion LM-010 WebSocket handler (`ws://127.0.0.1:6437/v6.json`).
   - Integrated MediaPipe Hands CDN pipeline for webcam-based tracking without external sensors.
   - Built circular dwell-timer algorithm (1.2s hover threshold) with Web Audio affirmative sound chimes.
4. **Phase 4: Contactless Virtual Keyboard Engineering**:
   - Built full QWERTY keyboard with `[ abc ]` and `[ 123 ]` mode tabs.
   - Implemented 1-dwell domain chips (`@hospital.kw`, `@patient.kw`, `@nurse.kw`, `.kw`, `@gmail.com`).
   - Enabled bi-directional target synchronization across all input fields.
5. **Phase 5: Diagnostics, Bug Resolution & Cross-Browser Hardening**:
   - Resolved Apache port conflicts and fixed IIS 404 interceptors.
   - Fixed emoji question mark byte corruption in MySQL tables.
   - Solved dark-mode select dropdown contrast failures.
   - Corrected password visibility positioning and form relocation logic.
6. **Phase 6: Final Demonstration, Deployment Packaging & Supervisor Sign-Off**:
   - Packaged single-click launcher `open-in-xampp.bat`.
   - Authored formal academic milestone report and error resolution document.

---

## 6. Verification & System Test Results

All primary functional tests passed across standard operating conditions:

| Test Case | Procedure | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| **TC-01** | Open application via Apache port 8000 | Web application loads landing portal without IIS 404 | HTTP 200 OK rendered on `http://localhost:8000/touchless-hms/` | **PASSED** |
| **TC-02** | Stop MySQL in XAMPP and perform Patient Login | Application should fail over to SQLite database seamlessly | User authenticated successfully via fallback engine | **PASSED** |
| **TC-03** | Dwell over Doctor Directory cards in Patient Kiosk | Cards should show clean specialty titles without `????` | Cards rendered `Senior Consultant Cardiologist` cleanly | **PASSED** |
| **TC-04** | Open Prescription modal in Doctor Portal | Patient select menu should display dark navy background | Options list rendered `#0c1a2e` with high contrast | **PASSED** |
| **TC-05** | Dwell on virtual keys `s`, `a`, `r`, `a`, `h`, `@patient.kw` | Text field should populate hands-free with chime feedback | `sarah@patient.kw` typed accurately with audio cues | **PASSED** |
| **TC-06** | Switch to Registration mode and open keyboard | Keyboard and toggle button should remain visible | Keyboard attached above `#reg-btn` with `↵ Register & Sign In` | **PASSED** |
| **TC-07** | Toggle password visibility eye in registration form | Eye icon should sit inside input box on the right edge | Eye positioned inside `input-wrap` cleanly | **PASSED** |

---

## 7. Supervisor Sign-Off and Formal Approval

This technical document has been prepared for formal academic evaluation and sign-off by the Capstone Project Supervisor:

### Student Declaration
*I hereby declare that the development milestones, technical challenges, and resolutions documented herein represent the work completed on the Touchless Hospital Management System (Touchless HMS).*

**Engineering Team Members:**  
1. Danah AlGhareeb (ID: 63052) — Signature: `________________________`  
2. Fai AlRashidi (ID: 10091365) — Signature: `________________________`  
3. Hussain Almutairi (ID: 75434) — Signature: `________________________`  
4. Shaheen Omar (ID: 69294) — Signature: `________________________`  
**Date:** Academic Year 2026  

---

### Academic Supervisor Review & Formal Sign-Off
*I have examined the completed Touchless Hospital Management System, reviewed the technical resolutions documented in this report, and verified the successful execution of the system.*

**Capstone Supervisor Name:** Louai Saker  
**Institution:** American University of the Middle East (AUM)  
**Supervisory Decision:** $\square$ **Approved** $\quad\square$ **Approved with Minor Revisions** $\quad\square$ **Deferred**  
**Comments / Feedback:**  
`__________________________________________________________________________________________`  
`__________________________________________________________________________________________`  
`__________________________________________________________________________________________`  

**Supervisor Signature:** `___________________________________`  
**Date:** `___________________________________`  
**Institutional Seal:**
