<?php
header('Content-Type: application/json');
include '../db/connection.php';
$data = json_decode(file_get_contents('php://input'), true);
$transaction_id = $data['transaction_id'] ?? '';
$action = $data['action'] ?? '';
if(empty($transaction_id) || empty($action)){
    echo json_encode(['status'=>'error','message'=>'Invalid request']);
    exit;
}
$sql = "SELECT * FROM transaction_request WHERE req_id='$transaction_id'";
$result = $conn->query($sql);
if($result->num_rows == 0){
    echo json_encode(['status'=>'error','message'=>'Transaction request not found']);
    exit;
}
$request = $result->fetch_assoc();
if($request['status'] != 'pending' && $request['status'] != NULL){
    echo json_encode(['status'=>'error','message'=>'Request already processed']);
    exit;
}
if($action == 'approve'){
    $acc_id = $request['account_id'];
    $amount = $request['amount'];
    $type = $request['type']; 
    $acc = $conn->query("SELECT balance FROM account WHERE account_id='$acc_id'")->fetch_assoc();
    $balance = $acc['balance'];
    if($type == 'credit'){
        $newBalance = $balance + $amount;
    } else {
        $newBalance = $balance - $amount;
    }
    $conn->query("UPDATE account SET balance='$newBalance' WHERE account_id='$acc_id'");
    $conn->query("UPDATE transaction_request SET status='approved' WHERE req_id='$transaction_id'");
    echo json_encode(['status'=>'success','message'=>'Transaction approved']);
} elseif($action == 'reject'){
    $conn->query("UPDATE transaction_request SET status='rejected' WHERE req_id='$transaction_id'");
    echo json_encode(['status'=>'success','message'=>'Transaction rejected']);
} else {
    echo json_encode(['status'=>'error','message'=>'Invalid action']);
}
?>