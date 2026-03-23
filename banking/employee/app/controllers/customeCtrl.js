angular.module('empApp').controller('customerCtrl', function($scope, $http, $location, $filter) {
    $scope.customers = [];
    $scope.searchText      = '';
    $scope.sortCol         = 'cust_name';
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
    $scope.calculateAge = function(dob) {
        if (!dob) return null;
        var today     = new Date();
        var birthDate = new Date(dob);
        var age       = today.getFullYear() - birthDate.getFullYear();
        var monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    };
    $scope.$watch('customer.dob', function(newVal) {
        if (newVal) {
            var age = $scope.calculateAge(newVal);
            $scope.customer.age = age;
            if (age < 18) {
                $scope.ageError = 'Customer must be 18 or older.';
            } else {
                $scope.ageError = '';
            }
        } else {
            $scope.ageError = '';
        }
    });

    $scope.getSortIcon = function(col) {
        if ($scope.sortCol !== col) return '\u21C5';
        return $scope.sortDir ? '\u2193' : '\u2191';
    };

    $scope.getFilteredData = function() {
        if (!$scope.customers || $scope.customers.length === 0) return [];

        var search = $scope.searchText
            ? $scope.searchText.toString().toLowerCase().trim() : '';

        var filtered = $scope.customers;

        if (search !== '') {
            filtered = $scope.customers.filter(function(c) {
                return (
                    (c.cust_name && c.cust_name.toString().toLowerCase().indexOf(search) !== -1) ||
                    (c.phone     && c.phone.toString().toLowerCase().indexOf(search)     !== -1) ||
                    (c.email     && c.email.toString().toLowerCase().indexOf(search)     !== -1) ||
                    (c.gender    && c.gender.toString().toLowerCase().indexOf(search)    !== -1) ||
                    (c.aadhar_no && c.aadhar_no.toString().toLowerCase().indexOf(search) !== -1) ||
                    (c.age       && c.age.toString().indexOf(search)                     !== -1)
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

    // Load customers from API
    $scope.loadCustomers = function() {
        $http.get('api/customer.php?action=read').then(function(res) {
            $scope.customers = res.data;
        });
    };

    $scope.gotoback = function() {
        $location.path('/dashboard');
    };

    $scope.openAddModal = function() {
        $scope.modalTitle  = "Add Customer";
        $scope.modalButton = "Save";
        $scope.customerData = {};
        bootstrap.Modal.getOrCreateInstance(document.getElementById('customerModal')).show();
    };

    $scope.editCustomer = function(c) {
        $scope.modalTitle  = "Edit Customer";
        $scope.modalButton = "Update";
        $scope.customerData = angular.copy(c);
        bootstrap.Modal.getOrCreateInstance(document.getElementById('customerModal')).show();
    };

    $scope.saveCustomer = function() {
        var action = $scope.customerData.cust_id ? 'update' : 'create';
        $http.post('api/customer.php?action=' + action, $scope.customerData)
            .then(function(res) {
                alert(res.data.message);
                $scope.loadCustomers();
                bootstrap.Modal.getInstance(document.getElementById('customerModal')).hide();
            });
    };

    $scope.deleteCustomer = function(id) {
        if (confirm("Are you sure?")) {
            $http.post('api/customer.php?action=delete', { cust_id: id })
                .then(function(res) {
                    alert(res.data.message);
                    $scope.loadCustomers();
                });
        }
    };

    $scope.viewCustomer = function(c) {
        $scope.currentCustomer = c;
        bootstrap.Modal.getOrCreateInstance(document.getElementById('viewCustomerModal')).show();
    };

    $scope.loadCustomers();
});