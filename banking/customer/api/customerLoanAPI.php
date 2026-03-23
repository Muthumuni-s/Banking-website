<?php
header('Content-Type: application/json');
include '../db/connection.php';
$data = json_decode(file_get_contents('php://input'), true);
$action = $data['action'] ?? '';
if(empty($action)){
    echo json_encode(['status'=>'error','message'=>'No action specified']);
    exit;
}
function insertLoanLog($conn, $loan_id, $account_id, $cust_id, $action_type, $action_amount = 0, $notes = null){
    $stmt = $conn->prepare("INSERT INTO loan_logs (loan_id, account_id, cust_id, action_type, action_amount, notes) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("iiidss", $loan_id, $account_id, $cust_id, $action_type, $action_amount, $notes);
    $stmt->execute();
    $stmt->close();
}
switch($action){
    case 'getLoans':
        $cust_id = $data['cust_id'] ?? '';
        if(empty($cust_id)){
            echo json_encode(['status'=>'error','message'=>'Customer ID missing']);
            exit;
        }
        $res = $conn->query("SELECT * FROM loan_request WHERE cust_id='$cust_id' ORDER BY application_date DESC");
        $loans = [];
        while($row = $res->fetch_assoc()){
            if(!isset($row['paid_amount'])) $row['paid_amount'] = 0;
            if(!isset($row['remaining_amount'])) $row['remaining_amount'] = 0;
            $loans[] = $row;
        }
        echo json_encode(['status'=>'success','loans'=>$loans]);
        break;

    // ================= Apply Loan =================
    case 'applyLoan':
        $cust_id = $data['cust_id'] ?? '';
        $loan_type = $data['loan_type'] ?? '';
        $loan_purpose = $data['loan_purpose'] ?? '';

        if(empty($cust_id) || empty($loan_type) || empty($loan_purpose)){
            echo json_encode(['status'=>'error','message'=>'Missing required fields']);
            exit;
        }

        // Find customer's account_id
        $accRes = $conn->query("SELECT account_id FROM account WHERE cust_id='$cust_id' LIMIT 1");
        if($accRes->num_rows == 0){
            echo json_encode(['status'=>'error','message'=>'No account found for this customer']);
            exit;
        }
        $account = $accRes->fetch_assoc();
        $account_id = $account['account_id'];

        $sql = "INSERT INTO loan_request (cust_id, account_id, loan_type, loan_purpose, status, application_date)
                VALUES ('$cust_id', '$account_id', '$loan_type', '$loan_purpose', 'pending', NOW())";

        if($conn->query($sql)){
            $loan_id = $conn->insert_id;
            // Insert into loan_logs
            insertLoanLog($conn, $loan_id, $account_id, $cust_id, 'applied', 0, 'Loan requested');
            echo json_encode(['status'=>'success','message'=>'Loan request submitted successfully']);
        } else {
            echo json_encode(['status'=>'error','message'=>'Failed to submit loan request']);
        }
        break;

    // ================= Make Payment =================
    case 'makePayment':
        $loan_id = $data['loan_id'] ?? '';
        $pay_amount = $data['pay_amount'] ?? 0;

        if(empty($loan_id) || $pay_amount <= 0){
            echo json_encode(['status'=>'error','message'=>'Invalid loan ID or payment amount']);
            exit;
        }

        // Fetch loan details
        $res = $conn->query("SELECT * FROM loan_request WHERE loan_id='$loan_id'");
        if($res->num_rows == 0){
            echo json_encode(['status'=>'error','message'=>'Loan not found']);
            exit;
        }
        $loan = $res->fetch_assoc();
        if($loan['status'] != 'approved'){
            echo json_encode(['status'=>'error','message'=>'Loan not approved yet']);
            exit;
        }

        $paid = $loan['paid_amount'] ?? 0;
        $remaining = $loan['remaining_amount'] ?? $loan['total_payable'];

        $paid += $pay_amount;
        $remaining -= $pay_amount;
        if($remaining <= 0){
            $remaining = 0;
            $status = 'completed';
        } else {
            $status = 'approved';
        }

        $sqlUpdate = "UPDATE loan_request SET paid_amount='$paid', remaining_amount='$remaining', status='$status' WHERE loan_id='$loan_id'";
        if($conn->query($sqlUpdate)){
            // Insert payment log
            insertLoanLog($conn, $loan_id, $loan['account_id'], $loan['cust_id'], 'payment', $pay_amount, 'Loan payment made');
            echo json_encode(['status'=>'success','message'=>'Payment successful']);
        } else {
            echo json_encode(['status'=>'error','message'=>'Failed to process payment']);
        }
        break;

    default:
        echo json_encode(['status'=>'error','message'=>'Invalid action']);
        break;
}
?>