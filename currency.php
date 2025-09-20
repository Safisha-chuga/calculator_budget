<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// API Configuration
$API_KEY = 'YOUR_API_KEY';
$BASE_URL = 'https://v6.exchangerate-api.com/v6';

// Get request type
$action = $_GET['action'] ?? '';
$baseCurrency = $_GET['base'] ?? 'TZS';
$amount = $_GET['amount'] ?? 0;
$fromCurrency = $_GET['from'] ?? 'TZS';
$toCurrency = $_GET['to'] ?? 'USD';

function fetchRates($baseCurrency, $apiKey) {
    $url = "https://v6.exchangerate-api.com/v6/{$apiKey}/latest/{$baseCurrency}";
    $response = file_get_contents($url);
    return $response;
}

function convertCurrency($amount, $fromCurrency, $toCurrency, $apiKey) {
    $url = "https://v6.exchangerate-api.com/v6/{$apiKey}/pair/{$fromCurrency}/{$toCurrency}/{$amount}";
    $response = file_get_contents($url);
    return $response;
}

// Handle different requests
switch($action) {
    case 'rates':
        echo fetchRates($baseCurrency, $API_KEY);
        break;
    
    case 'convert':
        echo convertCurrency($amount, $fromCurrency, $toCurrency, $API_KEY);
        break;
    
    default:
        echo json_encode([
            'error' => 'Invalid action specified'
        ]);
}
?>