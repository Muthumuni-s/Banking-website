<?php
header('Content-Type: application/json');
include '../db/connection.php';

$data = json_decode(file_get_contents('php://input'), true);
$action = $data['action'] ?? $_GET['action'] ?? ''; // can send via GET or POST

if(empty($action)){
    echo json_encode(['status'=>'error','message'=>'No action specified']);
    exit;
}

switch($action){

    // ================= Get Pending Loans =================
    case 'getPending':
        $sql = "SELECT * FROM loan_request WHERE status='pending' ORDER BY application_date DESC";
        $res = $conn->query($sql);
        $loans = [];
        while($row = $res->fetch_assoc()){
            $loans[] = $row;
        }
        echo json_encode(['status'=>'success','loans'=>$loans]);
        break;

    // ================= Get Approved Loans =================
    case 'getApproved':
        $sql = "SELECT * FROM loan_request WHERE status='approved' ORDER BY approval_date DESC";
        $res = $conn->query($sql);
        $loans = [];
        while($row = $res->fetch_assoc()){
            $loans[] = $row;
        }
        echo json_encode(['status'=>'success','loans'=>$loans]);
        break;

    // ================= Approve Loan =================
    case 'approve':
        $loan_id = $data['loan_id'] ?? '';
        $approved_amount = $data['approved_amount'] ?? '';
        $interest_rate = $data['interest_rate'] ?? '';

        if(empty($loan_id) || empty($approved_amount) || empty($interest_rate)){
            echo json_encode(['status'=>'error','message'=>'Missing loan_id, amount or interest']);
            exit;
        }

        // Check loan exists and is pending
        $res = $conn->query("SELECT * FROM loan_request WHERE loan_id='$loan_id'");
        if($res->num_rows == 0){
            echo json_encode(['status'=>'error','message'=>'Loan not found']);
            exit;
        }
        $loan = $res->fetch_assoc();
        if($loan['status'] != 'pending'){
            echo json_encode(['status'=>'error','message'=>'Loan already processed']);
            exit;
        }

        // Calculate total payable (simple interest)
        $tenure = $loan['requested_tenure'] ?? 12;
        $total_interest = ($approved_amount * $interest_rate * $tenure) / (12 * 100);
        $total_payable = $approved_amount + $total_interest;

        $sqlUpdate = "UPDATE loan_request SET
                        loan_amount='$approved_amount',
                        interest_rate='$interest_rate',
                        total_payable='$total_payable',
                        remaining_amount='$total_payable',
                        status='approved',
                        approval_date=NOW()
                      WHERE loan_id='$loan_id'";
        if($conn->query($sqlUpdate)){
            echo json_encode(['status'=>'success','message'=>'Loan approved successfully']);
        } else {
            echo json_encode(['status'=>'error','message'=>'Failed to approve loan']);
        }
        break;

    // ================= Reject Loan =================
    case 'reject':
        $loan_id = $data['loan_id'] ?? '';
        if(empty($loan_id)){
            echo json_encode(['status'=>'error','message'=>'Missing loan_id']);
            exit;
        }

        $res = $conn->query("SELECT * FROM loan_request WHERE loan_id='$loan_id'");
        if($res->num_rows == 0){
            echo json_encode(['status'=>'error','message'=>'Loan not found']);
            exit;
        }
        $loan = $res->fetch_assoc();
        if($loan['status'] != 'pending'){
            echo json_encode(['status'=>'error','message'=>'Loan already processed']);
            exit;
        }

        $sqlUpdate = "UPDATE loan_request SET status='rejected', approval_date=NOW() WHERE loan_id='$loan_id'";
        if($conn->query($sqlUpdate)){
            echo json_encode(['status'=>'success','message'=>'Loan rejected successfully']);
        } else {
            echo json_encode(['status'=>'error','message'=>'Failed to reject loan']);
        }
        break;
          case 'getLoanLogs':
        $res = $conn->query("
            SELECT ll.*, c.cust_name, l.loan_type, l.loan_purpose, a.account_number 
            FROM loan_logs ll
            JOIN customer c ON c.cust_id = ll.cust_id
            JOIN loan_request l ON l.loan_id = ll.loan_id
            JOIN account a ON a.account_id = ll.account_id
            ORDER BY ll.action_date DESC
        ");
        
        $logs = [];
        while($row = $res->fetch_assoc()){
            $logs[] = $row;
        }
        echo json_encode(['status'=>'success','logs'=>$logs]);
        break;
    default:
        echo json_encode(['status'=>'error','message'=>'Invalid action']);
        break;
}
?>