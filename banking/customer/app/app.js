// app.js
var app = angular.module('custApp', ['ngRoute']);

app.config(function($routeProvider) {
    $routeProvider
        .when('/login', {
            templateUrl: 'app/views/login.html',
            controller: 'loginCtrl'
        })
        .when('/signup', {
            templateUrl: 'app/views/signup.html',
            controller: 'signupCtrl'
        })
        .when('/dashboard', {
            templateUrl: 'app/views/dashboard.html',
            controller: 'dashboardCtrl'
        })
        .when('/dashboard/details', {
            templateUrl: 'app/views/dashboard/mydetails.html',
            controller:'detailsCtrl'
        })
        .when('/dashboard/transactions', {
            templateUrl: 'app/views/dashboard/transaction.html',
            controller:'transactionCtrl'
        })
        .when('/dashboard/loan', {
            templateUrl: 'app/views/dashboard/loan.html',
            controller:'loanCtrl'
        })
        .otherwise({
            redirectTo: '/login'
        });
});