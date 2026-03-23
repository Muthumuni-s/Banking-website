app.controller('customerAccountCtrl', function($scope, $http, $location, $filter) {
    $scope.accounts    = [];
    $scope.account     = {};
    $scope.customers   = [];
    $scope.modalTitle  = "Add Account";
    $scope.modalAction = "Save";
    $scope.searchText      = '';
    $scope.sortCol         = 'account_id';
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
        if (!$scope.accounts || $scope.accounts.length === 0) return [];       
        var search = $scope.searchText ? $scope.searchText.toString().toLowerCase().trim() : '';
        var filtered = $scope.accounts;
        if (search !== '') {
            filtered = $scope.accounts.filter(function(acc) {
                return (
                    (acc.account_id     && acc.account_id.toString().toLowerCase().indexOf(search) !== -1) ||
                    (acc.account_number && acc.account_number.toString().toLowerCase().indexOf(search) !== -1) ||
                    (acc.account_type   && acc.account_type.toString().toLowerCase().indexOf(search) !== -1) ||
                    (acc.cust_id        && acc.cust_id.toString().toLowerCase().indexOf(search) !== -1)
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
        return 'Showing ' + start + '–' + end + ' of ' + total + ' records';
    };

    // Load Accounts
    $scope.loadAccounts = function() {
        $http.get('api/customer_account.php?action=read').then(function(response) {
            $scope.accounts = response.data.map(function(acc) {
                if (acc.opening_date) {
                    acc.opening_date = new Date(acc.opening_date);
                }
                return acc;
            });
        });
    };

    // Load Customers
    $http.get('api/cust.php').then(function(res) {
        $scope.customers = res.data;
    }, function(err) {
        console.error("Error loading customers:", err);
    });

    $scope.gotoback = function() {
        $location.path('/dashboard');
    };

    function getModal(id) {
        var el = document.getElementById(id);
        if (!el) return null;
        return bootstrap.Modal.getOrCreateInstance(el);
    }

    $scope.openAddModal = function() {
        $scope.account = {
            account_number: '',
            account_type: '',
            opening_date: new Date(),
            cust_id: ''
        };
        $scope.modalTitle  = "Add Account";
        $scope.modalAction = "Save";
        var modal = getModal('accountModal');
        if (modal) modal.show();
    };

    $scope.saveAccount = function() {
        var accountToSend = angular.copy($scope.account);

        if (accountToSend.opening_date instanceof Date) {
            var d = accountToSend.opening_date;
            accountToSend.opening_date = d.getFullYear() + '-' +
                ('0' + (d.getMonth() + 1)).slice(-2) + '-' +
                ('0' + d.getDate()).slice(-2);
        }
        accountToSend.cust_id = parseInt(accountToSend.cust_id);

        var actionType = $scope.modalAction === "Save" ? 'create' : 'update';

        $http.post('api/customer_account.php', { action: actionType, account: accountToSend })
            .then(function(response) {
                alert(response.data.message);
                $scope.loadAccounts();
                var modal = getModal('accountModal');
                if (modal) modal.hide();
            });
    };

    $scope.editAccount = function(acc) {
        $scope.account     = angular.copy(acc);
        $scope.modalTitle  = "Edit Account";
        $scope.modalAction = "Update";
        var modal = getModal('accountModal');
        if (modal) modal.show();
    };

    $scope.deleteAccount = function(id) {
        if (confirm("Are you sure you want to delete this account?")) {
            $http.post('api/customer_account.php', { action: 'delete', id: id })
                .then(function(response) {
                    alert(response.data.message);
                    $scope.loadAccounts();
                });
        }
    };

    $scope.viewAccount = function(acc) {
        alert("Account Number: " + acc.account_number +
              "\nType: "         + acc.account_type   +
              "\nCustomer ID: "  + acc.cust_id);
    };

    $scope.loadAccounts();
});