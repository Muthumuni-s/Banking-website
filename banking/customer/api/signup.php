<?php
header('Content-Type: application/json');
include '../db/connection.php';

$data = json_decode(file_get_contents("php://input"), true);

// FIX HERE 👇
$c = $data['customer'] ?? [];

$email = strtolower(trim($c['email'] ?? ''));
$password = $c['password'] ?? '';

if(empty($email) || empty($password)){
    echo json_encode(['status'=>'error','message'=>'Email and password are required']);
    exit;
}

// Check if customer exists
$sql = "SELECT * FROM customer WHERE email='$email'";
$result = $conn->query($sql);

if($result->num_rows == 0){
    echo json_encode(['status'=>'error','message'=>'Email not found. Contact admin.']);
    exit;
}

$customer = $result->fetch_assoc();

// Check already signed up
if($customer['is_password_set'] == 1){
    echo json_encode(['status'=>'error','message'=>'Account already signed up. Please login.']);
    exit;
}

// Update password
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

$sql = "UPDATE customer SET password='$hashed_password', is_password_set=1 WHERE email='$email'";

if($conn->query($sql)){
    echo json_encode(['status'=>'success','message'=>'Account activated successfully. Please login.']);
} else {
    echo json_encode(['status'=>'error','message'=>'Something went wrong']);
}
?>