app.controller("branchCtrl", function($scope, $timeout, branchService,$location,$filter) {
    $scope.branches = [];
    $scope.searchText      = '';
    $scope.sortCol         = 'branch_id';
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
        if (!$scope.branches || $scope.branches.length === 0) return [];

        var search = $scope.searchText
            ? $scope.searchText.toString().toLowerCase().trim() : '';

        var filtered = $scope.branches;

        if (search !== '') {
            filtered = $scope.branches.filter(function(b) {
                return (
                    (b.branch_id   && b.branch_id.toString().indexOf(search)                    !== -1) ||
                    (b.branch_name && b.branch_name.toString().toLowerCase().indexOf(search)    !== -1) ||
                    (b.phone       && b.phone.toString().indexOf(search)                        !== -1) ||
                    (b.location    && b.location.toString().toLowerCase().indexOf(search)       !== -1)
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

    $scope.branches = [];
    $scope.branch = {};
    $scope.branchTitle = "Add Branch";
    $scope.editMode = false;
    $scope.currentBranch = {}; // for view modal

    $scope.loadBranches = function() {
        branchService.getBranches().then(function(res) {
            $scope.branches = res.data;
        });
    };

    $scope.openAddBranch = function() {
        $scope.branch = {};
        $scope.branchTitle = "Add Branch";
        $scope.editMode = false;
        new bootstrap.Modal(document.getElementById("branchModal")).show();
    };

    $scope.editBranch = function(b) {
        $scope.branch = angular.copy(b);
        $scope.branchTitle = "Edit Branch";
        $scope.editMode = true;
        new bootstrap.Modal(document.getElementById("branchModal")).show();
    };

    $scope.viewBranch = function(b) {
        $scope.currentBranch = angular.copy(b);

        // Ensure DOM updates before showing modal
        $timeout(function(){
            var modalEl = document.getElementById("viewBranchModal");
            if(modalEl){
                var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
                modal.show();
            }
        });
    };
    $scope.gotoback = function() {
        $location.path('/dashboard'); 
    };
    $scope.submitBranch = function() {
        if($scope.editMode) {
            branchService.updateBranch($scope.branch).then(function(){ $scope.loadBranches(); });
        } else {
            branchService.addBranch($scope.branch).then(function(){ $scope.loadBranches(); });
        }
        bootstrap.Modal.getInstance(document.getElementById("branchModal")).hide();
    };

    $scope.deleteBranch = function(id) {
        if(confirm("Are you sure?")) {
            branchService.deleteBranch(id).then(function() { $scope.loadBranches(); });
        }
    };

    $scope.loadBranches();

});