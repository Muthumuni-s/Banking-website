app.service("customerService", function($http){
    this.getCustomers = function(){
        return $http.get("php/customer.php?action=fetch");
    };
    this.addCustomer = function(customer){
        return $http.post("php/customer.php?action=insert", customer);
    };
    this.updateCustomer = function(customer){
        return $http.post("php/customer.php?action=update", customer);
    };
    this.deleteCustomer = function(cust_id) {
        return $http.get('php/customer.php?action=delete&cust_id=' + cust_id);
    };
});
app.service('addresssService', function($http){
    this.addAddress = (data) => $http.post('php/add_cust.php?action=insert', data);
    this.updateAddress = (data) => $http.post('php/add_cust.php?action=update', data);
});