angular.module('custApp')
.controller('signupCtrl', function($scope, customerService){
    $scope.signupData = {};
    $scope.successMessage = '';
    $scope.errorMessage = '';
    $scope.signup = function(){
        console.log("Signup clicked:", $scope.signupData); // debug
        customerService.signup($scope.signupData).then(function(res){
            var response = res.data;
            if(response.status === 'success'){
                $scope.successMessage = response.message;
                $scope.errorMessage = '';
            } else {
                $scope.errorMessage = response.message;
                $scope.successMessage = '';
            }
        }, function(err){
            $scope.errorMessage = 'Server error. Try again later';
        });
    };
});