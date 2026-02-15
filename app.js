// Vehicle class averages (MPG) - based on EPA 2024 data
const VEHICLE_CLASS_AVERAGES = {
    'compact': 32,
    'midsize': 28,
    'fullsize': 25,
    'suv': 22,
    'truck': 20,
    'hybrid': 45,
    'electric': 100, // MPGe equivalent for comparison
    'average': 25
};

let mpgChart = null;
let costBreakdownChart = null;
let trendsChart = null;
let currentVehicleId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('vehicleForm');
    form.addEventListener('submit', handleFormSubmit);
    
    const clearBtn = document.getElementById('clearHistory');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearHistory);
    }
    
    const addVehicleBtn = document.getElementById('addVehicleBtn');
    addVehicleBtn.addEventListener('click', () => {
        currentVehicleId = null;
        document.getElementById('vehicleSelect').value = '';
        clearForm();
    });
    
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportData);
    }
    
    const vehicleSelect = document.getElementById('vehicleSelect');
    vehicleSelect.addEventListener('change', loadVehicleData);
    
    // Load initial data
    loadVehicles();
    displayVehicles();
    displayHistory();
    updateTrendsChart();
});

// Vehicle management
function getVehicles() {
    return JSON.parse(localStorage.getItem('vehicles') || '[]');
}

function saveVehicles(vehicles) {
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
}

function getVehicleById(id) {
    const vehicles = getVehicles();
    return vehicles.find(v => v.id === id);
}

function addOrUpdateVehicle(vehicleData) {
    const vehicles = getVehicles();
    const existingIndex = vehicles.findIndex(v => v.id === vehicleData.id);
    
    // Update if exists, otherwise add new
    if (existingIndex >= 0) {
        vehicles[existingIndex] = vehicleData;
    } else {
        vehicles.push(vehicleData);
    }
    
    saveVehicles(vehicles);
    displayVehicles();
    updateVehicleSelect();
}

function deleteVehicle(id) {
    if (!confirm('Are you sure you want to delete this vehicle?')) {
        return;
    }
    
    const vehicles = getVehicles();
    const filtered = vehicles.filter(v => v.id !== id);
    saveVehicles(filtered);
    displayVehicles();
    updateVehicleSelect();
    
    if (currentVehicleId === id) {
        currentVehicleId = null;
        clearForm();
    }
}

function displayVehicles() {
    const vehicles = getVehicles();
    const vehiclesList = document.getElementById('vehiclesList');
    
    if (vehicles.length === 0) {
        vehiclesList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px; grid-column: 1/-1;">No vehicles added yet. Fill out the form below to add your first vehicle!</p>';
        return;
    }
    
    // Render vehicle cards
    
    vehiclesList.innerHTML = vehicles.map(vehicle => {
        const isActive = currentVehicleId === vehicle.id;
        return `
            <div class="vehicle-card ${isActive ? 'active' : ''}" data-id="${vehicle.id}">
                <div class="vehicle-card-header">
                    <div>
                        <div class="vehicle-name">${vehicle.vehicleName}</div>
                        <div class="vehicle-details">
                            ${vehicle.mpg} MPG | ${vehicle.weeklyMiles} mi/week
                        </div>
                    </div>
                    <button class="vehicle-delete" onclick="event.stopPropagation(); deleteVehicle('${vehicle.id}')">×</button>
                </div>
            </div>
        `;
    }).join('');
    
    // Add click handlers
    document.querySelectorAll('.vehicle-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.dataset.id;
            currentVehicleId = id;
            loadVehicleData();
            displayVehicles();
        });
    });
}

function updateVehicleSelect() {
    const vehicles = getVehicles();
    const select = document.getElementById('vehicleSelect');
    const currentValue = select.value;
    
    // Build Vehicle list
    select.innerHTML = '<option value="">Create New Vehicle</option>' +
        vehicles.map(v => `<option value="${v.id}">${v.vehicleName}</option>`).join('');
    
    // Preserve selection if possible
    if (currentVehicleId) {
        select.value = currentVehicleId;
    } else if (currentValue) {
        select.value = currentValue;
    }
}

function loadVehicleData() {
    const select = document.getElementById('vehicleSelect');
    const vehicleId = select.value;
    
    if (!vehicleId) {
        currentVehicleId = null;
        clearForm();
        return;
    }
    
    const vehicle = getVehicleById(vehicleId);
    if (vehicle) {
        currentVehicleId = vehicleId;
        document.getElementById('vehicleName').value = vehicle.vehicleName || '';
        document.getElementById('mpg').value = vehicle.mpg || '';
        document.getElementById('weeklyMiles').value = vehicle.weeklyMiles || '';
        document.getElementById('vehicleClass').value = vehicle.vehicleClass || 'average';
        document.getElementById('zipCode').value = vehicle.zipCode || '';
        document.getElementById('manualGasPrice').value = vehicle.manualGasPrice || '';
        document.getElementById('insurance').value = vehicle.insurance || 0;
        document.getElementById('maintenance').value = vehicle.maintenance || 0;
        document.getElementById('registration').value = vehicle.registration || 0;
        document.getElementById('depreciation').value = vehicle.depreciation || 0;
        displayVehicles();
    }
}

function clearForm() {
    document.getElementById('vehicleForm').reset();
    document.getElementById('vehicleSelect').value = '';
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const vehicleName = document.getElementById('vehicleName').value;
    const mpg = parseFloat(document.getElementById('mpg').value);
    const weeklyMiles = parseFloat(document.getElementById('weeklyMiles').value);
    const zipCode = document.getElementById('zipCode').value;
    const manualGasPrice = document.getElementById('manualGasPrice').value;
    const vehicleClass = document.getElementById('vehicleClass').value;
    const insurance = parseFloat(document.getElementById('insurance').value) || 0;
    const maintenance = parseFloat(document.getElementById('maintenance').value) || 0;
    const registration = parseFloat(document.getElementById('registration').value) || 0;
    const depreciation = parseFloat(document.getElementById('depreciation').value) || 0;
    
    try {
        // Get gas price
        let gasPrice;
        if (manualGasPrice && parseFloat(manualGasPrice) > 0) {
            gasPrice = parseFloat(manualGasPrice);
        } else {
            gasPrice = await getGasPrice(zipCode);
        }
        
        // Calculate monthly costs
        const monthlyMiles = weeklyMiles * 4.33; // avg weeks per month (52/12)
        const gallonsPerMonth = monthlyMiles / mpg;
        const monthlyFuelCost = gallonsPerMonth * gasPrice;
        
        // Additional costs (convert annual to monthly where needed)
        const monthlyInsurance = insurance;
        const monthlyMaintenance = maintenance;
        const monthlyRegistration = registration / 12;
        const monthlyDepreciation = depreciation / 12;
        
        // Total monthly cost
        const totalMonthlyCost = monthlyFuelCost + monthlyInsurance + monthlyMaintenance + 
                                 monthlyRegistration + monthlyDepreciation;
        
        // Annual TCO
        const annualTCO = totalMonthlyCost * 12;
        
        // Get vehicle class average
        const classAverage = VEHICLE_CLASS_AVERAGES[vehicleClass] || VEHICLE_CLASS_AVERAGES.average;
        
        const classNames = {
            'compact': 'Compact Car',
            'midsize': 'Midsize Car',
            'fullsize': 'Full-Size Car',
            'suv': 'SUV',
            'truck': 'Pickup Truck',
            'hybrid': 'Hybrid Vehicle',
            'electric': 'Electric Vehicle',
            'average': 'Overall Average'
        };
        
        // Create or update vehicle
        const vehicleId = currentVehicleId || generateId();
        const vehicleData = {
            id: vehicleId,
            vehicleName,
            mpg,
            weeklyMiles,
            zipCode,
            manualGasPrice: manualGasPrice || '',
            vehicleClass,
            insurance,
            maintenance,
            registration,
            depreciation,
            lastUpdated: new Date().toISOString()
        };
        
        addOrUpdateVehicle(vehicleData);
        currentVehicleId = vehicleId;
        
        // Display results
        displayResults({
            vehicleName,
            mpg,
            monthlyMiles: Math.round(monthlyMiles),
            monthlyFuelCost,
            totalMonthlyCost,
            annualTCO,
            gasPrice,
            classAverage,
            className: classNames[vehicleClass] || 'Average',
            insurance: monthlyInsurance,
            maintenance: monthlyMaintenance,
            registration: monthlyRegistration,
            depreciation: monthlyDepreciation
        });
        
        // Save to history
        saveToHistory({
            vehicleId,
            vehicleName,
            mpg,
            weeklyMiles,
            monthlyMiles: Math.round(monthlyMiles),
            monthlyFuelCost,
            totalMonthlyCost,
            annualTCO,
            gasPrice,
            classAverage,
            vehicleClass,
            insurance: monthlyInsurance,
            maintenance: monthlyMaintenance,
            registration: monthlyRegistration,
            depreciation: monthlyDepreciation,
            timestamp: new Date().toISOString()
        });
        
        displayHistory();
        updateTrendsChart();
        
    } catch (error) {
        console.error('Error calculating costs:', error);
        alert('Error calculating costs. Please check your inputs and try again.');
    }
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Get gas price from API
async function getGasPrice(zipCode) {
    // Map ZIP to state for CollectAPI (they use states, not ZIP codes)
    const stateMap = {
        '0': 'CT', '1': 'NY', '2': 'PA', '3': 'FL', '4': 'GA',
        '5': 'IL', '6': 'TX', '7': 'CA', '8': 'CO', '9': 'CA'
    };
    
    const firstDigit = zipCode[0];
    const state = stateMap[firstDigit] || 'CA'; // default to CA if unknown
    
    try {
        // Fetch from CollectAPI - had to figure out the endpoint format
        // Replace YOUR_API_KEY with your CollectAPI key if you want to use the API
        const API_KEY = 'YOUR_API_KEY_HERE'; // Get one at https://collectapi.com
        
        // Skip API call if key isn't set
        if (API_KEY === 'YOUR_API_KEY_HERE') {
            return getFallbackGasPrice(zipCode);
        }
        
        const response = await fetch(`https://api.collectapi.com/gasPrice/stateUsaPrice?state=${state}`, {
            method: 'GET',
            headers: {
                'Authorization': `apikey ${API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('CollectAPI response:', data); // keeping this for debugging purposes
            
            // Parse response - had to try a few different structures
            if (data.result && data.result.length > 0) {
                const price = data.result[0]?.gasoline || data.result[0]?.price || data.result[0]?.gasPrice;
                if (price) {
                    const parsedPrice = parseFloat(price);
                    if (!isNaN(parsedPrice) && parsedPrice > 0) {
                        return parsedPrice;
                    }
                }
            }
            
            // Try alternative response structure
            if (data.gasoline || data.price || data.gasPrice) {
                const parsedPrice = parseFloat(data.gasoline || data.price || data.gasPrice);
                if (!isNaN(parsedPrice) && parsedPrice > 0) {
                    return parsedPrice;
                }
            }
        } else {
            console.log('API response error:', response.status);
        }
    } catch (apiError) {
        // if API fails, fall back to estimation
        console.log('CollectAPI failed, using fallback:', apiError);
    }
    
    return getFallbackGasPrice(zipCode);
}

function getFallbackGasPrice(zipCode) {
    // Base price - updated this when I noticed it was too high
    const basePrice = 2.50;
    const firstDigit = parseInt(zipCode[0]);
    const secondDigit = parseInt(zipCode[1] || '0');
    
    let regionalAdjustment = 0;
    
    // Rough regional adjustments - not perfect but works okay
    if (firstDigit === 9 || (firstDigit === 8 && secondDigit >= 0 && secondDigit <= 4)) {
        regionalAdjustment = 0.40; // West Coast usually higher
    } else if (firstDigit === 8) {
        regionalAdjustment = 0.10;
    } else if (firstDigit === 7) {
        regionalAdjustment = 0.20; // Southwest
    } else if (firstDigit === 5 || firstDigit === 6) {
        regionalAdjustment = -0.15; // Midwest tends to be cheaper
    } else if (firstDigit === 3) {
        regionalAdjustment = 0.05;
    } else if (firstDigit === 0 || firstDigit === 1) {
        regionalAdjustment = 0.25; // Northeast
    } else if (firstDigit === 2) {
        regionalAdjustment = 0.10;
    }
    
    // Add some random variation
    const variation = (Math.random() - 0.5) * 0.10;
    const finalPrice = basePrice + regionalAdjustment + variation;
    
    // Clamp to reasonable range
    return Math.max(2.00, Math.min(5.50, finalPrice));
}

// Display calculation results
function displayResults(data) {
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.style.display = 'block';
    
    // Update stat cards
    document.getElementById('monthlyFuelCost').textContent = 
        `$${data.monthlyFuelCost.toFixed(2)}`;
    document.getElementById('totalMonthlyCost').textContent = 
        `$${data.totalMonthlyCost.toFixed(2)}`;
    document.getElementById('monthlyMiles').textContent = 
        `${data.monthlyMiles.toLocaleString()} mi`;
    document.getElementById('gasPrice').textContent = 
        `$${data.gasPrice.toFixed(2)}/gal`;
    document.getElementById('yourMPG').textContent = 
        `${data.mpg.toFixed(1)} MPG`;
    document.getElementById('annualTCO').textContent = 
        `$${data.annualTCO.toFixed(2)}`;
    
    // Update charts
    updateMPGChart(data.mpg, data.classAverage, data.className);
    updateCostBreakdownChart(data);
    updateComparisonInfo(data.mpg, data.classAverage, data.className);
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Update MPG comparison chart
function updateMPGChart(yourMPG, classAverage, className = 'Class Average') {
    const ctx = document.getElementById('mpgChart').getContext('2d');
    
    if (mpgChart) {
        mpgChart.destroy();
    }
    
    mpgChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Your Vehicle', className],
            datasets: [{
                label: 'MPG',
                data: [yourMPG, classAverage],
                backgroundColor: [
                    yourMPG >= classAverage ? '#0066ff' : '#ff3b30',
                    '#e5e5e5'
                ],
                borderRadius: 0,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y.toFixed(1)} MPG`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Miles Per Gallon (MPG)'
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

// Update cost breakdown chart
function updateCostBreakdownChart(data) {
    const ctx = document.getElementById('costBreakdownChart').getContext('2d');
    
    if (costBreakdownChart) {
        costBreakdownChart.destroy();
    }
    
    const costData = [
        data.monthlyFuelCost,
        data.insurance,
        data.maintenance,
        data.registration,
        data.depreciation
    ];
    
    const labels = ['Fuel', 'Insurance', 'Maintenance', 'Registration', 'Depreciation'];
    const colors = ['#0066ff', '#6b6b6b', '#9b9b9b', '#c0c0c0', '#d5d5d5'];
    
    costBreakdownChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: costData,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Update trends chart
function updateTrendsChart() {
    const history = JSON.parse(localStorage.getItem('carCostHistory') || '[]');
    if (history.length === 0) return;
    
    // Group by vehicle and sort by date
    const vehicleHistory = history
        .filter(entry => !currentVehicleId || entry.vehicleId === currentVehicleId)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    if (vehicleHistory.length === 0) return;
    
    const ctx = document.getElementById('trendsChart').getContext('2d');
    
    if (trendsChart) {
        trendsChart.destroy();
    }
    
    const labels = vehicleHistory.map(entry => {
        const date = new Date(entry.timestamp);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    
    trendsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Monthly Cost',
                    data: vehicleHistory.map(entry => entry.totalMonthlyCost || entry.monthlyFuelCost),
                    borderColor: '#0066ff',
                    backgroundColor: 'rgba(0, 102, 255, 0.05)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Fuel Cost',
                    data: vehicleHistory.map(entry => entry.monthlyFuelCost),
                    borderColor: '#6b6b6b',
                    backgroundColor: 'rgba(107, 107, 107, 0.05)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Cost ($)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

// Update comparison information
function updateComparisonInfo(yourMPG, classAverage, className = 'class average') {
    const comparisonInfo = document.getElementById('comparisonInfo');
    const difference = yourMPG - classAverage;
    const percentDiff = ((difference / classAverage) * 100).toFixed(1);
    
    let message = '';
    let cssClassName = '';
    
    if (difference > 0) {
        cssClassName = 'above-average';
        message = `Your vehicle is <strong>${difference.toFixed(1)} MPG better</strong> than the ${className} average (${percentDiff}% more efficient). Great fuel economy!`;
    } else if (difference < 0) {
        cssClassName = 'below-average';
        message = `Your vehicle is <strong>${Math.abs(difference).toFixed(1)} MPG below</strong> the ${className} average (${Math.abs(percentDiff)}% less efficient). Consider more efficient driving habits or a more efficient vehicle.`;
    } else {
        cssClassName = 'above-average';
        message = `Your vehicle matches the ${className} average. Good fuel economy!`;
    }
    
    comparisonInfo.className = `comparison-info ${cssClassName}`;
    comparisonInfo.innerHTML = message;
}

// Save data to local storage
function saveToHistory(data) {
    let history = JSON.parse(localStorage.getItem('carCostHistory') || '[]');
    history.push(data);
    
    if (history.length > 100) {
        history = history.slice(-100);
    }
    
    localStorage.setItem('carCostHistory', JSON.stringify(history));
}

// Load vehicles on startup
function loadVehicles() {
    const vehicles = getVehicles();
    updateVehicleSelect();
}

// Display history
function displayHistory() {
    const history = JSON.parse(localStorage.getItem('carCostHistory') || '[]');
    const historyList = document.getElementById('historyList');
    
    if (history.length === 0) {
        historyList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 20px;">No history yet. Submit a calculation to start tracking!</p>';
        return;
    }
    
    // Filter by current vehicle if selected
    let filteredHistory = history;
    if (currentVehicleId) {
        filteredHistory = history.filter(entry => entry.vehicleId === currentVehicleId);
    }
    
    const recentHistory = filteredHistory.slice(-10).reverse();
    
    historyList.innerHTML = recentHistory.map(entry => {
        const date = new Date(entry.timestamp);
        const dateStr = date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const totalCost = entry.totalMonthlyCost || entry.monthlyFuelCost;
        
        return `
            <div class="history-item">
                <div class="history-item-info">
                    <div class="history-item-date">${dateStr}</div>
                    <div class="history-item-details">
                        <strong>${entry.vehicleName}</strong> | 
                        ${entry.mpg.toFixed(1)} MPG | 
                        ${entry.weeklyMiles} mi/week | 
                        $${totalCost.toFixed(2)}/month
                        ${entry.vehicleClass ? ` | ${entry.vehicleClass.charAt(0).toUpperCase() + entry.vehicleClass.slice(1)}` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Clear history
function clearHistory() {
    if (!confirm('Are you sure you want to clear all history?')) {
        return;
    }
    
    localStorage.removeItem('carCostHistory');
    displayHistory();
    updateTrendsChart();
}

// Export data to CSV
function exportData() {
    const history = JSON.parse(localStorage.getItem('carCostHistory') || '[]');
    const vehicles = getVehicles();
    
    if (history.length === 0 && vehicles.length === 0) {
        alert('No data to export.');
        return;
    }
    
    let csv = 'Vehicle Cost Dashboard Export\n\n';
    
    // Export vehicles
    if (vehicles.length > 0) {
        csv += 'VEHICLES\n';
        csv += 'Name,MPG,Weekly Miles,Class,Insurance,Maintenance,Registration,Depreciation\n';
        vehicles.forEach(v => {
            csv += `"${v.vehicleName}",${v.mpg},${v.weeklyMiles},${v.vehicleClass},${v.insurance || 0},${v.maintenance || 0},${v.registration || 0},${v.depreciation || 0}\n`;
        });
        csv += '\n';
    }
    
    // Export history
    if (history.length > 0) {
        csv += 'HISTORY\n';
        csv += 'Date,Vehicle,MPG,Weekly Miles,Monthly Miles,Monthly Fuel Cost,Total Monthly Cost,Annual TCO,Gas Price\n';
        history.forEach(entry => {
            const date = new Date(entry.timestamp).toLocaleDateString();
            const totalCost = entry.totalMonthlyCost || entry.monthlyFuelCost;
            const annualTCO = entry.annualTCO || (totalCost * 12);
            csv += `"${date}","${entry.vehicleName}",${entry.mpg},${entry.weeklyMiles},${entry.monthlyMiles},${entry.monthlyFuelCost.toFixed(2)},${totalCost.toFixed(2)},${annualTCO.toFixed(2)},${entry.gasPrice.toFixed(2)}\n`;
        });
    }
    
    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `car-cost-dashboard-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Make deleteVehicle available globally for onclick handlers
window.deleteVehicle = deleteVehicle;
