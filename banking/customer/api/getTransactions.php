<?php
header('Content-Type: application/json');
include("../db/connection.php");

$email = $_GET['email'] ?? '';

if(!$email){
    echo json_encode(['status'=>'error','message'=>'Email missing']);
    exit;
}

// Get customer
$custRes = $conn->query("SELECT * FROM customer WHERE email='$email'");
if($custRes->num_rows==0){
    echo json_encode(['status'=>'error','message'=>'Customer not found']);
    exit;
}
$cust = $custRes->fetch_assoc();
$cust_id = $cust['cust_id'];

// Get transactions
$trRes = $conn->query("SELECT * FROM transaction_request WHERE account_id=(SELECT account_id FROM account WHERE cust_id='$cust_id') ORDER BY transaction_date DESC");
$transactions = [];
while($row = $trRes->fetch_assoc()){
    $transactions[] = $row;
}

echo json_encode(['status'=>'success','transactions'=>$transactions]);
?>