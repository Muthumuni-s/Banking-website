<?php
header("Content-Type: application/json");

include("../db/connection.php");

// check email
if (!isset($_GET['email'])) {
    echo json_encode(["status" => "error", "message" => "Email missing"]);
    exit;
}

$email = $_GET['email'];

// get customer
$customerQuery = "SELECT * FROM customer WHERE email='$email'";
$result = mysqli_query($conn, $customerQuery);

if (mysqli_num_rows($result) == 0) {
    echo json_encode(["status" => "error", "message" => "Customer not found"]);
    exit;
}

$customer = mysqli_fetch_assoc($result);

// get account
$cust_id = $customer['cust_id'];

$accountQuery = "SELECT * FROM account WHERE cust_id='$cust_id'";
$accountResult = mysqli_query($conn, $accountQuery);

$account = mysqli_fetch_assoc($accountResult);

// response
echo json_encode([
    "status" => "success",
    "customer" => $customer,
    "account" => $account
]);
?>