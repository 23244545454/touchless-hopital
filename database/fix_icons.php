<?php
require_once dirname(__DIR__) . '/api/db.php';

echo "Cleaning question mark icons and avatars in MySQL touchless_hms...\n";

// Ensure utf8mb4 on tables
$pdo->exec("ALTER TABLE departments CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
$pdo->exec("ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");

// Update departments
$depts = [
    1 => '❤️',
    2 => '🧠',
    3 => '👶',
    4 => '🦴',
    5 => '🩺'
];

$stmt = $pdo->prepare("UPDATE departments SET icon = ? WHERE id = ?");
foreach ($depts as $id => $icon) {
    $stmt->execute([$icon, $id]);
    echo "Department $id icon updated to $icon\n";
}

// Update users avatars
$usersAvatars = [
    1 => '👨‍⚕️',
    2 => '👩‍⚕️',
    3 => '👨‍⚕️',
    4 => '👩‍⚕️',
    5 => '👨‍⚕️',
    6 => '👤',
    7 => '👤',
    8 => '👤',
    9 => '💉',
    10 => '⚙️',
    11 => '👤',
    12 => '👤',
    13 => '👩‍⚕️',
    14 => '👩‍⚕️',
    15 => '👤',
    16 => '👨‍⚕️'
];

$uStmt = $pdo->prepare("UPDATE users SET avatar = ? WHERE id = ?");
foreach ($usersAvatars as $id => $av) {
    $uStmt->execute([$av, $id]);
    echo "User $id avatar updated\n";
}

// Also update any remaining doctors with doctor emoji
$pdo->exec("UPDATE users SET avatar = '👨‍⚕️' WHERE role = 'doctor' AND (avatar LIKE '%?%' OR avatar IS NULL OR avatar = '');");
$pdo->exec("UPDATE users SET avatar = '👤' WHERE role = 'patient' AND (avatar LIKE '%?%' OR avatar IS NULL OR avatar = '');");

// Also update SQLite database if exists
$sqliteFile = __DIR__ . '/touchless_hms.db';
if (file_exists($sqliteFile)) {
    try {
        $sqPdo = new PDO("sqlite:$sqliteFile");
        $sqStmt = $sqPdo->prepare("UPDATE departments SET icon = ? WHERE id = ?");
        foreach ($depts as $id => $icon) {
            $sqStmt->execute([$icon, $id]);
        }
        $sqUStmt = $sqPdo->prepare("UPDATE users SET avatar = ? WHERE id = ?");
        foreach ($usersAvatars as $id => $av) {
            $sqUStmt->execute([$av, $id]);
        }
        echo "SQLite database also updated successfully!\n";
    } catch (\Exception $e) {
        echo "SQLite update error: " . $e->getMessage() . "\n";
    }
}

echo "All done!\n";
