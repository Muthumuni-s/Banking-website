<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost","root","","banking");

$result = $conn->query("SELECT cust_id, cust_name FROM customer"); // Adjust table/columns
$customers = [];

while($row = $result->fetch_assoc()){
    $row['cust_id'] = (int)$row['cust_id']; // cast to integer
    $customers[] = $row;
}

echo json_encode($customers);
?>