// API Configuration
const BASE_URL = '/api/currency.php';
const RATE_LIMIT_DELAY = 1000; // 1 second between requests
let lastRequestTime = 0;

// Currency formatting
const formatters = {
    TZS: new Intl.NumberFormat('sw-TZ', { 
        style: 'currency', 
        currency: 'TZS',
        minimumFractionDigits: 0
    }),
    USD: new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: 'USD' 
    }),
    EUR: new Intl.NumberFormat('de-DE', { 
        style: 'currency', 
        currency: 'EUR' 
    }),
    GBP: new Intl.NumberFormat('en-GB', { 
        style: 'currency', 
        currency: 'GBP' 
    })
};

// Rate limiting function
async function rateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    
    if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
        await new Promise(resolve => 
            setTimeout(resolve, RATE_LIMIT_DELAY - timeSinceLastRequest)
        );
    }
    lastRequestTime = Date.now();
}

// Error handler
function handleError(error, context) {
    console.error(`Error in ${context}:`, error);
    const errorMessage = error.response?.data?.error || error.message || 'An unexpected error occurred';
    
    // Show error in UI
    const errorDiv = document.getElementById('errorMessage') || createErrorElement();
    errorDiv.textContent = `${context}: ${errorMessage}`;
    errorDiv.style.display = 'block';
    
    // Hide error after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Create error element if it doesn't exist
function createErrorElement() {
    const errorDiv = document.createElement('div');
    errorDiv.id = 'errorMessage';
    errorDiv.className = 'error-message';
    document.querySelector('.converter-section').prepend(errorDiv);
    return errorDiv;
}

// Fetch exchange rates
async function fetchExchangeRates(baseCurrency) {
    try {
        await rateLimit();
        
        const params = new URLSearchParams({
            action: 'rates',
            base: baseCurrency
        });

        const response = await fetch(`${BASE_URL}?${params}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        
        if (data.result === 'success') {
            updateRatesDisplay(data.conversion_rates);
            document.getElementById('lastUpdate').textContent = new Date().toLocaleString();
            // Cache the rates
            sessionStorage.setItem('exchangeRates', JSON.stringify({
                timestamp: Date.now(),
                rates: data.conversion_rates
            }));
        } else {
            throw new Error(data.error || 'Failed to fetch rates');
        }
    } catch (error) {
        handleError(error, 'Fetching Rates');
        
        // Try to use cached rates if available
        const cachedRates = sessionStorage.getItem('exchangeRates');
        if (cachedRates) {
            const { rates, timestamp } = JSON.parse(cachedRates);
            updateRatesDisplay(rates);
            document.getElementById('lastUpdate').textContent = 
                `${new Date(timestamp).toLocaleString()} (Cached)`;
        }
    }
}

// Convert currency
async function convertCurrency(amount, fromCurrency, toCurrency) {
    try {
        await rateLimit();
        
        const params = new URLSearchParams({
            action: 'convert',
            amount,
            from: fromCurrency,
            to: toCurrency
        });

        const response = await fetch(`${BASE_URL}?${params}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        
        if (data.result === 'success') {
            displayResult(
                amount,
                data.conversion_result,
                fromCurrency,
                toCurrency,
                data.conversion_rate
            );
        } else {
            throw new Error(data.error || 'Conversion failed');
        }
    } catch (error) {
        handleError(error, 'Currency Conversion');
    }
}

// Display results
function displayResult(fromAmount, toAmount, fromCurrency, toCurrency, rate) {
    const resultDiv = document.getElementById('result');
    const fromFormatter = formatters[fromCurrency] || new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: fromCurrency 
    });
    const toFormatter = formatters[toCurrency] || new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: toCurrency 
    });

    document.getElementById('fromAmount').textContent = fromFormatter.format(fromAmount);
    document.getElementById('toAmount').textContent = toFormatter.format(toAmount);
    document.getElementById('currentRate').textContent = 
        `1 ${fromCurrency} = ${rate.toFixed(6)} ${toCurrency}`;
    
    resultDiv.style.display = 'block';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchExchangeRates('TZS');
    
    // Form submission
    document.getElementById('converterForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('amount').value);
        const fromCurrency = document.getElementById('fromCurrency').value;
        const toCurrency = document.getElementById('toCurrency').value;

        if (!amount || amount <= 0) {
            handleError(new Error('Please enter a valid amount'), 'Validation');
            return;
        }

        convertCurrency(amount, fromCurrency, toCurrency);
    });

    // Currency swap button
    document.getElementById('swapCurrencies').addEventListener('click', () => {
        const fromSelect = document.getElementById('fromCurrency');
        const toSelect = document.getElementById('toCurrency');
        [fromSelect.value, toSelect.value] = [toSelect.value, fromSelect.value];
    });
});

// Refresh rates periodically
setInterval(() => fetchExchangeRates('TZS'), 300000); // Every 5 minutes