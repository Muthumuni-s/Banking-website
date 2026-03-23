<?php
header('Content-Type: application/json');
include '../db/connection.php';
$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'] ?? '';
$password = $data['password'] ?? '';
if(empty($email) || empty($password)){
    echo json_encode(['status'=>'error','message'=>'Email and password are required']);
    exit;
}
$sql = "SELECT * FROM employee WHERE email='$email'";
$result = $conn->query($sql);

if($result->num_rows == 0){
    echo json_encode(['status'=>'error','message'=>'Email not found. Contact admin.']);
    exit;
}

$employee = $result->fetch_assoc();

if($employee['is_password_set'] == 1){
    echo json_encode(['status'=>'error','message'=>'Account already signed up. Please login.']);
    exit;
}

// Set password and mark as set
$hashed_password = password_hash($password, PASSWORD_DEFAULT);
$sql = "UPDATE employee SET password='$hashed_password', is_password_set=1 WHERE email='$email'";

if($conn->query($sql)){
    echo json_encode(['status'=>'success','message'=>'Account activated successfully. Please login.']);
} else {
    echo json_encode(['status'=>'error','message'=>'Something went wrong']);
}
?>