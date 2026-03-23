<?php
header("Content-Type: application/json");
include("../db/connection.php");
$data = json_decode(file_get_contents("php://input"), true);
$account_id = $data['account_id'] ?? '';
$amount = $data['amount'] ?? '';
$date = $data['trans_date'] ?? '';
if(empty($account_id) || empty($amount)){
    echo json_encode(["status"=>"error","message"=>"Missing fields"]);
    exit;
}
$query = "SELECT balance FROM account WHERE account_id='$account_id'";
$result = mysqli_query($conn, $query);
if(mysqli_num_rows($result) == 0){
    echo json_encode(["status"=>"error","message"=>"Account not found"]);
    exit;
}
$row = mysqli_fetch_assoc($result);
$newBalance = $row['balance'] + $amount;
$update = "UPDATE account SET balance='$newBalance' WHERE account_id='$account_id'";
mysqli_query($conn, $update);
$insert = "INSERT INTO transaction_request (account_id, type, amount, transaction_date)
           VALUES ('$account_id', 'debit', '$amount', '$date')";
mysqli_query($conn, $insert);
echo json_encode(["status"=>"success"]);
?>