document.getElementById('goalForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const targetAmount = parseFloat(document.getElementById('targetAmount').value);
    const timeframe = parseInt(document.getElementById('timeframe').value);
    const initialSavings = parseFloat(document.getElementById('initialSavings').value) || 0;
    
    // Calculate monthly savings needed
    const remainingAmount = targetAmount - initialSavings;
    const monthlySavings = remainingAmount / timeframe;
    
    // Calculate progress percentage
    const progress = (initialSavings / targetAmount) * 100;
    
    // Display results
    document.getElementById('monthlySavings').textContent = 
        `TZS ${monthlySavings.toLocaleString('sw-TZ')}`;
    document.getElementById('totalAmount').textContent = 
        `TZS ${targetAmount.toLocaleString('sw-TZ')}`;
    document.getElementById('timeframeDisplay').textContent = 
        `${timeframe} month${timeframe > 1 ? 's' : ''}`;
    
    // Update progress bar
    document.getElementById('progressFill').style.width = `${progress}%`;
    
    // Show result card
    document.getElementById('resultCard').style.display = 'block';
});

// Save goal to local storage
document.getElementById('saveGoal').addEventListener('click', function() {
    const goalData = {
        name: document.getElementById('goalName').value,
        targetAmount: parseFloat(document.getElementById('targetAmount').value),
        timeframe: parseInt(document.getElementById('timeframe').value),
        initialSavings: parseFloat(document.getElementById('initialSavings').value) || 0,
        createdAt: new Date().toISOString()
    };
    
    // Get existing goals or initialize empty array
    const savedGoals = JSON.parse(localStorage.getItem('financialGoals') || '[]');
    
    // Add new goal
    savedGoals.push(goalData);
    
    // Save back to localStorage
    localStorage.setItem('financialGoals', JSON.stringify(savedGoals));
    
    alert('Goal saved successfully!');
});

// Format number inputs
document.querySelectorAll('input[type="number"]').forEach(input => {
    input.addEventListener('input', function() {
        if (this.value < 0) this.value = 0;
    });
});