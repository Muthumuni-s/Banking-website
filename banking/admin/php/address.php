<?php
header('Content-Type: application/json');
include 'db.php';

// Read JSON input
$data = json_decode(file_get_contents("php://input"));
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch($action){

    case 'insert':
        // Make sure emp_id exists
        if(!isset($data->emp_id)){
            echo json_encode(["status"=>"error","message"=>"emp_id missing"]);
            exit;
        }

        $stmt = $conn->prepare("
            INSERT INTO address (emp_id, address_type, address_line1, address_line2, city, pincode)
            VALUES (?, ?, ?, ?, ?, ?)
        ");

        // Bind parameters: i=int, s=string
        $stmt->bind_param(
            "issssi",
            $data->emp_id,
            $data->address_type,
            $data->address_line1,
            $data->address_line2,
            $data->city,
            $data->pincode
        );

        if($stmt->execute()){
            echo json_encode(["status"=>"success","address_id"=>$stmt->insert_id]);
        } else {
            echo json_encode(["status"=>"error","message"=>$stmt->error]);
        }
        break;

    case 'update':
        $stmt = $conn->prepare("
            UPDATE address 
            SET address_type=?, address_line1=?, address_line2=?, city=?, pincode=?
            WHERE address_id=?
        ");
        $stmt->bind_param(
            "ssssii",
            $data->address_type,
            $data->address_line1,
            $data->address_line2,
            $data->city,
            $data->pincode,
            $data->address_id
        );

        if($stmt->execute()){
            echo json_encode(["status"=>"success"]);
        } else {
            echo json_encode(["status"=>"error","message"=>$stmt->error]);
        }
        break;

    default:
        echo json_encode(["status"=>"error","message"=>"Invalid action"]);
        break;
}