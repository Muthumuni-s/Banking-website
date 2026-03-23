<?php
header('Content-Type: application/json');
include '../db/connection.php';

$data = json_decode(file_get_contents("php://input"), true);
$email = $data['email'] ?? '';
$password = $data['password'] ?? '';

if(empty($email) || empty($password)){
    echo json_encode(['status'=>'error','message'=>'Email and password required']);
    exit;
}
$sql = "SELECT * FROM customer WHERE email='$email'";
$result = $conn->query($sql);

if($result->num_rows == 0){
    echo json_encode(['status'=>'error','message'=>'Email not found. Contact admin.']);
    exit;
}
$employee = $result->fetch_assoc();
$is_set = $employee['is_password_set'] ?? 0;
if($is_set == 0){
    echo json_encode(['status'=>'error','message'=>'Account not signed up yet. Please signup first.']);
    exit;
}
if(password_verify($password, $employee['password'])){
    echo json_encode([
        'status'=>'success',
        'cust_id'=>$employee['cust_id'],
        'cust_name'=>$employee['cust_name'],
        'email' => $employee['email'] 
    ]);
} else {
    echo json_encode(['status'=>'error','message'=>'Incorrect password']);
}

?>