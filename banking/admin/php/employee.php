<?php
header('Content-Type: application/json');
include 'db.php';

// Read JSON input safely
$data = json_decode(file_get_contents("php://input"));

// Get action
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch($action){

    // ================= GET ALL EMPLOYEES =================
    case 'get':

        $res = $conn->query(
        "SELECT 
            e.emp_id,
            e.emp_name,
            e.phone,
            e.gender,
            e.email,
            e.aadhar_no,
            e.position,
            e.branch_id,

            a.address_id,
            a.address_type,
            a.address_line1,
            a.address_line2,
            a.city,
            a.pincode

        FROM employee e
        LEFT JOIN address a ON e.emp_id = a.emp_id
        ORDER BY e.emp_id"
        );

        $employees = [];

        while($row = $res->fetch_assoc()){
            $employees[] = $row;
        }

        echo json_encode($employees);
    break;

    // ================= ADD EMPLOYEE =================
    case 'add':

        $stmt = $conn->prepare(
            "INSERT INTO employee (emp_name, phone, gender, email, aadhar_no, position, branch_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );

        $stmt->bind_param(
            "ssssssi", 
            $data->emp_name, 
            $data->phone, 
            $data->gender, 
            $data->email, 
            $data->aadhar_no, 
            $data->position, 
            $data->branch_id
        );

        $stmt->execute();

        echo json_encode([
            "status" => "success",
            "emp_id" => $stmt->insert_id
        ]);
    break;

    // ================= UPDATE EMPLOYEE =================
    case 'update':

        $stmt = $conn->prepare(
            "UPDATE employee 
             SET emp_name=?, phone=?, gender=?, email=?, aadhar_no=?, position=?, branch_id=? 
             WHERE emp_id=?"
        );

        $stmt->bind_param(
            "ssssssii", 
            $data->emp_name, 
            $data->phone, 
            $data->gender, 
            $data->email, 
            $data->aadhar_no, 
            $data->position, 
            $data->branch_id, 
            $data->emp_id
        );

        $stmt->execute();

        echo json_encode(["status"=>"success"]);
    break;

    // ================= DELETE EMPLOYEE =================
    case 'delete':

        try {
            // Delete address first
            $stmt1 = $conn->prepare("DELETE FROM address WHERE emp_id=?");
            $stmt1->bind_param("i", $data->emp_id);
            $stmt1->execute();

            // Then employee
            $stmt2 = $conn->prepare("DELETE FROM employee WHERE emp_id=?");
            $stmt2->bind_param("i", $data->emp_id);
            $stmt2->execute();

            echo json_encode(["status"=>"success"]);

        } catch (Exception $e) {
            echo json_encode([
                "status"=>"error",
                "message"=>$e->getMessage()
            ]);
        }

    break;

    // ================= CITY AUTOCOMPLETE =================
    case 'getCities':
    $search = isset($data->search) ? $data->search : '';

    $stmt = $conn->prepare(
        "SELECT city_name FROM cities WHERE city_name LIKE ? LIMIT 10"
    );
    $searchParam = $search . "%";   // starts-with search (faster than %search%)
    $stmt->bind_param("s", $searchParam);
    $stmt->execute();
    $result = $stmt->get_result();

    $cities = [];
    while($row = $result->fetch_assoc()){
        $cities[] = $row['city_name'];
    }

    echo json_encode(["status" => "success", "cities" => $cities]);
break;

    // ================= INVALID =================
    default:
        echo json_encode([
            "status"=>"error", 
            "message"=>"Invalid action"
        ]);
    break;
}
?>