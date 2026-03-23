app.controller('dashboardCtrl', function($scope, $location) {
    $scope.goTo = function(page) {
        switch(page) {
            case 'employee':
                $location.path('/employee');
                break;
            case 'customer':
                $location.path('/customer');
                break;
            case 'account':
                $location.path('/account');
                break;
            case 'branch':
                $location.path('/branch');
                break;
        }
    };
});