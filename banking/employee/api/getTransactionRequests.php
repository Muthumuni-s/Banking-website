<?php
header('Content-Type: application/json');
include('../db/connection.php');
$sql = "SELECT tr.*, c.cust_name 
        FROM transaction_request tr
        JOIN account a ON tr.account_id = a.account_id
        JOIN customer c ON a.cust_id = c.cust_id
        ORDER BY tr.transaction_date DESC";
$res = $conn->query($sql);

$requests = [];
while($row = $res->fetch_assoc()){
    $requests[] = $row;
}

echo json_encode(['status'=>'success','requests'=>$requests]);
?>