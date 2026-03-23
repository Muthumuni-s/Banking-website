angular.module('custApp') 
.service('customerService', function($http) {
    this.signup = function(customer) {
        return $http.post('api/signup.php', { action: 'signup', customer: customer });
    };
    this.login = function(loginData) {
        return $http.post('api/login.php', { action: 'login', email: loginData.email, password: loginData.password });
    };
    this.getCustomers = function() {
        return $http.get('api/login.php?action=read');
    };
});