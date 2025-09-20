// Currency formatting configuration
const CURRENCY_CONFIG = {
    locale: 'sw-TZ',
    code: 'TZS',
    minimumFractionDigits: 0
};

// Format numbers as currency
function formatCurrency(amount) {
    return new Intl.NumberFormat(CURRENCY_CONFIG.locale, {
        style: 'currency',
        currency: CURRENCY_CONFIG.code,
        minimumFractionDigits: CURRENCY_CONFIG.minimumFractionDigits
    }).format(amount);
}

// Calculate monthly payment
function calculateMonthlyPayment(principal, annualRate, years) {
    const monthlyRate = annualRate / 1200; // Convert annual rate to monthly decimal
    const numberOfPayments = years * 12;
    
    return (
        principal *
        (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) /
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1)
    );
}

// Generate amortization schedule
function generateAmortizationSchedule(principal, monthlyPayment, annualRate, years) {
    const schedule = [];
    const monthlyRate = annualRate / 1200;
    let balance = principal;
    const numberOfPayments = years * 12;

    for (let payment = 1; payment <= numberOfPayments; payment++) {
        const interest = balance * monthlyRate;
        const principalPaid = monthlyPayment - interest;
        balance -= principalPaid;

        schedule.push({
            payment,
            monthlyPayment,
            principalPaid,
            interest,
            balance: Math.max(0, balance) // Prevent negative balance due to rounding
        });
    }

    return schedule;
}

// Update results in the DOM
function updateResults(monthlyPayment, schedule) {
    const totalInterest = schedule.reduce((sum, payment) => sum + payment.interest, 0);
    const totalPayment = monthlyPayment * schedule.length;

    // Update summary card
    document.getElementById('monthlyPayment').textContent = formatCurrency(monthlyPayment);
    document.getElementById('totalInterest').textContent = formatCurrency(totalInterest);
    document.getElementById('totalPayment').textContent = formatCurrency(totalPayment);

    // Generate amortization table
    const tbody = document.getElementById('amortizationBody');
    tbody.innerHTML = schedule.map(payment => `
        <tr>
            <td>${payment.payment}</td>
            <td>${formatCurrency(payment.monthlyPayment)}</td>
            <td>${formatCurrency(payment.principalPaid)}</td>
            <td>${formatCurrency(payment.interest)}</td>
            <td>${formatCurrency(payment.balance)}</td>
        </tr>
    `).join('');

    // Show results section
    document.getElementById('results').style.display = 'block';
}

// Input validation
function validateInputs(principal, rate, years) {
    if (principal <= 0) {
        alert('Please enter a valid loan amount greater than 0');
        return false;
    }
    if (rate <= 0 || rate > 100) {
        alert('Please enter a valid interest rate between 0 and 100');
        return false;
    }
    if (years <= 0 || years > 30) {
        alert('Please enter a valid loan term between 1 and 30 years');
        return false;
    }
    return true;
}

// Event listener for form submission
document.getElementById('loanForm').addEventListener('submit', function(e) {
    e.preventDefault();

    // Get input values
    const principal = parseFloat(document.getElementById('principal').value);
    const annualRate = parseFloat(document.getElementById('interest').value);
    const years = parseFloat(document.getElementById('term').value);

    // Validate inputs
    if (!validateInputs(principal, annualRate, years)) return;

    try {
        // Calculate loan details
        const monthlyPayment = calculateMonthlyPayment(principal, annualRate, years);
        const schedule = generateAmortizationSchedule(principal, monthlyPayment, annualRate, years);
        
        // Update the UI
        updateResults(monthlyPayment, schedule);
    } catch (error) {
        console.error('Calculation error:', error);
        alert('An error occurred while calculating the loan details. Please try again.');
    }
});

// Add input event listeners for real-time validation
['principal', 'interest', 'term'].forEach(id => {
    document.getElementById(id).addEventListener('input', function() {
        this.value = this.value.replace(/[^\d.]/g, ''); // Allow only numbers and decimal point
    });
});