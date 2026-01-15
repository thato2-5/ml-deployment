// Global variables
let probabilityChart = null;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    checkHealth();
    loadModelInfo();
    
    // Set default panel
    showHome();
    
    // Setup navigation
    setupNavigation();
});

// Setup navigation event listeners
function setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const panel = this.getAttribute('data-panel');
            if (panel) {
                showPanel(panel);
            }
        });
    });
}

// Check API health status
async function checkHealth() {
    try {
        const response = await fetch('/health');
        const data = await response.json();
        
        const healthBadge = document.getElementById('healthStatus');
        const modelBadge = document.getElementById('modelStatus');
        
        if (data.status === 'healthy') {
            healthBadge.className = 'badge bg-success';
            healthBadge.textContent = 'Healthy';
        } else {
            healthBadge.className = 'badge bg-danger';
            healthBadge.textContent = 'Unhealthy';
        }
        
        if (data.model_loaded) {
            modelBadge.className = 'badge bg-success';
            modelBadge.textContent = 'Loaded';
        } else {
            modelBadge.className = 'badge bg-warning';
            modelBadge.textContent = 'Not Loaded';
        }
    } catch (error) {
        console.error('Health check failed:', error);
        document.getElementById('healthStatus').className = 'badge bg-danger';
        document.getElementById('healthStatus').textContent = 'Offline';
        document.getElementById('modelStatus').className = 'badge bg-secondary';
        document.getElementById('modelStatus').textContent = 'Unknown';
    }
}

// Load model information
async function loadModelInfo() {
    try {
        const response = await fetch('/model-info');
        const data = await response.json();
        
        const modelInfoDiv = document.getElementById('modelInfo');
        modelInfoDiv.innerHTML = `
            <div class="model-info-item">
                <span class="model-info-label">Model Type:</span>
                <span class="model-info-value ms-2">${data.model_type}</span>
            </div>
            <div class="model-info-item">
                <span class="model-info-label">Number of Features:</span>
                <span class="model-info-value ms-2">${data.n_features}</span>
            </div>
            <div class="model-info-item">
                <span class="model-info-label">Classes:</span>
                <span class="model-info-value ms-2">${JSON.stringify(data.classes)}</span>
            </div>
            <div class="model-info-item">
                <span class="model-info-label">Model Path:</span>
                <span class="model-info-value ms-2">${data.model_path}</span>
            </div>
        `;
    } catch (error) {
        console.error('Failed to load model info:', error);
        document.getElementById('modelInfo').innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Failed to load model information: ${error.message}
            </div>
        `;
    }
}

// Make prediction
async function makePrediction() {
    const feature1 = parseFloat(document.getElementById('feature1').value);
    const feature2 = parseFloat(document.getElementById('feature2').value);
    
    // Validate inputs
    if (isNaN(feature1) || isNaN(feature2)) {
        alert('Please enter valid numbers for both features');
        return;
    }
    
    // Show loading state
    const resultDiv = document.getElementById('predictionResult');
    resultDiv.innerHTML = `
        <div class="text-center">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-2">Making prediction...</p>
        </div>
    `;
    
    try {
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                features: [feature1, feature2],
                model_version: "v1.0"
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayPredictionResult(data);
        updateProbabilityChart(data);
        
        // Switch to prediction panel
        showPanel('predict');
        
    } catch (error) {
        console.error('Prediction failed:', error);
        resultDiv.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Prediction failed: ${error.message}
            </div>
        `;
    }
}

// Display prediction results
function displayPredictionResult(data) {
    const resultDiv = document.getElementById('predictionResult');
    const predictionClass = data.prediction === 0 ? 'Class 0' : 'Class 1';
    const predictionColor = data.prediction === 0 ? 'primary' : 'success';
    
    resultDiv.innerHTML = `
        <div class="prediction-result text-center mb-4">
            <h4 class="mb-3">Prediction Result</h4>
            <span class="badge bg-${predictionColor} p-3 fs-5">
                ${predictionClass}
            </span>
        </div>
        
        <div class="probability-bars">
            <h5 class="mb-3">Probability Distribution</h5>
            
            <div class="probability-bar mb-3">
                <div class="probability-label d-flex justify-content-between">
                    <span>Class 0</span>
                    <span>${(data.class_0_prob * 100).toFixed(2)}%</span>
                </div>
                <div class="progress">
                    <div class="progress-bar bg-primary" 
                         role="progressbar" 
                         style="width: ${data.class_0_prob * 100}%">
                    </div>
                </div>
            </div>
            
            <div class="probability-bar">
                <div class="probability-label d-flex justify-content-between">
                    <span>Class 1</span>
                    <span>${(data.class_1_prob * 100).toFixed(2)}%</span>
                </div>
                <div class="progress">
                    <div class="progress-bar bg-success" 
                         role="progressbar" 
                         style="width: ${data.class_1_prob * 100}%">
                    </div>
                </div>
            </div>
        </div>
        
        <div class="mt-4 text-center text-muted">
            <small>Model Version: ${data.model_version}</small>
        </div>
    `;
}

// Update probability chart
function updateProbabilityChart(data) {
    const ctx = document.getElementById('probabilityChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (probabilityChart) {
        probabilityChart.destroy();
    }
    
    probabilityChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Class 0', 'Class 1'],
            datasets: [{
                data: [data.class_0_prob, data.class_1_prob],
                backgroundColor: [
                    'rgba(74, 111, 165, 0.8)',
                    'rgba(40, 167, 69, 0.8)'
                ],
                borderColor: [
                    'rgba(74, 111, 165, 1)',
                    'rgba(40, 167, 69, 1)'
                ],
                borderWidth: 2,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${(context.raw * 100).toFixed(2)}%`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

// Panel navigation functions
function showPanel(panelName) {
    // Hide all panels
    document.querySelectorAll('.content-panel').forEach(panel => {
        panel.style.display = 'none';
    });
    
    // Show selected panel
    document.getElementById(`${panelName}Panel`).style.display = 'block';
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        const linkPanel = link.getAttribute('data-panel');
        if (linkPanel === panelName) {
            link.classList.add('active');
        }
    });
}

function showHome() {
    showPanel('home');
}

function showPredict() {
    showPanel('predict');
}

function showModelInfo() {
    showPanel('modelInfo');
}

// Auto-refresh health status every 30 seconds
setInterval(checkHealth, 30000);
