app.controller('transactionCtrl', function($scope, $http,$location,$filter){
    $scope.transactions = [];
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
        if (!$scope.transactions || $scope.transactions.length === 0) return [];
        var search = $scope.searchText
            ? $scope.searchText.toString().toLowerCase().trim() : '';
        var filtered = $scope.transactions;
        if (search !== '') {
            filtered = $scope.transactions.filter(function(tr) {
                return (
                    (tr.type             && tr.type.toString().toLowerCase().indexOf(search)             !== -1) ||
                    (tr.amount           && tr.amount.toString().indexOf(search)                         !== -1) ||
                    (tr.transaction_date && tr.transaction_date.toString().toLowerCase().indexOf(search) !== -1) ||
                    (tr.status           && tr.status.toString().toLowerCase().indexOf(search)           !== -1)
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
    $scope.gotoback = function() {
        $location.path('/dashboard');
    };
    $scope.showForm = false;
    $scope.form = {};
    $scope.transactions = [];

    // Get logged-in email
    var email = localStorage.getItem('email');
    if(!email){
        alert('Please login first');
        window.location.href = '#!/login';
        return;
    }

    // Fetch customer account to get account_no
    $http.get('api/getCustomer.php?email='+email)
    .then(function(res){
        if(res.data.status==='success'){
            $scope.form.account_no = res.data.account.account_id; // default account
        } else {
            alert(res.data.message);
        }
    });

    // Fetch all transactions
    function loadTransactions(){
        $http.get('api/getTransactions.php?email='+email)
        .then(function(res){
            if(res.data.status==='success'){
                $scope.transactions = res.data.transactions;
            }
        });
    }

    loadTransactions();
$scope.gotoback = function() {
        $location.path('/dashboard'); 
    };
    // Open form
    $scope.openForm = function(type){
        $scope.showForm = true;
        $scope.form.type = type;
        $scope.form.amount = '';
        $scope.form.trans_date = new Date();
    };

    // Cancel form
    $scope.cancelForm = function(){
        $scope.showForm = false;
    };

    // Submit transaction request
    $scope.submitTransaction = function(){
        // Convert date to yyyy-mm-dd
        var d = $scope.form.trans_date;
        var dateStr = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
        
        var payload = {
            account_id: $scope.form.account_no,
            type: $scope.form.type,
            amount: $scope.form.amount,
            trans_date: dateStr,
            email: email
        };

        console.log("Sending Data: ", payload);

        $http.post('api/credit.php', payload)
        .then(function(res){
            if(res.data.status==='success'){
                alert('Transaction request sent! Pending employee approval.');
                $scope.showForm = false;
                loadTransactions(); 
            } else {
                alert(res.data.message);
            }
        });
    };
});