<?php
$conn = new mysqli("localhost","root","","banking");
$action = $_GET['action'];
if($action == "insert"){
    $data = json_decode(file_get_contents("php://input"));
    $stmt = $conn->prepare("INSERT INTO address_cust(cust_id,address_type,address_line1,address_line2,city,pincode) VALUES(?,?,?,?,?,?)");
    $stmt->bind_param("issssi",
        $data->cust_id,
        $data->address_type,
        $data->address_line1,
        $data->address_line2,
        $data->city,
        $data->pincode
    );
    $stmt->execute();
}

if($action == "update"){
    $data = json_decode(file_get_contents("php://input"));
    $stmt = $conn->prepare("UPDATE address_cust SET address_type=?, address_line1=?, address_line2=?, city=?, pincode=? WHERE address_id=?");
    $stmt->bind_param("ssssii",
        $data->address_type,
        $data->address_line1,
        $data->address_line2,
        $data->city,
        $data->pincode,
        $data->address_id
    );
    $stmt->execute();
}
?>