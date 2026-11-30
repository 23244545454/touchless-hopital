// =====================================================================
// live-db-watcher.js — Real-Time Terminal SQLite Watcher for Touchless HMS
// Displays live updates of users and appointments during video demo
// =====================================================================

const db = require('./database/db.js');

let lastCount = 0;

function clearAndRender() {
  console.clear();
  console.log('========================================================================');
  console.log('   TOUCHLESS HMS — REAL-TIME SQLITE DATABASE TERMINAL WATCHER');
  console.log('   Senior Capstone Project — American University of the Middle East (AUM) (2026)');
  console.log('   Supervisor: Louai Saker');
  console.log('   Team: Danah AlGhareeb (63052), Fai AlRashidi (10091365), Hussain Almutairi (75434), Shaheen Omar (69294)');
  console.log('========================================================================\n');

  try {
    const userCount = db.get('SELECT COUNT(*) as c FROM users').c;
    const docCount = db.get('SELECT COUNT(*) as c FROM doctors').c;
    const patCount = db.get('SELECT COUNT(*) as c FROM patients').c;
    const apptCount = db.get('SELECT COUNT(*) as c FROM appointments').c;
    const rxCount = db.get('SELECT COUNT(*) as c FROM prescriptions').c;

    console.log(`📊 DATABASE METRICS:`);
    console.log(`   Users: ${userCount}  |  Doctors: ${docCount}  |  Patients: ${patCount}  |  Appointments: ${apptCount}  |  Rx: ${rxCount}\n`);

    console.log(`📅 RECENT APPOINTMENTS (Live Table: appointments):`);
    const appts = db.all(`
      SELECT a.id, pu.full_name AS patient, du.full_name AS doctor,
             a.appointment_date AS date, a.appointment_time AS time, a.status
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      ORDER BY a.id DESC
      LIMIT 8
    `);
    console.table(appts);

    console.log(`\n👥 AUTHENTICATION & RBAC (Live Table: users):`);
    const users = db.all(`
      SELECT id, full_name, email, role, phone FROM users ORDER BY id DESC LIMIT 5
    `);
    console.table(users);

    if (lastCount !== 0 && apptCount > lastCount) {
      console.log(`\n🔔 >>> [DATABASE EVENT] New Appointment Inserted in Real-Time! <<<`);
    }
    lastCount = apptCount;

    console.log(`\n🟢 Live Sync Active: Refreshing automatically every 2 seconds. Press Ctrl+C to stop.`);
  } catch (err) {
    console.error('Error reading database:', err.message);
  }
}

clearAndRender();
setInterval(clearAndRender, 2000);

