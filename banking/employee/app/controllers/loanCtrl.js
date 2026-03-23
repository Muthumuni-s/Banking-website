app.controller('loanCtrl', function($scope, $http,$location,$interval) {

    $scope.pendingLoans = [];
    $scope.approvedLoans = [];

    // ================= Load Pending Loans =================
    function loadPendingLoans() {
        $http.post('api/employeeapi.php', { action: 'getPending' })
        .then(function(res) {
            if(res.data.status === 'success'){
                $scope.pendingLoans = res.data.loans;
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error loading pending loans:", err);
        });
    }

    // ================= Load Approved Loans =================
    function loadApprovedLoans() {
        $http.post('api/employeeapi.php', { action: 'getApproved' })
        .then(function(res) {
            if(res.data.status === 'success'){
                $scope.approvedLoans = res.data.loans;
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error loading approved loans:", err);
        });
    }

    // ================= Approve Loan =================
    $scope.approveLoan = function(loan){
        if(!loan.approved_amount || !loan.interest_rate){
            alert('Please enter approved amount and interest rate');
            return;
        }

        if(!confirm(`Approve Loan ID ${loan.loan_id} with Amount: ${loan.approved_amount} and Interest: ${loan.interest_rate}%?`)) return;

        $http.post('api/employeeapi.php', {
            action: 'approve',
            loan_id: loan.loan_id,
            approved_amount: loan.approved_amount,
            interest_rate: loan.interest_rate
        })
        .then(function(res){
            if(res.data.status === 'success'){
                alert(res.data.message);
                loadPendingLoans();
                loadApprovedLoans();
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error approving loan:", err);
        });
    };
    $scope.gotoback=function(){
        $location.path('dashboard');
    };
    // ================= Reject Loan =================
    $scope.rejectLoan = function(loan){
        if(!confirm(`Reject Loan ID ${loan.loan_id}?`)) return;

        $http.post('api/employeeapi.php', {
            action: 'reject',
            loan_id: loan.loan_id
        })
        .then(function(res){
            if(res.data.status === 'success'){
                alert(res.data.message);
                loadPendingLoans();
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error rejecting loan:", err);
        });
    };
      $scope.loanLogs = [];

    // ================= Load Loan Logs =================
    function loadLoanLogs() {
        $http.post('api/employeeapi.php', { action: 'getLoanLogs' })
        .then(function(res) {
            if(res.data.status === 'success'){
                $scope.loanLogs = res.data.logs;
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error loading loan logs:", err);
        });
    }
    loadLoanLogs();
    loadPendingLoans();
    loadApprovedLoans();
        var refreshPromise = $interval(function () {
        loadPendingLoans();
        loadApprovedLoans();
    }, 10000);
    $scope.$on('$destroy', function () {
        if (refreshPromise) {
            $interval.cancel(refreshPromise);
        }
    });
});