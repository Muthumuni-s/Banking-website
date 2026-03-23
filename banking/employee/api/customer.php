<?php
header('Content-Type: application/json');
$host = "localhost";
$user = "root";  
$pass = "";         
$db   = "banking";   
$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    die(json_encode(['status'=>'error','message'=>'Database connection failed']));
}
$action = isset($_GET['action']) ? $_GET['action'] : '';
switch($action) {
    case 'read':
        $sql = "SELECT * FROM customer";
        $result = $conn->query($sql);
        $customers = [];
        while($row = $result->fetch_assoc()) {
            $customers[] = $row;
        }
        echo json_encode($customers);
        break;
    case 'create':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $conn->prepare("INSERT INTO customer (cust_name, phone, dob, age, gender, email, aadhar_no) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param(
            "sssssss",
            $data['cust_name'],
            $data['phone'],
            $data['dob'],
            $data['age'],
            $data['gender'],
            $data['email'],
            $data['aadhar_no']
        );
        if($stmt->execute()) {
            echo json_encode(['status'=>'success','message'=>'Customer added successfully']);
        } else {
            echo json_encode(['status'=>'error','message'=>$stmt->error]);
        }
        break;

    // UPDATE customer
    case 'update':
        $data = json_decode(file_get_contents("php://input"), true);

        $stmt = $conn->prepare("UPDATE customer SET cust_name=?, phone=?, dob=?, age=?, gender=?, email=?, aadhar_no=? WHERE cust_id=?");
        $stmt->bind_param(
            "sssssssi",
            $data['cust_name'],
            $data['phone'],
            $data['dob'],
            $data['age'],
            $data['gender'],
            $data['email'],
            $data['aadhar_no'],
            $data['cust_id']
        );
        if($stmt->execute()) {
            echo json_encode(['status'=>'success','message'=>'Customer updated successfully']);
        } else {
            echo json_encode(['status'=>'error','message'=>$stmt->error]);
        }
        break;

    // DELETE customer
    case 'delete':
        $data = json_decode(file_get_contents("php://input"), true);
        $stmt = $conn->prepare("DELETE FROM customer WHERE cust_id=?");
        $stmt->bind_param("i", $data['cust_id']);
        if($stmt->execute()) {
            echo json_encode(['status'=>'success','message'=>'Customer deleted successfully']);
        } else {
            echo json_encode(['status'=>'error','message'=>$stmt->error]);
        }
        break;

    default:
        echo json_encode(['status'=>'error','message'=>'Invalid action']);
        break;
}

$conn->close();
?>