app.controller("accountCtrl",
function($scope, accountService, branchService,$location,$filter){
    $scope.accounts = [];
    $scope.searchText      = '';
    $scope.sortCol         = 'account_type';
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

        var search = $scope.searchText
            ? $scope.searchText.toString().toLowerCase().trim() : '';

        var filtered = $scope.accounts;

        if (search !== '') {
            filtered = $scope.accounts.filter(function(a) {
                return (
                    (a.account_type   && a.account_type.toString().toLowerCase().indexOf(search)   !== -1) ||
                    (a.account_number && a.account_number.toString().toLowerCase().indexOf(search) !== -1) ||
                    (a.opening_date   && a.opening_date.toString().toLowerCase().indexOf(search)   !== -1) ||
                    (a.branch_name    && a.branch_name.toString().toLowerCase().indexOf(search)    !== -1)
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
$scope.accounts = [];
$scope.branches = [];
$scope.account = {};
$scope.editMode = false;

$scope.loadData = function(){

    accountService.getAll().then(function(res){
        $scope.accounts = res.data;

        angular.forEach($scope.accounts,function(a){
            if(a.opening_date){
                a.opening_date = new Date(a.opening_date);
            }
        });
    });

    branchService.getBranches().then(function(res){
        $scope.branches = res.data;
    });

};

$scope.openAddModal = function(){
    $scope.account = {};
    $scope.editMode = false;

    new bootstrap.Modal(
        document.getElementById("accountModal")
    ).show();
};

$scope.editAccount = function(a){

    $scope.account = angular.copy(a);

    if($scope.account.opening_date){
        $scope.account.opening_date =
        new Date(a.opening_date);
    }

    $scope.editMode = true;

    new bootstrap.Modal(
        document.getElementById("accountModal")
    ).show();
};
$scope.currentAccount = {}; // store account for view modal

$scope.viewAccount = function(acc){
    $scope.currentAccount = angular.copy(acc); // copy selected account

    // Open Bootstrap modal
    var modalEl = document.getElementById("viewAccountModal");
    if(modalEl){
        var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
};
 $scope.gotoback = function() {
        $location.path('/dashboard'); 
    };
$scope.saveAccount = function(){

    if($scope.editMode){

        accountService.update($scope.account)
        .then(function(){
            $scope.loadData();
        });

    }else{

        accountService.insert($scope.account)
        .then(function(){
            $scope.loadData();
        });

    }

    bootstrap.Modal.getInstance(
        document.getElementById("accountModal")
    ).hide();

};

$scope.deleteAccount = function(id){
    accountService.delete(id)
    .then(function(){
        $scope.loadData();
    });
};

$scope.loadData();

});