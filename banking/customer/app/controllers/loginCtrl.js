angular.module('custApp')
.controller('loginCtrl', function($scope, customerService) {

    $scope.loginData = {};
    $scope.errorMessage = '';
    $scope.login = function() {
        customerService.login($scope.loginData).then(function(res) {
            console.log("Login Response:", res.data); // 🔍 debug
            if(res.data.status === 'success') {
                localStorage.setItem("email", res.data.email);
                localStorage.setItem("cust_id", res.data.cust_id);
                localStorage.setItem("cust_name", res.data.cust_name);
                console.log("Stored Email:", localStorage.getItem("email"));
                window.location.href = '#!/dashboard';

            } else {
                $scope.errorMessage = res.data.message;
            }

        }, function(err) {
            $scope.errorMessage = 'Server error, try again later';
        });

    };

});

