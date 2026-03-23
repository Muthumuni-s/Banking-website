app.controller('transactionCtrl', function($scope, $http, $location, $filter) {
    $scope.requests = [];

    // Search / Sort / Pagination
    $scope.searchText      = '';
    $scope.sortCol         = 'transaction_date';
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
        if (!$scope.requests || $scope.requests.length === 0) return [];

        var search = $scope.searchText
            ? $scope.searchText.toString().toLowerCase().trim() : '';

        var filtered = $scope.requests;

        if (search !== '') {
            filtered = $scope.requests.filter(function(r) {
                return (
                    (r.req_id           && r.req_id.toString().toLowerCase().indexOf(search)           !== -1) ||
                    (r.account_id       && r.account_id.toString().toLowerCase().indexOf(search)       !== -1) ||
                    (r.type             && r.type.toString().toLowerCase().indexOf(search)             !== -1) ||
                    (r.amount           && r.amount.toString().indexOf(search)                         !== -1) ||
                    (r.transaction_date && r.transaction_date.toString().toLowerCase().indexOf(search) !== -1) ||
                    (r.status           && r.status.toString().toLowerCase().indexOf(search)           !== -1)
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

    // Load requests — kept as private function exactly as your original
    function loadRequests() {
        $http.get('api/getTransactionRequests.php')
            .then(function(res) {
                if (res.data.status === 'success') {
                    $scope.requests = res.data.requests;
                } else {
                    alert(res.data.message);
                }
            }, function(err) {
                console.error("Error loading requests:", err);
            });
    }

    loadRequests();

    $scope.gotoback = function() {
        $location.path('/dashboard');
    };

    $scope.processRequest = function(req_id, action) {
        if (!confirm('Are you sure you want to ' + action + ' this request?')) return;
        $http.post('api/processTransaction.php', {
            transaction_id: req_id,
            action: action
        }, { headers: { 'Content-Type': 'application/json' } })
        .then(function(res) {
            if (res.data.status === 'success') {
                alert(res.data.message);
                loadRequests();
            } else {
                alert(res.data.message);
            }
        }, function(err) {
            console.error("Error processing request:", err);
        });
    };

});