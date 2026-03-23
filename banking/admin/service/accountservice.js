    app.service("accountService", function($http){

    this.getAll = function(){
        return $http.get("php/account.php?action=fetch");
    };

    this.insert = function(data){
        return $http.post("php/account.php?action=insert", data);
    };

    this.update = function(data){
        return $http.post("php/account.php?action=update", data);
    };

    this.delete = function(id){
        return $http.get("php/account.php?action=delete&id="+id);
    };

    });