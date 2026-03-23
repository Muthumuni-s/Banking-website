app.service("branchService", function($http){

    this.getBranches = function(){
        return $http.get("php/branch.php?action=get");
    };

    this.addBranch = function(data){
        return $http.post("php/branch.php?action=add", data);
    };

    this.updateBranch = function(data){
        return $http.post("php/branch.php?action=update", data);
    };

    this.deleteBranch = function(id){
        return $http.post("php/branch.php?action=delete", {branch_id:id});
    };

});