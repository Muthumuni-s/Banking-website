app.controller("loginCtrl", function($scope,$location){

$scope.admin = {};

$scope.loginAdmin = function(){

    if($scope.admin.username=="admin" &&
       $scope.admin.password=="123"){

        $location.path("/dashboard");

    }else{
        alert("Invalid Login");
    }

};

});