app.controller('dashboardCtrl', function($scope, $location) {
    $scope.goTo = function(page) {
        switch(page) {
            case 'details':
                $location.path('/dashboard/details');
                break;
            case 'transactions':
                $location.path('/dashboard/transactions');
                break;
            case 'loan':
                $location.path('/dashboard/loan');
                break;
        }
    };
});