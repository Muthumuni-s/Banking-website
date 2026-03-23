app.service("addressService", function($http){

this.addAddress = function(data){
return $http.post("php/address.php?action=insert", data);
};
this.updateAddress = function(data){
return $http.post("php/address.php?action=update", data);
};
});