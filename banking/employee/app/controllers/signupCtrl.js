app.controller('signupCtrl', function($scope, $location, employeeService){
    $scope.signupData = {};
    $scope.signup = function(){
        employeeService.signup($scope.signupData).then(function(res){
            var response = res.data;
            if(response.status === 'success'){
                alert(response.message);
                $location.path('/');
            } else {
                alert(response.message);
            }
        });
    };
});