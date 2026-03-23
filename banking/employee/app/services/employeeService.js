app.service('employeeService', function($http){
    this.login = function(data){
        return $http.post('api/login.php', data);
    };
    this.signup = function(data){
        return $http.post('api/signup.php', data);
    };
});