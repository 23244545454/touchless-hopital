<?php
// =====================================================================
// api/appointments.php — Appointments Management API (GET, POST, PATCH)
// Full Foreign Key Integrity: patient_id, doctor_id, department_id
// =====================================================================

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

// ---------------------------------------------------------------------
// 1. GET APPOINTMENTS (Filtered by patient_id or doctor_id or slot check)
// ---------------------------------------------------------------------
if ($method === 'GET') {
    // Check doctor slot availability on specific date
    if (isset($_GET['check_doctor_id']) && isset($_GET['date'])) {
        $cDocId = (int)$_GET['check_doctor_id'];
        $cDate  = trim($_GET['date']);
        $stmt = $pdo->prepare('
            SELECT appointment_time 
            FROM appointments 
            WHERE doctor_id = ? AND appointment_date = ? AND status IN ("scheduled", "confirmed")
        ');
        $stmt->execute([$cDocId, $cDate]);
        $bookedSlots = $stmt->fetchAll(PDO::FETCH_COLUMN, 0);

        sendResponse(200, [
            'success'     => true,
            'doctorId'    => $cDocId,
            'date'        => $cDate,
            'bookedSlots' => $bookedSlots ?: []
        ]);
    }

    $patientId = isset($_GET['patient_id']) ? (int)$_GET['patient_id'] : 0;
    $doctorId  = isset($_GET['doctor_id'])  ? (int)$_GET['doctor_id']  : 0;

    $sql = '
        SELECT a.id, a.patient_id, a.doctor_id, a.department_id,
               a.appointment_date, a.appointment_time, a.status, a.reason, a.notes, a.created_at,
               pu.full_name as patient_name, pu.email as patient_email, pu.phone as patient_phone,
               pt.civil_id as patient_civil_id, pt.blood_type as patient_blood_type,
               du.full_name as doctor_name, doc.specialization as doctor_specialization, doc.room_number,
               dep.name as department_name, dep.floor as department_floor, dep.icon as department_icon
        FROM appointments a
        JOIN patients pt ON a.patient_id = pt.id
        JOIN users pu ON pt.user_id = pu.id
        JOIN doctors doc ON a.doctor_id = doc.id
        JOIN users du ON doc.user_id = du.id
        JOIN departments dep ON a.department_id = dep.id
        WHERE 1=1
    ';
    $params = [];

    if ($patientId > 0) {
        $sql .= ' AND a.patient_id = ?';
        $params[] = $patientId;
    }
    if ($doctorId > 0) {
        $sql .= ' AND a.doctor_id = ?';
        $params[] = $doctorId;
    }

    $sql .= ' ORDER BY a.appointment_date DESC, a.appointment_time ASC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $appointments = $stmt->fetchAll();

    sendResponse(200, [
        'success'      => true,
        'backend'      => 'PHP ' . PHP_VERSION,
        'appointments' => $appointments
    ]);
}

// ---------------------------------------------------------------------
// 2. CREATE APPOINTMENT (POST)
// ---------------------------------------------------------------------
if ($method === 'POST') {
    $data = getJsonBody();
    $patientId       = (int)($data['patientId'] ?? 0);
    $doctorId        = (int)($data['doctorId'] ?? 0);
    $departmentId    = (int)($data['departmentId'] ?? 0);
    $appointmentDate = $data['appointmentDate'] ?? '';
    $appointmentTime = $data['appointmentTime'] ?? '';
    $reason          = trim($data['reason'] ?? '');
    $notes           = $data['notes'] ?? null;

    if ($patientId <= 0 || $doctorId <= 0 || empty($appointmentDate) || empty($appointmentTime) || empty($reason)) {
        sendResponse(400, ['error' => 'patientId, doctorId, appointmentDate, appointmentTime, and reason are required']);
    }

    // Auto-resolve departmentId if missing
    if ($departmentId <= 0) {
        $dStmt = $pdo->prepare('SELECT department_id FROM doctors WHERE id = ?');
        $dStmt->execute([$doctorId]);
        $doc = $dStmt->fetch();
        if (!$doc) {
            sendResponse(404, ['error' => 'Doctor not found']);
        }
        $departmentId = (int)$doc['department_id'];
    }

    // -----------------------------------------------------------------
    // DOUBLE-BOOKING COLLISION DETECTION & RECOMMENDATION ENGINE
    // -----------------------------------------------------------------
    $conflictStmt = $pdo->prepare('
        SELECT a.id, a.appointment_date, a.appointment_time, 
               u.full_name as doctor_name, dep.name as department_name, 
               doc.department_id, doc.specialization
        FROM appointments a
        JOIN doctors doc ON a.doctor_id = doc.id
        JOIN users u ON doc.user_id = u.id
        JOIN departments dep ON doc.department_id = dep.id
        WHERE a.doctor_id = ? AND a.appointment_date = ? AND a.appointment_time = ?
        AND a.status IN ("scheduled", "confirmed")
    ');
    $conflictStmt->execute([$doctorId, $appointmentDate, $appointmentTime]);
    $conflict = $conflictStmt->fetch();

    if ($conflict) {
        $deptIdForSearch = (int)$conflict['department_id'];

        // 1. Find alternative FREE doctors in the SAME department (meeting the patient\'s type of condition)
        $altDocStmt = $pdo->prepare('
            SELECT doc.id, doc.user_id, doc.department_id, doc.specialization, doc.room_number,
                   doc.available_days, doc.consultation_fee, doc.rating,
                   u.full_name, u.avatar,
                   dep.name as department_name, dep.floor as department_floor, dep.icon as department_icon
            FROM doctors doc
            JOIN users u ON doc.user_id = u.id
            JOIN departments dep ON doc.department_id = dep.id
            WHERE doc.department_id = ? AND doc.id != ?
            AND doc.id NOT IN (
                SELECT a2.doctor_id FROM appointments a2
                WHERE a2.appointment_date = ? AND a2.appointment_time = ?
                AND a2.status IN ("scheduled", "confirmed")
            )
            ORDER BY doc.rating DESC
        ');
        $altDocStmt->execute([$deptIdForSearch, $doctorId, $appointmentDate, $appointmentTime]);
        $recommendedDoctors = $altDocStmt->fetchAll();

        // Fallback: If no doctors in same department, recommend top free specialists hospital-wide
        if (empty($recommendedDoctors)) {
            $anyDocStmt = $pdo->prepare('
                SELECT doc.id, doc.user_id, doc.department_id, doc.specialization, doc.room_number,
                       doc.available_days, doc.consultation_fee, doc.rating,
                       u.full_name, u.avatar,
                       dep.name as department_name, dep.floor as department_floor, dep.icon as department_icon
                FROM doctors doc
                JOIN users u ON doc.user_id = u.id
                JOIN departments dep ON doc.department_id = dep.id
                WHERE doc.id != ?
                AND doc.id NOT IN (
                    SELECT a2.doctor_id FROM appointments a2
                    WHERE a2.appointment_date = ? AND a2.appointment_time = ?
                    AND a2.status IN ("scheduled", "confirmed")
                )
                ORDER BY doc.rating DESC LIMIT 3
            ');
            $anyDocStmt->execute([$doctorId, $appointmentDate, $appointmentTime]);
            $recommendedDoctors = $anyDocStmt->fetchAll();
        }

        // 2. Find alternative free time slots for this doctor on this day
        $allSlots = ['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM'];
        $bookedSlotsStmt = $pdo->prepare('
            SELECT appointment_time FROM appointments
            WHERE doctor_id = ? AND appointment_date = ? AND status IN ("scheduled", "confirmed")
        ');
        $bookedSlotsStmt->execute([$doctorId, $appointmentDate]);
        $bookedTimes = $bookedSlotsStmt->fetchAll(PDO::FETCH_COLUMN, 0);

        $freeSlots = array_values(array_diff($allSlots, $bookedTimes ?: []));

        sendResponse(409, [
            'success'            => false,
            'conflict'           => true,
            'message'            => "Dr. {$conflict['doctor_name']} is already scheduled for an appointment on {$appointmentDate} at {$appointmentTime}.",
            'doctorName'         => $conflict['doctor_name'],
            'departmentName'     => $conflict['department_name'],
            'specialization'     => $conflict['specialization'],
            'requestedDate'      => $appointmentDate,
            'requestedTime'      => $appointmentTime,
            'recommendedDoctors' => $recommendedDoctors,
            'alternativeSlots'   => $freeSlots
        ]);
    }

    $insStmt = $pdo->prepare('
        INSERT INTO appointments (patient_id, doctor_id, department_id, appointment_date, appointment_time, status, reason, notes)
        VALUES (?, ?, ?, ?, ?, "scheduled", ?, ?)
    ');
    $insStmt->execute([$patientId, $doctorId, $departmentId, $appointmentDate, $appointmentTime, $reason, $notes]);
    $apptId = $pdo->lastInsertId();

    $fetchStmt = $pdo->prepare('SELECT * FROM appointments WHERE id = ?');
    $fetchStmt->execute([$apptId]);
    $inserted = $fetchStmt->fetch();

    sendResponse(201, [
        'success'     => true,
        'message'     => 'Appointment booked successfully via PHP backend',
        'appointment' => $inserted
    ]);
}

// ---------------------------------------------------------------------
// 3. UPDATE APPOINTMENT STATUS (PATCH)
// ---------------------------------------------------------------------
if ($method === 'PATCH') {
    $data = getJsonBody();
    $apptId = isset($_GET['id']) ? (int)$_GET['id'] : (int)($data['id'] ?? 0);
    $status = $data['status'] ?? null;
    $notes  = $data['notes'] ?? null;

    if ($apptId <= 0) {
        sendResponse(400, ['error' => 'Appointment ID is required']);
    }

    if ($status) {
        $uStmt = $pdo->prepare('UPDATE appointments SET status = ? WHERE id = ?');
        $uStmt->execute([$status, $apptId]);
    }
    if ($notes !== null) {
        $uStmt = $pdo->prepare('UPDATE appointments SET notes = ? WHERE id = ?');
        $uStmt->execute([$notes, $apptId]);
    }

    $fetchStmt = $pdo->prepare('SELECT * FROM appointments WHERE id = ?');
    $fetchStmt->execute([$apptId]);

    sendResponse(200, [
        'success'     => true,
        'appointment' => $fetchStmt->fetch()
    ]);
}

sendResponse(405, ['error' => 'Method not allowed']);
