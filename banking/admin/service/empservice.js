app.service('employeeService', function($http){
    this.getEmployees = function(){
        return $http.get('php/employee.php?action=get');
    };
    this.addEmployee = function(emp){
        return $http.post('php/employee.php?action=add', emp);
    };
    this.updateEmployee = function(emp){
        return $http.post('php/employee.php?action=update', emp);
    };
    this.deleteEmployee = function(emp_id){
        return $http.post('php/employee.php?action=delete', {emp_id: emp_id});
    };
    
});