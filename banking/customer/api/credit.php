<?php
header("Content-Type: application/json");
include("../db/connection.php");
$data = json_decode(file_get_contents("php://input"), true);
$account_id = $data['account_id'] ?? '';
$amount = $data['amount'] ?? '';
$trans_date = $data['trans_date'] ?? '';
$type = $data['type'] ?? '';
$email = $data['email'] ?? '';
if(empty($account_id) || empty($amount) || empty($trans_date) || empty($type) || empty($email)){
    echo json_encode(["status"=>"error","message"=>"Missing fields"]);
    exit;
}
$accCheck = $conn->query("SELECT a.account_id 
                          FROM account a 
                          JOIN customer c ON a.cust_id=c.cust_id 
                          WHERE a.account_id='$account_id' AND c.email='$email'");

if($accCheck->num_rows==0){
    echo json_encode(["status"=>"error","message"=>"Invalid account"]);
    exit;
}
$stmt = $conn->prepare("INSERT INTO transaction_request (account_id, type, amount, transaction_date, status) VALUES (?, ?, ?, ?, 'pending')");
$stmt->bind_param("isss", $account_id, $type, $amount, $trans_date);

if($stmt->execute()){
    echo json_encode(["status"=>"success","message"=>"Transaction request submitted successfully"]);
}else{
    echo json_encode(["status"=>"error","message"=>$stmt->error]);
}
?>