<?php
header('Content-Type: application/json');
include 'db.php';

$data = json_decode(file_get_contents("php://input"));
$action = $_GET['action'] ?? '';

switch($action){

case 'get':
    $res = $conn->query("SELECT * FROM branch");
    $arr=[];
    while($r=$res->fetch_assoc()){
        $arr[]=$r;
    }
    echo json_encode($arr);
break;

case 'add':
    $stmt = $conn->prepare(
    "INSERT INTO branch(branch_name,phone,location)
     VALUES(?,?,?)");

    $stmt->bind_param(
        "sss",
        $data->branch_name,
        $data->phone,
        $data->location
    );
    $stmt->execute();

    echo json_encode(["status"=>"added"]);
break;

case 'update':
    $stmt = $conn->prepare(
    "UPDATE branch SET branch_name=?,phone=?,location=?
     WHERE branch_id=?");

    $stmt->bind_param(
        "sssi",
        $data->branch_name,
        $data->phone,
        $data->location,
        $data->branch_id
    );
    $stmt->execute();

    echo json_encode(["status"=>"updated"]);
break;

case 'delete':
    $stmt = $conn->prepare(
    "DELETE FROM branch WHERE branch_id=?");

    $stmt->bind_param("i",$data->branch_id);
    $stmt->execute();

    echo json_encode(["status"=>"deleted"]);
break;

}
?>