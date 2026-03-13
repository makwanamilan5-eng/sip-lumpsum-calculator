let chartInstance = null;

// Formatter for Indian Rupee format (en-IN)
const formatCurrency = (value) => {
    if (isNaN(value)) return "0";
    return new Intl.NumberFormat('en-IN', {
        maximumFractionDigits: 0
    }).format(value);
};

// Parse formatted currency string to number
const parseCurrency = (str) => {
    if (!str) return 0;
    return parseFloat(str.toString().replace(/,/g, '')) || 0;
};

// Indian Words Converter
function numberToIndianWords(num){
    num = Math.floor(num);
    if (num <= 0) return "Zero";
    
    let crore = Math.floor(num / 10000000);
    num %= 10000000;
    
    let lakh = Math.floor(num / 100000);
    num %= 100000;
    
    let thousand = Math.floor(num / 1000);
    num %= 1000;
    
    let hundred = Math.floor(num / 100);
    let rest = num % 100;
    
    let result = "";
    
    if(crore) result += crore + " Crore ";
    if(lakh) result += lakh + " Lakh ";
    if(thousand) result += thousand + " Thousand ";
    if(hundred) result += hundred + " Hundred ";
    if(rest) result += rest;
    
    return result.trim() + " Rupees Only";
}

// Input validations
function validateCurrencyInput(input) {
    // Strip out non-numeric characters (except commas) instantly while typing
    input.value = input.value.replace(/[^0-9,]/g, '');
    calculate();
}

function validateNumberInput(input) {
    // Allow numbers and only one decimal point while typing
    let val = input.value.replace(/[^0-9.]/g, '');
    let parts = val.split('.');
    if (parts.length > 2) {
        val = parts[0] + '.' + parts.slice(1).join('');
    }
    input.value = val;
    calculate();
}

// Format beautifully on blur
function formatCurrencyInput(input) {
    if (!input.value) {
        input.value = "0";
    } else {
        let parsed = parseCurrency(input.value);
        input.value = formatCurrency(parsed);
    }
    calculate();
}

function formatNumberInput(input) {
    if (!input.value) {
        input.value = "0";
    } else {
        input.value = parseFloat(input.value) || 0;
    }
    calculate();
}

function initChart(invested, returns) {
    const ctx = document.getElementById('resultChart').getContext('2d');
    
    // Dummy values to show a gray circle if inputs are heavily cleared or 0
    if (invested <= 0 && returns <= 0) {
        invested = 1; 
        returns = 0;
    }

    if (chartInstance) {
        chartInstance.data.datasets[0].data = [invested, returns];
        chartInstance.update();
        return;
    }
    
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Invested amount', 'Est. returns'],
            datasets: [{
                data: [invested, returns],
                backgroundColor: ['#e2e8f0', '#2563eb'], // Blue color theme
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed !== null) {
                                // Hide amount on tooltip if it's the zero-value placeholder
                                if (invested === 1 && returns === 0 && context.dataIndex === 0) {
                                    label += '₹0';
                                } else {
                                    label += '₹' + formatCurrency(context.parsed);
                                }
                            }
                            return label;
                        }
                    }
                }
            }
        }
    });
}

function calculate() {
    const lumpSum = parseCurrency(document.getElementById('lumpAmountInput').value) || 0;
    const sipAmount = parseCurrency(document.getElementById('sipAmountInput').value) || 0;
    const rate = parseFloat(document.getElementById('rateInput').value) || 0;
    const years = parseFloat(document.getElementById('timeInput').value) || 0;
    
    // Lumpsum Calculation
    const r = rate / 100;
    const lumpValue = lumpSum > 0 ? lumpSum * Math.pow(1 + r, years) : 0;
    
    // SIP Calculation
    const monthlyRate = r / 12;
    const months = years * 12;
    let sipValue = 0;
    
    if (sipAmount > 0 && monthlyRate > 0) {
        sipValue = sipAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
    } else if (sipAmount > 0) {
        sipValue = sipAmount * months;
    }

    // Total Calculations
    const totalInvested = lumpSum + (sipAmount * months);
    const totalValue = lumpValue + sipValue;
    const estReturns = totalValue - totalInvested;
    
    // Update UI with Indian formatting
    document.getElementById('displayInvested').innerText = '₹' + formatCurrency(Math.round(totalInvested));
    document.getElementById('displayReturns').innerText = '₹' + formatCurrency(Math.round(Math.max(0, estReturns)));
    document.getElementById('displayTotal').innerText = '₹' + formatCurrency(Math.round(totalValue));
    
    // Update Words
    document.getElementById('displayWords').innerText = numberToIndianWords(Math.round(totalValue));

    // Update Chart
    initChart(Math.round(totalInvested), Math.round(Math.max(0, estReturns)));
}

// Initialize on load
window.onload = () => {
     // Init input formats just to be sure
     formatCurrencyInput(document.getElementById('sipAmountInput'));
     formatCurrencyInput(document.getElementById('lumpAmountInput'));
     calculate();
};
