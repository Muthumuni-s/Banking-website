app.controller("customerCtrl", function($scope, $filter, $http, $timeout, $location, customerService, addresssService) {

    // ===================== PAGINATION / SORT / SEARCH =====================
    $scope.customers       = [];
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
                    (c.phone     && c.phone.toString().indexOf(search)                   !== -1) ||
                    (c.age       && c.age.toString().indexOf(search)                     !== -1) ||
                    (c.gender    && c.gender.toString().toLowerCase().indexOf(search)    !== -1) ||
                    (c.email     && c.email.toString().toLowerCase().indexOf(search)     !== -1) ||
                    (c.aadhar_no && c.aadhar_no.toString().indexOf(search)              !== -1) ||
                    (c.city      && c.city.toString().toLowerCase().indexOf(search)      !== -1) ||
                    (c.pincode   && c.pincode.toString().indexOf(search)                 !== -1)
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

    // ===================== SCOPE VARIABLES =====================
    $scope.customer        = {};
    $scope.address         = {};
    $scope.currentCustomer = {};
    $scope.editMode        = false;
    $scope.modalTitle      = "Add Customer";
    $scope.ageError        = '';
    $scope.filteredCities  = [];

    // ===================== CITY AUTOCOMPLETE =====================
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

    $scope.selectCity = function(city) {
        $scope.address.city = city;
        $scope.filteredCities = [];
    };

    $scope.hideCitiesDelayed = function() {
        $timeout(function() {
            $scope.filteredCities = [];
        }, 200);
    };

    // ===================== LOAD DATA =====================
    $scope.loadData = function() {
        customerService.getCustomers().then(function(res) {
            $scope.customers = res.data;
            angular.forEach($scope.customers, function(c) {
                if (c.dob) {
                    c.dob = new Date(c.dob);
                    c.age = $scope.calculateAge(c.dob);
                }
            });
        });
    };

    // ===================== AGE CALCULATION =====================
    $scope.calculateAge = function(dob) {
        if (!dob) return null;
        var today     = new Date();
        var birthDate = new Date(dob);
        var age       = today.getFullYear() - birthDate.getFullYear();
        var monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    };

    // Watch DOB — auto calculate age + show error if under 18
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

    // ===================== NAVIGATION =====================
    $scope.gotoback = function() {
        $location.path('/dashboard');
    };

    // ===================== ADD MODAL =====================
    $scope.openAddModal = function() {
        $scope.editMode   = false;
        $scope.customer   = {};
        $scope.address    = {};
        $scope.ageError   = '';
        $scope.modalTitle = "Add Customer";
        var modalEl = document.getElementById("customerModal");
        if (modalEl) {
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    };

    // ===================== EDIT MODAL =====================
    $scope.editCustomer = function(cust) {
        $scope.editMode  = true;
        $scope.ageError  = '';
        $scope.customer  = angular.copy(cust);
        $scope.address   = {
            address_id    : cust.address_id,
            address_type  : cust.address_type,
            address_line1 : cust.address_line1,
            address_line2 : cust.address_line2,
            city          : cust.city,
            pincode       : parseInt(cust.pincode)
        };
        if ($scope.customer.dob) {
            $scope.customer.age = $scope.calculateAge($scope.customer.dob);
        }
        $scope.modalTitle = "Edit Customer";
        var modalEl = document.getElementById("customerModal");
        if (modalEl) {
            bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
    };

    // ===================== VIEW MODAL =====================
    $scope.viewCustomer = function(cust) {
        $scope.currentCustomer = angular.copy(cust);
        $timeout(function() {
            var modalEl = document.getElementById("viewCustomerModal");
            if (modalEl) {
                bootstrap.Modal.getOrCreateInstance(modalEl).show();
            }
        });
    };

    // ===================== DELETE =====================
    $scope.deleteCustomer = function(cust_id) {
        if (confirm("Are you sure you want to delete this customer?")) {
            customerService.deleteCustomer(cust_id)
                .then(function(res) {
                    $scope.loadData();
                })
                .catch(function(err) {
                    console.error("Delete error:", err);
                    alert("Delete failed. Check console.");
                });
        }
    };

    // ===================== SUBMIT (ADD / UPDATE) =====================
    $scope.submitCustomer = function() {

        // Block submit if under 18
        if ($scope.ageError) {
            alert($scope.ageError);
            return;
        }

        if ($scope.editMode) {
            customerService.updateCustomer($scope.customer)
                .then(function() {
                    return addresssService.updateAddress($scope.address);
                })
                .then(function() {
                    $scope.loadData();
                })
                .catch(function(err) {
                    console.error("Update error:", err);
                    alert("Update failed. Check console.");
                });
        } else {
            customerService.addCustomer($scope.customer)
                .then(function(res) {
                    $scope.address.cust_id = res.data.cust_id;
                    return addresssService.addAddress($scope.address);
                })
                .then(function() {
                    $scope.loadData();
                })
                .catch(function(err) {
                    console.error("Add error:", err);
                    alert("Add failed. Check console.");
                });
        }

        var modalEl = document.getElementById("customerModal");
        if (modalEl) {
            var modal = bootstrap.Modal.getInstance(modalEl);
            if (modal) modal.hide();
        }
    };

    // ===================== INIT =====================
    $scope.loadData();

});