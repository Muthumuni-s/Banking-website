<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost","root","","banking");
if($conn->connect_error) die(json_encode(["status"=>"error","message"=>"DB Connection Failed"]));

// Read raw JSON input
$input = json_decode(file_get_contents("php://input"), true);

$action = $input['action'] ?? $_GET['action'] ?? '';

if($action == 'read') {
    $result = $conn->query("SELECT * FROM account");
    $accounts = [];
    while($row = $result->fetch_assoc()) $accounts[] = $row;
    echo json_encode($accounts);
}

if($action == 'create') {
    $acc = $input['account'];
    $stmt = $conn->prepare("INSERT INTO account(account_number, account_type, opening_date, cust_id) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("sssi", $acc['account_number'], $acc['account_type'], $acc['opening_date'], $acc['cust_id']);
    $stmt->execute();
    echo json_encode(["status"=>"success", "message"=>"Account added successfully"]);
}

if($action == 'update') {
    $acc = $input['account'];
    $stmt = $conn->prepare("UPDATE account SET account_number=?, account_type=?, opening_date=?, cust_id=? WHERE account_id=?");
    $stmt->bind_param("sssii", $acc['account_number'], $acc['account_type'], $acc['opening_date'], $acc['cust_id'], $acc['account_id']);
    $stmt->execute();
    echo json_encode(["status"=>"success", "message"=>"Account updated successfully"]);
}

if($action == 'delete') {
    $id = intval($input['id']);
    $conn->query("DELETE FROM account WHERE account_id=$id");
    echo json_encode(["status"=>"success", "message"=>"Account deleted successfully"]);
}
?>