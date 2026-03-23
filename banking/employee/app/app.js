var app = angular.module('empApp', ['ngRoute']);

app.config(function($routeProvider) {

    $routeProvider
        .when('/', {
            templateUrl: 'app/views/login.html',
            controller: 'loginCtrl'
        })
        .when('/signup/:emp_id?', {
            templateUrl: 'app/views/signup.html',
            controller: 'signupCtrl'
        })
        .when('/dashboard', {
            templateUrl: 'app/views/dashboard.html',
            controller: 'dashboardCtrl'
        })
        // --- NEW: child pages inside dashboard ---
        .when('/dashboard/transaction', {
            templateUrl: 'app/views/dashboard/transactionRequests.html',
            controller: 'transactionCtrl'
        })
        .when('/dashboard/account', {
            templateUrl: 'app/views/dashboard/customer_account.html',
            controller: 'customerAccountCtrl'
        })
        .when('/dashboard/customer', {
            templateUrl: 'app/views/dashboard/customertable.html',
            controller: 'customerCtrl'
        })
        .when('/dashboard/loan', {
            templateUrl: 'app/views/dashboard/loan.html',
            controller: 'loanCtrl'
        })
        .otherwise({
            redirectTo: '/'
        });

});