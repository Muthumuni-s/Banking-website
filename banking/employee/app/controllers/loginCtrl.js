app.controller('loginCtrl', function($scope, $location, employeeService){
    $scope.loginData = {};

    $scope.login = function(){
        employeeService.login($scope.loginData).then(function(res){
            var response = res.data;
            if(response.status === 'success'){
                localStorage.setItem('emp_name', response.emp_name);
                $location.path('/dashboard');
            } else if(response.status === 'signup_required'){
                $location.path('/signup/' + response.emp_id);
            } else {
                alert(response.message);
            }
        });
    };
});