// ============= STATE MANAGEMENT =============
let currentStep = 1;
let budgetData = {
    mode: '',
    income: 0,
    basicNeeds: {
        housing: { total: 0, breakdown: {}, customItems: [] },
        food: { total: 0, breakdown: {}, customItems: [] },
        transport: { total: 0, breakdown: {}, customItems: [] },
        healthcare: { total: 0, breakdown: {}, customItems: [] },
        misc: { total: 0, breakdown: {}, customItems: [] }
    },
    summary: {
        totalAllocated: 0,
        totalRemaining: 0
    }
};

// ============= CONFIGURATION =============
const BUDGET_CONFIG = {
    currency: {
        locale: 'sw-TZ',
        code: 'TZS',
        minimumFractionDigits: 0
    },
    formats: {
        christian: {
            title: "Christian Format Budget Breakdown",
            categories: [
                { name: "Fungu la Kumi (Tithe)", percentage: 0.10, description: "Biblical tithe", type: "tithe" },
                { name: "Sadaka (Offering)", percentage: 0.05, description: "Worship offering", type: "offering" },
                { name: "Uwekezaji (Savings)", percentage: 0.30, description: "Investment & savings", type: "savings" },
                { name: "Matumizi (Basic Needs)", percentage: 0.40, description: "Essential expenses", type: "needs" },
                { name: "Dharura (Emergency)", percentage: 0.10, description: "Emergency fund", type: "emergency" },
                { name: "Msaada (Others)", percentage: 0.05, description: "Discretionary spending", type: "others" }
            ]
        },
        civilian: {
            title: "Civilian Format Budget Breakdown",
            categories: [
                { name: "Matumizi (Basic Needs)", percentage: 0.50, description: "Essential expenses", type: "needs" },
                { name: "Uwekezaji (Savings)", percentage: 0.30, description: "Investment & savings", type: "savings" },
                { name: "Akiba (Personal Goals)", percentage: 0.20, description: "Personal development", type: "goals" }
            ]
        }
    },
    basicNeeds: {
        housing: {
            name: "Makazi (Housing)",
            percentage: 0.40,
            subcategories: ["Kodi (Rent)", "Umeme (Electricity)", "Maji (Water)", "Internet"],
            customSubcategories: []
        },
        food: {
            name: "Chakula (Food)",
            percentage: 0.25,
            subcategories: ["Grocery", "Market", "Eating Out"],
            customSubcategories: []
        },
        transport: {
            name: "Usafiri (Transport)",
            percentage: 0.15,
            subcategories: ["Public Transport", "Fuel", "Maintenance"],
            customSubcategories: []
        },
        healthcare: {
            name: "Afya (Healthcare)",
            percentage: 0.10,
            subcategories: ["Insurance", "Medicine", "Doctor Visits"],
            customSubcategories: []
        },
        misc: {
            name: "Mengineyo (Miscellaneous)",
            percentage: 0.10,
            subcategories: ["Personal Care", "Household Items", "Other Essentials"],
            customSubcategories: []
        }
    }
};

// ============= UTILITY FUNCTIONS =============
/**
 * Formats an amount as currency.
 * @param {number} amount - The amount to format.
 * @returns {string} The formatted currency string.
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat(BUDGET_CONFIG.currency.locale, {
        style: 'currency',
        currency: BUDGET_CONFIG.currency.code,
        minimumFractionDigits: BUDGET_CONFIG.currency.minimumFractionDigits
    }).format(amount);
}

/**
 * Displays an error message to the user.
 * @param {string} message - The error message to display.
 */
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 3000);
}

/**
 * Displays a success message to the user.
 * @param {string} message - The success message.
 */
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    setTimeout(() => successDiv.remove(), 3000);
}

// ============= NAVIGATION FUNCTIONS =============
/**
 * Displays a specific step in the budget process.
 * @param {number} step - The step number to display (1, 2, or 3).
 */
function showStep(step) {
    document.querySelectorAll('.budget-step').forEach(el => el.style.display = 'none');
    document.getElementById(`step${step}`).style.display = 'block';
    document.querySelectorAll('.step').forEach(el => {
        el.classList.toggle('active', parseInt(el.dataset.step) <= step);
    });
    updateProgressBar(step);
}

/**
 * Updates the progress bar based on the current step.
 * @param {number} step - The current step number.
 */
function updateProgressBar(step) {
    const progress = document.querySelector('.progress-bar .progress');
    if (progress) {
        progress.style.width = `${(step / 3) * 100}%`;
    }
}

/**
 * Advances to the next step in the budget process, after validation.
 */
function nextStep() {
    if (validateCurrentStep()) {
        currentStep++;
        showStep(currentStep);
    }
}

/**
 * Returns to the previous step in the budget process.
 */
function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
    }
}

// ============= BUDGET GENERATION =============
/**
 * Generates the budget breakdown based on user input and selected format.
 */
function generateBudget() {
    const income = parseFloat(document.getElementById("income").value);
    const selectedFormat = document.querySelector('input[name="budget_format"]:checked').value;
    const resultDiv = document.getElementById("result");

    if (!income || income <= 0) {
        showError('Please enter a valid income amount');
        return;
    }

    budgetData.income = income;
    budgetData.mode = selectedFormat;

    const budgetFormat = BUDGET_CONFIG.formats[selectedFormat];
    let html = generateBudgetHTML(budgetFormat, income);

    resultDiv.innerHTML = html;
    initializeTooltips();
    showSuccess('Budget generated successfully!');
}

/**
 * Generates the HTML for the budget breakdown display.
 * @param {object} budgetFormat - The budget format configuration object.
 * @param {number} income - The user's income.
 * @returns {string} The HTML string for the budget breakdown.
 */
function generateBudgetHTML(budgetFormat, income) {
    let html = `
        <div class="budget-result">
            <h3>${budgetFormat.title}</h3>
            <p class="total-income">Monthly Income: ${formatCurrency(income)}</p>
            <div class="budget-breakdown">
    `;

    budgetFormat.categories.forEach((category, index) => {
        const amount = income * category.percentage;
        const isBasicNeeds = category.type === 'needs';

        html += `
                <div class="budget-item ${isBasicNeeds ? 'clickable-category' : ''}"
                     data-category="${category.name}"
                     ${isBasicNeeds ? `onclick="handleBasicNeedsClick(${amount})"` : ''}>
                    <div class="category-info">
                        <span class="category-number">${index + 1}</span>
                        <span class="category-name">${category.name}</span>
                        <span class="category-tooltip" title="${category.description}">ℹ️</span>
                    </div>
                    <div class="category-amounts">
                        <span class="amount">${formatCurrency(amount)}</span>
                        <span class="percentage">(${(category.percentage * 100)}%)</span>
                    </div>
                    ${isBasicNeeds ? '<div class="click-for-details">Click to breakdown →</div>' : ''}
                </div>
        `;
    });

    html += generateBudgetSummary(income);
    return html;
}

/**
 * Generates the HTML for the budget summary section.
 * @param {number} income - The user's income.
 * @returns {string} The HTML for the summary.
 */
function generateBudgetSummary(income) {
    let allocatedAmount = 0;
    Object.values(budgetData.basicNeeds).forEach(category => {
        allocatedAmount += category.total;
    });

    return `
                    </div>
                    <div class="budget-summary">
                        <div class="summary-item">
                            <span>Total Income:</span>
                            <span>${formatCurrency(income)}</span>
                        </div>
                        <div class="summary-item">
                            <span>Total Allocated:</span>
                            <span>${formatCurrency(allocatedAmount)}</span>
                        </div>
                        <div class="summary-item ${allocatedAmount > income ? 'over-budget' : ''}">
                            <span>Remaining:</span>
                            <span>${formatCurrency(income - allocatedAmount)}</span>
                        </div>
                    </div>
                </div>
            `;
}

// ============= BASIC NEEDS HANDLING =============
/**
 * Handles the click event for a basic needs category, displaying a modal.
 * @param {number} amount - The total amount allocated for the basic needs category.
 */
function handleBasicNeedsClick(amount) {
    const modal = createBasicNeedsModal(amount);
    document.body.appendChild(modal);
    modal.style.display = 'block';
    setupModalEventListeners(modal, amount);
}

/**
 * Adds a custom need item to a basic needs category.
 * @param {string} categoryKey - The key of the basic needs category (e.g., 'housing', 'food').
 */
function addCustomNeed(categoryKey) {
    const modal = document.querySelector('.basic-needs-modal');
    const category = BUDGET_CONFIG.basicNeeds[categoryKey];
    const customNeedName = prompt(`Enter new ${category.name} item:`);

    if (customNeedName && customNeedName.trim()) {
        const trimmedName = customNeedName.trim();

        // Add to config and state
        category.customSubcategories.push(trimmedName);
        budgetData.basicNeeds[categoryKey].customItems.push(trimmedName);
        budgetData.basicNeeds[categoryKey].breakdown[trimmedName] = 0;

        // Add new row to UI
        const subcategoriesDiv = modal.querySelector(`[data-category="${categoryKey}"] .subcategories`);
        const newRow = document.createElement('div');
        newRow.className = 'subcategory-row custom';
        newRow.innerHTML = `
            <label>${trimmedName}</label>
            <input type="number"
                   class="subcategory-input"
                   data-category="${categoryKey}"
                   data-subcategory="${trimmedName}"
                   data-custom="true"
                   value="0"
                   placeholder="0">
            <span class="recommended-amount">Custom item</span>
            <button class="btn-remove-need" onclick="removeCustomNeed('${categoryKey}', '${trimmedName}')">×</button>
        `;

        subcategoriesDiv.appendChild(newRow);
        setupInputListeners(newRow.querySelector('input'));
        updateCategoryTotals(modal, calculateTotalAmount(modal));
    }
}

/**
 * Removes a custom need item from a basic needs category.
 * @param {string} categoryKey - The key of the basic needs category.
 * @param {string} itemName - The name of the item to remove.
 */
function removeCustomNeed(categoryKey, itemName) {
    const modal = document.querySelector('.basic-needs-modal');
    const category = BUDGET_CONFIG.basicNeeds[categoryKey];

    // Remove from config and state
    category.customSubcategories = category.customSubcategories.filter(item => item !== itemName);
    budgetData.basicNeeds[categoryKey].customItems = budgetData.basicNeeds[categoryKey].customItems
        .filter(item => item !== itemName);
    delete budgetData.basicNeeds[categoryKey].breakdown[itemName];

    // Remove from UI
    const row = modal.querySelector(`[data-category="${categoryKey}"] [data-subcategory="${itemName}"]`)
        .closest('.subcategory-row');
    if (row) {
        row.remove();
    }

    // Update totals
    updateCategoryTotals(modal, calculateTotalAmount(modal));
}

/**
 * Creates the modal for breaking down basic needs categories.
 * @param {number} totalAmount - The total amount allocated for basic needs.
 * @returns {HTMLDivElement} The modal element.
 */
function createBasicNeedsModal(totalAmount) {
    const modal = document.createElement('div');
    modal.className = 'modal basic-needs-modal';

    let categoriesHtml = '';
    Object.entries(BUDGET_CONFIG.basicNeeds).forEach(([key, category]) => {
        const recommendedAmount = totalAmount * category.percentage;
        const savedData = budgetData.basicNeeds[key];

        const allSubcategories = [
            ...category.subcategories.map(sub => ({
                name: sub,
                isCustom: false
            })),
            ...category.customSubcategories.map(sub => ({
                name: sub,
                isCustom: true
            }))
        ];

        categoriesHtml += `
            <div class="category-section" data-category="${key}">
                <div class="category-header">
                    <h4>${category.name}</h4>
                    <span class="recommended">Recommended: ${formatCurrency(recommendedAmount)}</span>
                    <button class="btn-add-need" onclick="addCustomNeed('${key}')">+ Add Item</button>
                </div>
                <div class="subcategories">
                    ${allSubcategories.map(sub => `
                        <div class="subcategory-row ${sub.isCustom ? 'custom' : ''}">
                            <label>${sub.name}</label>
                            <input type="number"
                                   class="subcategory-input"
                                   data-category="${key}"
                                   data-subcategory="${sub.name}"
                                   ${sub.isCustom ? 'data-custom="true"' : ''}
                                   value="${savedData.breakdown[sub.name] || 0}"
                                   placeholder="0">
                            <span class="recommended-amount">
                                ${!sub.isCustom ?
                                    `Suggested: ${formatCurrency(recommendedAmount / category.subcategories.length)}` :
                                    'Custom item'}
                            </span>
                            ${sub.isCustom ?
                                `<button class="btn-remove-need" onclick="removeCustomNeed('${key}', '${sub.name}')">×</button>` :
                                ''}
                        </div>
                    `).join('')}
                </div>
                <div class="category-total">
                    <span>Total:</span>
                    <span id="${key}-total">${formatCurrency(savedData.total)}</span>
                </div>
            </div>
        `;
    });

    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Basic Needs Breakdown</h2>
                <span class="close-modal">&times;</span>
            </div>
            <div class="modal-body">
                <div class="total-section">
                    <h3>Available Amount: ${formatCurrency(totalAmount)}</h3>
                    <div class="progress-container">
                        <div class="progress-bar">
                            <div class="progress" id="allocation-progress"></div>
                        </div>
                        <p>Remaining: <span id="remaining-amount">${formatCurrency(totalAmount)}</span></p>
                    </div>
                </div>
                <div class="categories-grid">
                    ${categoriesHtml}
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-cancel">Cancel</button>
                <button class="btn-save" onclick="saveBasicNeedsBreakdown()">Save Breakdown</button>
            </div>
        </div>
    `;

    return modal;
}

/**
 * Sets up event listeners for the basic needs modal.
 * @param {HTMLDivElement} modal - The modal element.
 * @param {number} totalAmount - The total amount available.
 */
function setupModalEventListeners(modal, totalAmount) {
    modal.querySelector('.close-modal').onclick = () => modal.remove();
    modal.querySelector('.btn-cancel').onclick = () => modal.remove();

    modal.querySelectorAll('.subcategory-input').forEach(input => {
        setupInputListeners(input);
        input.addEventListener('input', () => {
            updateCategoryTotals(modal, totalAmount);
            validateAllocation(modal, totalAmount);
        });
    });
}

/**
 * Sets up focus and blur event listeners for an input element.
 * @param {HTMLInputElement} inputElement - The input element.
 */
function setupInputListeners(inputElement) {
    inputElement.addEventListener('focus', () => {
        inputElement.classList.add('focused');
    });
    inputElement.addEventListener('blur', () => {
        inputElement.classList.remove('focused');
    });
}

/**
 * Calculates the total amount entered in the modal.
 * @param {HTMLDivElement} modal - The modal element.
 * @returns {number} The total amount.
 */
function calculateTotalAmount(modal) {
    if (!modal) return 0;
    const amountText = modal.querySelector('.total-section h3').textContent.replace(/[^0-9.-]+/g, "");
    return parseFloat(amountText) || 0;
}

/**
 * Updates the category totals displayed in the modal.
 * @param {HTMLDivElement} modal - The modal element.
 * @param {number} totalAmount -  The total amount available.
 */
function updateCategoryTotals(modal, totalAmount) {
    let grandTotal = 0;

    Object.keys(BUDGET_CONFIG.basicNeeds).forEach(categoryKey => {
        let categoryTotal = 0;
        modal.querySelectorAll(`input[data-category="${categoryKey}"]`).forEach(input => {
            categoryTotal += Number(input.value) || 0;
        });

        modal.querySelector(`#${categoryKey}-total`).textContent = formatCurrency(categoryTotal);
        grandTotal += categoryTotal;
    });

    updateProgressBar(modal, grandTotal, totalAmount);
}

/**
 * Updates the progress bar within the modal.
 * @param {HTMLDivElement} modal - The modal element.
 * @param {number} currentAmount - The current amount allocated.
 * @param {number} totalAmount - The total amount available.
 */
function updateProgressBar(modal, currentAmount, totalAmount) {
    const progress = modal.querySelector('#allocation-progress');
    const remaining = modal.querySelector('#remaining-amount');
    const percentage = Math.min((currentAmount / totalAmount) * 100, 100);

    progress.style.width = `${percentage}%`;
    progress.style.backgroundColor = percentage > 100 ? 'var(--danger-color)' : 'var(--success-color)';
    remaining.textContent = formatCurrency(totalAmount - currentAmount);
    remaining.style.color = currentAmount > totalAmount ? 'var(--danger-color)' : 'inherit';
}

/**
 * Saves the basic needs breakdown entered by the user.
 */
function saveBasicNeedsBreakdown() {
    const modal = document.querySelector('.basic-needs-modal');
    const totalAmount = calculateTotalAmount(modal);
    if (!validateAllocation(modal, totalAmount)) return;

    Object.keys(BUDGET_CONFIG.basicNeeds).forEach(categoryKey => {
        const breakdown = {};
        let total = 0;
        const categoryConfig = BUDGET_CONFIG.basicNeeds[categoryKey];
        const allSubcategories = [...categoryConfig.subcategories, ...categoryConfig.customSubcategories];

        allSubcategories.forEach(sub => {
            const input = modal.querySelector(`input[data-category="${categoryKey}"][data-subcategory="${sub}"]`);
            if (input) {
                const amount = Number(input.value) || 0;
                breakdown[sub] = amount;
                total += amount;
            } else {
                breakdown[sub] = 0;
            }
        });

        budgetData.basicNeeds[categoryKey] = {
            total: total,
            breakdown: breakdown,
            customItems: categoryConfig.customSubcategories.slice()
        };
    });

    modal.remove();
    generateBudget();
    showSuccess('Basic needs breakdown saved successfully!');
}

// ============= TOOLTIPS =============
/**
 * Initializes tooltips for elements with the class 'category-tooltip'.
 */
function initializeTooltips() {
    document.querySelectorAll('.category-tooltip').forEach(tooltip => {
        tooltip.addEventListener('mouseover', showTooltip);
        tooltip.addEventListener('mouseout', hideTooltip);
    });
}

/**
 * Displays a tooltip.
 * @param {MouseEvent} event - The mouse event.
 */
function showTooltip(event) {
    const tooltip = event.target;
    const description = tooltip.getAttribute('title');
    const tooltipBox = document.createElement('div');
    tooltipBox.className = 'tooltip-box';
    tooltipBox.textContent = description;
    tooltip.appendChild(tooltipBox);
    tooltip.removeAttribute('title');
}

/**
 * Hides a tooltip.
 * @param {MouseEvent} event - The mouse event.
 */
function hideTooltip(event) {
    const tooltip = event.target;
    const tooltipBox = tooltip.querySelector('.tooltip-box');
    if (tooltipBox) {
        tooltip.setAttribute('title', tooltipBox.textContent);
        tooltipBox.remove();
    }
}

// ============= VALIDATION =============
/**
 * Validates the current step's input.
 * @returns {boolean} True if the input is valid, false otherwise.
 */
function validateCurrentStep() {
    switch (currentStep) {
        case 1:
            return validateModeSelection();
        case 2:
            return validateIncomeInput();
        default:
            return true;
    }
}

/**
 * Validates that a budget format has been selected.
 * @returns {boolean} True if a format is selected, false otherwise.
 */
function validateModeSelection() {
    const selectedMode = document.querySelector('input[name="budget_format"]:checked');
    if (!selectedMode) {
        showError('Please select a budget format');
        return false;
    }
    return true;
}

/**
 * Validates that the income input is a positive number.
 * @returns {boolean} True if the income is valid, false otherwise.
 */
function validateIncomeInput() {
    const income = parseFloat(document.getElementById('income').value);
    if (!income || income <= 0) {
        showError('Please enter a valid income amount');
        return false;
    }
    return true;
}

/**
 * Validates that the total allocation in the modal does not exceed the available amount.
 * @param {HTMLDivElement} modal - The modal element.
 * @param {number} totalAmount - The total amount available.
 * @returns {boolean} True if the allocation is valid, false otherwise.
 */
function validateAllocation(modal, totalAmount) {
    let total = 0;
    modal.querySelectorAll('.subcategory-input').forEach(input => {
        total += Number(input.value) || 0;
    });
    const isValid = total <= totalAmount;
    modal.querySelector('.btn-save').disabled = !isValid;

    if (!isValid) {
        showError('Total allocation exceeds available amount');
    }

    return isValid;
}

// ============= REPORT GENERATION =============
/**
 * Generates a full budget report and displays it.
 */
function generateFullReport() {
    const reportContainer = document.createElement('div');
    reportContainer.className = 'report-container';
    reportContainer.innerHTML = `
        <div class="report-header">
            <h2>Comprehensive Budget Report</h2>
            <p class="report-date">Generated on: ${new Date().toLocaleDateString()}</p>
        </div>
        
        ${generateIncomeSection()}
        ${generateAllocationSection()}
        ${generateBasicNeedsSection()}
        ${generateSavingsSection()}
        
        <div class="report-actions">
            <button onclick="printReport()" class="btn-print">
                <i class="fas fa-print"></i> Print Report
            </button>
            <button onclick="exportReportToJSON()" class="btn-export">
                <i class="fas fa-file-download"></i> Export Report
            </button>
        </div>
    `;

    document.getElementById('result').innerHTML = '';
    document.getElementById('result').appendChild(reportContainer);
}

/**
 * Generates the income section of the report.
 * @returns {string} The HTML for the income section.
 */
function generateIncomeSection() {
    return `
        <div class="report-section income-overview">
            <h3>Income Overview</h3>
            <div class="overview-details">
                <div class="detail-item">
                    <span class="label">Monthly Income:</span>
                    <span class="value">${formatCurrency(budgetData.income)}</span>
                </div>
                <div class="detail-item">
                    <span class="label">Budget Format:</span>
                    <span class="value">${budgetData.mode.charAt(0).toUpperCase() + budgetData.mode.slice(1)}</span>
                </div></div>
        </div>
    `;
}

/**
 * Generates the allocation section of the report.
 * @returns {string} The HTML for the allocation section.
 */
function generateAllocationSection() {
    const format = BUDGET_CONFIG.formats[budgetData.mode];
    let totalAllocated = 0;

    const categoriesHtml = format.categories.map(category => {
        const amount = budgetData.income * category.percentage;
        totalAllocated += amount;

        return `
            <div class="allocation-card">
                <h4>${category.name}</h4>
                <div class="amount">${formatCurrency(amount)}</div>
                <div class="percentage">${(category.percentage * 100).toFixed(1)}%</div>
                <p class="description">${category.description}</p>
            </div>
        `;
    }).join('');

    return `
        <div class="report-section allocation-breakdown">
            <h3>Budget Allocation</h3>
            <div class="allocations-grid">
                ${categoriesHtml}
            </div>
            <div class="allocation-summary">
                <div class="summary-row">
                    <span>Total Allocated:</span>
                    <span>${formatCurrency(totalAllocated)}</span>
                </div>
                <div class="summary-row">
                    <span>Remaining:</span>
                    <span>${formatCurrency(budgetData.income - totalAllocated)}</span>
                </div>
            </div>
        </div>
    `;
}

/**
 * Generates the basic needs section of the report.
 * @returns {string} The HTML for the basic needs section.
 */
function generateBasicNeedsSection() {
    let basicNeedsHtml = '';
    let totalBasicNeeds = 0;

    Object.entries(budgetData.basicNeeds).forEach(([key, data]) => {
        const category = BUDGET_CONFIG.basicNeeds[key];
        const recommendedAmount = budgetData.income *
            (BUDGET_CONFIG.formats[budgetData.mode].categories.find(c => c.type === 'needs').percentage) *
            category.percentage;

        totalBasicNeeds += data.total;

        basicNeedsHtml += `
            <div class="needs-category">
                <h4>${category.name}</h4>
                <div class="subcategories-list">
                    ${Object.entries(data.breakdown).map(([sub, amount]) => `
                        <div class="subcategory-row">
                            <span class="subcategory-name">${sub}</span>
                            <span class="subcategory-amount">${formatCurrency(amount)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="category-summary">
                    <div class="actual-amount">Actual: ${formatCurrency(data.total)}</div>
                    <div class="recommended-amount">Recommended: ${formatCurrency(recommendedAmount)}</div>
                </div>
            </div>
        `;
    });

    return `
        <div class="report-section basic-needs-breakdown">
            <h3>Basic Needs Analysis</h3>
            <div class="needs-grid">
                ${basicNeedsHtml}
            </div>
            <div class="needs-total">
                <span>Total Basic Needs:</span>
                <span>${formatCurrency(totalBasicNeeds)}</span>
            </div>
        </div>
    `;
}

/**
 * Generates the savings section of the report.
 * @returns {string} The HTML for the savings section.
 */
function generateSavingsSection() {
    const format = BUDGET_CONFIG.formats[budgetData.mode];
    const savingsCategory = format.categories.find(c => c.type === 'savings');
    const savingsAmount = budgetData.income * savingsCategory.percentage;

    return `
        <div class="report-section savings-analysis">
            <h3>Savings & Investment Analysis</h3>
            <div class="savings-details">
                <div class="savings-card">
                    <h4>Monthly Savings Target</h4>
                    <div class="amount">${formatCurrency(savingsAmount)}</div>
                    <div class="percentage">${(savingsCategory.percentage * 100).toFixed(1)}% of income</div>
                </div>
                <div class="savings-projection">
                    <h4>Annual Projection</h4>
                    <div class="projection-amount">${formatCurrency(savingsAmount * 12)}</div>
                    <p class="note">Estimated annual savings at current rate</p>
                </div>
            </div>
        </div>
    `;
}

/**
 * Opens the print dialog to print the report.
 */
function printReport() {
    window.print();
}

/**
 * Exports the report data to a JSON file.
 */
function exportReportToJSON() {
    const reportData = {
        generatedDate: new Date().toISOString(),
        budgetData: budgetData,
        analysis: {
            monthlyIncome: budgetData.income,
            format: budgetData.mode,
            basicNeedsTotal: Object.values(budgetData.basicNeeds)
                .reduce((sum, category) => sum + category.total, 0),
            recommendations: generateRecommendations()
        }
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `budget_report_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Generates budget recommendations based on the current data.
 * @returns {string[]} An array of recommendations.
 */
function generateRecommendations() {
    const recommendations = [];
    const format = BUDGET_CONFIG.formats[budgetData.mode];
    const basicNeedsCategory = format.categories.find(c => c.type === 'needs');
    const totalBasicNeeds = Object.values(budgetData.basicNeeds)
        .reduce((sum, category) => sum + category.total, 0);

    if (totalBasicNeeds > budgetData.income * basicNeedsCategory.percentage) {
        recommendations.push('Basic needs spending exceeds recommended amount. Consider reviewing expenses.');
    }

    Object.entries(budgetData.basicNeeds).forEach(([key, data]) => {
        const category = BUDGET_CONFIG.basicNeeds[key];
        const recommendedAmount = budgetData.income * basicNeedsCategory.percentage * category.percentage;

        if (data.total > recommendedAmount * 1.2) {
            recommendations.push(`${category.name} spending is 20% above recommended amount.`);
        }
    });

    return recommendations;
}

// ============= INITIALIZATION =============
document.addEventListener('DOMContentLoaded', () => {
    // Mode selection handlers
    document.querySelectorAll('.mode-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            const radio = card.querySelector('input[type="radio"]');
            radio.checked = true;
            generateBudget();
        });
    });

    // Income input handler
    const incomeInput = document.getElementById('income');
    if (incomeInput) {
        incomeInput.addEventListener('input', () => {
            if (incomeInput.value) {
                generateBudget();
            }
        });
    }

    // Initialize first step
    showStep(currentStep);
});
