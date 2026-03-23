<?php

$conn = new mysqli("localhost","root","","banking");

$action = $_GET['action'];

if($action=="fetch"){

$res = $conn->query(
"SELECT a.*, b.branch_name
FROM account a
LEFT JOIN branch b
ON a.branch_id = b.branch_id"
);

$data = [];

while($row = $res->fetch_assoc()){
    $data[] = $row;
}

echo json_encode($data);
}

if($action=="insert"){

$data = json_decode(file_get_contents("php://input"));

$stmt = $conn->prepare(
"INSERT INTO account
(account_type,account_number,opening_date,branch_id)
VALUES(?,?,?,?)"
);

$stmt->bind_param("sssi",
$data->account_type,
$data->account_number,
$data->opening_date,
$data->branch_id
);

$stmt->execute();

}

if($action=="update"){

$data = json_decode(file_get_contents("php://input"));

$stmt = $conn->prepare(
"UPDATE account SET
account_type=?,
account_number=?,
opening_date=?,
branch_id=?
WHERE account_id=?"
);

$stmt->bind_param("sssii",
$data->account_type,
$data->account_number,
$data->opening_date,
$data->branch_id,
$data->account_id
);

$stmt->execute();

}

if($action=="delete"){

$id = $_GET['id'];

$conn->query(
"DELETE FROM account
WHERE account_id=$id"
);

}

?>