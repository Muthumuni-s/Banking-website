var app = angular.module('custApp');
app.controller('detailsCtrl', function($scope, $http, $location) {

    var email = localStorage.getItem("email");

    console.log("Email from localStorage:", email); 
    if (!email || email === "null" || email === "") {
        alert("Please login first");
        $location.path('/login');
        return;
    }
    $http.get('api/getCustomer.php?email=' + email)
    .then(function(response) {

        console.log("API Response:", response.data);
        if (response.data.status === "success") {
            $scope.customer = response.data.customer;
            $scope.account = response.data.account;
        } else {
            alert(response.data.message);
        }

    });
    $scope.gotoback = function() {
        $location.path('/dashboard'); 
    };

});