app.controller('employeeCtrl', function($scope,$http,$timeout, employeeService, $location, addressService, $filter) {
    $scope.searchText      = '';
    $scope.sortCol         = 'emp_id';
    $scope.sortDir         = false;
    $scope.currentPage     = 1;
    $scope.pageSize        = 10;
    $scope.pageSizeOptions = [5, 10, 20, 50];
    $scope.setSortCol = function(col) {
        if ($scope.sortCol === col) {
            $scope.sortDir = !$scope.sortDir;
        } else {
            $scope.sortCol = col;
            $scope.sortDir = false;
        }
        $scope.currentPage = 1;
    };

    $scope.getSortIcon = function(col) {
        if ($scope.sortCol !== col) return '\u21C5';
        return $scope.sortDir ? '\u2193' : '\u2191';
    };

    $scope.getFilteredData = function() {
        if (!$scope.employees || $scope.employees.length === 0) return [];

        var search = $scope.searchText
            ? $scope.searchText.toString().toLowerCase().trim() : '';

        var filtered = $scope.employees;

        if (search !== '') {
            filtered = $scope.employees.filter(function(emp) {
                return (
                    (emp.emp_id    && emp.emp_id.toString().indexOf(search)                   !== -1) ||
                    (emp.emp_name  && emp.emp_name.toString().toLowerCase().indexOf(search)   !== -1) ||
                    (emp.phone     && emp.phone.toString().indexOf(search)                    !== -1) ||
                    (emp.gender    && emp.gender.toString().toLowerCase().indexOf(search)     !== -1) ||
                    (emp.email     && emp.email.toString().toLowerCase().indexOf(search)      !== -1) ||
                    (emp.aadhar_no && emp.aadhar_no.toString().indexOf(search)               !== -1) ||
                    (emp.position  && emp.position.toString().toLowerCase().indexOf(search)  !== -1) ||
                    (emp.branch_id && emp.branch_id.toString().indexOf(search)               !== -1)
                );
            });
        }

        return $filter('orderBy')(filtered, $scope.sortCol, $scope.sortDir);
    };

    $scope.getPagedData = function() {
        var filtered = $scope.getFilteredData();
        var start = ($scope.currentPage - 1) * $scope.pageSize;
        return filtered.slice(start, start + parseInt($scope.pageSize));
    };

    $scope.totalPages = function() {
        return Math.max(1, Math.ceil($scope.getFilteredData().length / $scope.pageSize));
    };

    $scope.setPage = function(p) {
        if (p < 1 || p > $scope.totalPages()) return;
        $scope.currentPage = p;
    };

    $scope.getPageNumbers = function() {
        var pages = [];
        for (var i = 1; i <= $scope.totalPages(); i++) pages.push(i);
        return pages;
    };

    $scope.getPaginationInfo = function() {
        var total = $scope.getFilteredData().length;
        if (total === 0) return '0 records';
        var start = ($scope.currentPage - 1) * $scope.pageSize + 1;
        var end   = Math.min(start + parseInt($scope.pageSize) - 1, total);
        return 'Showing ' + start + '\u2013' + end + ' of ' + total + ' records';
    };

   $scope.filteredCities = [];

// Search cities from DB as user types
$scope.filterCities = function() {
    var typed = $scope.address.city;
    if (typed && typed.length >= 1) {
        $http.post('php/employee.php?action=getCities', { search: typed })
            .then(function(res) {
                if (res.data.status === 'success') {
                    $scope.filteredCities = res.data.cities;
                }
            });
    } else {
        $scope.filteredCities = [];
    }
};

// When user clicks a city from dropdown
$scope.selectCity = function(city) {
    $scope.address.city = city;
    $scope.filteredCities = [];
};

// Delayed hide — so ng-click fires before blur closes the list
$scope.hideCitiesDelayed = function() {
    $timeout(function() {
        $scope.filteredCities = [];
    }, 200);
};
    // Scope variables
    $scope.employees       = [];
    $scope.employee        = {};
    $scope.address         = {};
    $scope.currentEmployee = {};
    $scope.modalTitle      = "Add Employee";
    $scope.submitBtnText   = "Add";
    $scope.editMode        = false;

    // Load Employees
    $scope.loadEmployees = function() {
        employeeService.getEmployees().then(function(res) {
            $scope.employees = res.data;
            angular.forEach($scope.employees, function(e) {
                e.branch_id = Number(e.branch_id);
                if (e.pincode) e.pincode = Number(e.pincode);
            });
        });
    };

    // Open Add Modal
    $scope.openForm = function() {
        $scope.employee      = {};
        $scope.address       = {};
        $scope.modalTitle    = "Add Employee";
        $scope.submitBtnText = "Add";
        $scope.editMode      = false;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('employeeModal')).show();
    };

    // Edit Modal
    $scope.editEmployee = function(emp) {
        $scope.employee = angular.copy(emp);
        $scope.address  = {
            address_id    : emp.address_id,
            address_type  : emp.address_type,
            address_line1 : emp.address_line1,
            address_line2 : emp.address_line2,
            city          : emp.city,
            pincode       : emp.pincode
        };
        $scope.modalTitle    = "Edit Employee";
        $scope.submitBtnText = "Update";
        $scope.editMode      = true;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('employeeModal')).show();
    };

    $scope.gotoback = function() {
        $location.path('/dashboard');
    };

    // View Modal
    $scope.viewEmployee = function(emp) {
        $scope.currentEmployee = angular.copy(emp);
        var modalEl = document.getElementById('viewEmployeeModal');
        if (modalEl) {
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    };

    // Save / Update
    $scope.submitEmployee = function() {
        $scope.employee.branch_id = Number($scope.employee.branch_id);

        if ($scope.editMode) {
            employeeService.updateEmployee($scope.employee)
                .then(function() {
                    return addressService.updateAddress($scope.address);
                })
                .then(function() {
                    $scope.loadEmployees();
                });
        } else {
            employeeService.addEmployee($scope.employee)
                .then(function(res) {
                    var empId = res.data.emp_id;
                    if (empId) {
                        $scope.address.emp_id = empId;
                        if ($scope.address.pincode) {
                            $scope.address.pincode = Number($scope.address.pincode);
                        }
                        return addressService.addAddress($scope.address);
                    } else {
                        throw new Error("Employee not added. Check backend.");
                    }
                })
                .then(function() {
                    $scope.loadEmployees();
                })
                .catch(function(err) {
                    console.error(err);
                    alert("Error adding employee. Check console.");
                });
        }

        var modal = bootstrap.Modal.getInstance(document.getElementById('employeeModal'));
        if (modal) modal.hide();
    };

    // Delete
    $scope.deleteEmployee = function(emp_id) {
        if (confirm("Are you sure?")) {
            employeeService.deleteEmployee(emp_id)
                .then(function(res) {
                    if (res.data.status === "success") {
                        $scope.loadEmployees();
                    } else {
                        alert(res.data.message);
                    }
                })
                .catch(function(err) {
                    console.error(err);
                    alert("Delete failed");
                });
        }
    };

    $scope.loadEmployees();
});