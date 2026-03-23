app.controller('loanCtrl', function($scope, $http,$location,$interval) {

    $scope.newLoan = {};
    $scope.myLoans = [];

    // ================= Get Logged-in Customer ID =================
    var cust_id = localStorage.getItem('cust_id'); // get from localStorage
    if(!cust_id){
        alert("Customer not logged in!");
        window.location.href = '#!/login'; // redirect to login if not found
        return;
    }

    // ================= Load Customer Loans =================
    function loadLoans() {
        $http.post('api/customerLoanAPI.php', { action: 'getLoans', cust_id: cust_id })
        .then(function(res) {
            if(res.data.status === 'success'){
                $scope.myLoans = res.data.loans;
            } else {
                $scope.myLoans = [];
                console.warn(res.data.message);
            }
        }, function(err){
            console.error("Error loading loans:", err);
        });
    }

    // ================= Apply for Loan =================
    $scope.applyLoan = function() {
        if(!$scope.newLoan.loan_type || !$scope.newLoan.loan_purpose){
            alert('Please fill all required fields');
            return;
        }

        $http.post('api/customerLoanAPI.php', {
            action: 'applyLoan',
            cust_id: cust_id,
            loan_type: $scope.newLoan.loan_type,
            loan_purpose: $scope.newLoan.loan_purpose
        }).then(function(res){
            if(res.data.status === 'success'){
                alert(res.data.message);
                $scope.newLoan = {};
                loadLoans();
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error applying for loan:", err);
        });
    };
    
    // ================= Make Payment =================
    $scope.makePayment = function(loan) {
        if(!loan.pay_amount || loan.pay_amount <= 0){
            alert('Enter a valid payment amount');
            return;
        }
        if(!confirm(`Pay ₹${loan.pay_amount} for Loan ID ${loan.loan_id}?`)) return;
        $http.post('api/customerLoanAPI.php', {
            action: 'makePayment',
            loan_id: loan.loan_id,
            pay_amount: loan.pay_amount
        }).then(function(res){
            if(res.data.status === 'success'){
                alert(res.data.message);
                loan.pay_amount = null;
                loadLoans();
            } else {
                alert(res.data.message);
            }
        }, function(err){
            console.error("Error making payment:", err);
        });
    };
    $scope.gotoback = function() {
        $location.path('/dashboard'); 
    };
    loadLoans();
    var refreshPromise = $interval(function () {
        loadLoans();
    }, 5000);
    $scope.$on('$destroy', function () {
        if (refreshPromise) {
            $interval.cancel(refreshPromise);
        }
    });
});