let expenseCount = 0;

function addExpense() {
    expenseCount++;
    const div = document.createElement("div");
    div.innerHTML = `
        <input type="text" id="desc${expenseCount}" placeholder="Description" class="form-input">
        <input type="number" id="amount${expenseCount}" placeholder="Amount" class="form-input"><br>`;
    document.querySelector(".expenses-container").appendChild(div);
}

function calculateSavings() {
    const income = parseFloat(document.getElementById("income").value);
    if (isNaN(income) || income <= 0) {
        document.getElementById("result").innerText = "Please enter a valid income amount.";
        return;
    }

    let totalExpenses = 0;
    let breakdown = '';

    for (let i = 1; i <= expenseCount; i++) {
        const desc = document.getElementById(`desc${i}`).value || `Expense ${i}`;
        const amt = parseFloat(document.getElementById(`amount${i}`).value);
        if (!isNaN(amt)) {
            totalExpenses += amt;
            breakdown += `<div>${desc}: TZS ${amt.toLocaleString()}</div>`;
        }
    }

    const savings = income - totalExpenses;

    document.getElementById("result").innerHTML = `
        <div class="summary-item">Income: TZS ${income.toLocaleString()}</div>
        <div class="summary-item">Total Expenses: TZS ${totalExpenses.toLocaleString()}</div>
        <div class="summary-item highlight">Remaining: TZS ${savings.toLocaleString()}</div>
        <h3>Breakdown</h3>
        ${breakdown}
    `;
}

window.onload = addExpense;
