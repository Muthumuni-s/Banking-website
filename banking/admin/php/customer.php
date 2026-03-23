<?php
$conn = new mysqli("localhost","root","","banking");
$action = $_GET['action'];
$data = json_decode(file_get_contents("php://input"));
$action = $_GET['action'];
if($action == 'getCities'){
    $search = isset($data->search) ? $data->search : '';

    $stmt = $conn->prepare(
        "SELECT city_name FROM cities WHERE city_name LIKE ? LIMIT 10"
    );
    $searchParam = $search . "%";
    $stmt->bind_param("s", $searchParam);
    $stmt->execute();
    $result = $stmt->get_result();

    $cities = [];
    while($row = $result->fetch_assoc()){
        $cities[] = $row['city_name'];
    }

    echo json_encode(["status" => "success", "cities" => $cities]);
}
if($action == "fetch"){
    // LEFT JOIN customer with address_cust
    $sql = "
        SELECT c.*, a.address_id, a.address_type, a.address_line1, a.address_line2, a.city, a.pincode
        FROM customer c
        LEFT JOIN address_cust a ON c.cust_id = a.cust_id
    ";
    $res = $conn->query($sql);
    $data = [];
    while($row = $res->fetch_assoc()){
        $data[] = $row;
    }
    echo json_encode($data);
}
if($action == "insert"){
    $data = json_decode(file_get_contents("php://input"));
    $stmt = $conn->prepare(
        "INSERT INTO customer (cust_name, phone, dob, age, gender, email, aadhar_no)
         VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->bind_param(
        "sisissi",
        $data->cust_name,
        $data->phone,
        $data->dob,
        $data->age,
        $data->gender,
        $data->email,
        $data->aadhar_no
    );
    if($stmt->execute()){
        echo json_encode(['cust_id' => $stmt->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => $stmt->error]);
    }
}
if($action == "update"){
    $data = json_decode(file_get_contents("php://input"));
    $stmt = $conn->prepare(
        "UPDATE customer SET cust_name=?, phone=?, dob=?, age=?, gender=?, email=?, aadhar_no=? WHERE cust_id=?"
    );
    $stmt->bind_param(
        "sisissii",
        $data->cust_name,
        $data->phone,
        $data->dob,
        $data->age,
        $data->gender,
        $data->email,
        $data->aadhar_no,
        $data->cust_id
    );
    $stmt->execute();
    echo json_encode(['success' => true]);
}
if ($action == 'delete') {
    $id = intval($_GET['cust_id']);
    $accResult = $conn->query("SELECT account_id FROM account WHERE cust_id = $id");
    while ($accRow = $accResult->fetch_assoc()) {
        $acc_id = $accRow['account_id'];
        $conn->query("DELETE FROM loan_logs WHERE account_id = $acc_id");
    }
    $conn->query("DELETE FROM account WHERE cust_id = $id");
    $conn->query("DELETE FROM address_cust WHERE cust_id = $id");
    $conn->query("DELETE FROM customer WHERE cust_id = $id");

    echo json_encode(['success' => true]);
}
?>