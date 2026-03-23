app.controller('dashboardCtrl', function($scope, $location) {
    $scope.empName = "Employee"; 
    $scope.goTo = function(page) {
        switch(page) {
            case 'transaction':
                $location.path('/dashboard/transaction');
                break;
            case 'account':
                $location.path('/dashboard/account');
                break;
            case 'customer':
                $location.path('/dashboard/customer');
                break;
            case 'loan':
                $location.path('/dashboard/loan');
                break;
        }
    };
});