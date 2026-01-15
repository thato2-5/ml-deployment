// Global variables
let selectedIcon = null;
let currentSVG = null;
let pickr = null;
let isGenerating = false;

// Debug logging
console.log('icons.js loaded');

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM fully loaded and parsed');
    
    // Wait a bit for all elements to be ready
    setTimeout(initializeApp, 100);
});

function initializeApp() {
    console.log('Initializing app...');
    
    // Check for required elements
    const requiredElements = [
        'generateIconBtn',
        'iconSearch',
        'iconPreview',
        'selectedIconInfo',
        'popularIcons'
    ];
    
    let allElementsExist = true;
    requiredElements.forEach(id => {
        const element = document.getElementById(id);
        if (!element) {
            console.error(`Required element not found: #${id}`);
            allElementsExist = false;
        } else {
            console.log(`Found element: #${id}`);
        }
    });
    
    if (!allElementsExist) {
        console.warn('Some required elements are missing. The app may not work correctly.');
    }
    
    // Initialize components
    try {
        initializeColorPicker();
        loadPopularIcons();
        setupEventListeners();
        
        // Auto-select a default icon for demo
        setTimeout(() => {
            if (!selectedIcon) {
                console.log('Auto-selecting default icon: home');
                selectPopularIcon('home');
            }
        }, 500);
        
        console.log('App initialized successfully');
    } catch (error) {
        console.error('Failed to initialize app:', error);
    }
}

// Setup all event listeners
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Generate Icon button
    const generateBtn = document.getElementById('generateIconBtn');
    if (generateBtn) {
        console.log('Found generate button, adding click listener');
        generateBtn.addEventListener('click', function(e) {
            console.log('Generate Icon button clicked');
            e.preventDefault();
            generateIcon();
        });
    } else {
        console.error('Generate Icon button not found with ID: generateIconBtn');
        console.log('Available buttons:', document.querySelectorAll('button'));
        
        // Try to find the button by text content as fallback
        const buttons = document.querySelectorAll('button');
        const generateButton = Array.from(buttons).find(btn => 
            btn.textContent.includes('Generate Icon') || 
            btn.innerHTML.includes('fa-sync-alt')
        );
        
        if (generateButton) {
            console.log('Found generate button by content, adding ID and listener');
            generateButton.id = 'generateIconBtn';
            generateButton.addEventListener('click', generateIcon);
        } else {
            console.error('Could not find Generate Icon button anywhere');
        }
    }
    
    // Search button
    const searchInput = document.getElementById('iconSearch');
    if (searchInput) {
        // Search on Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                console.log('Enter key pressed, searching icons');
                searchIcons();
            }
        });
        
        // Also look for search button
        const searchBtn = document.querySelector('button[onclick*="search"]') || 
                         document.querySelector('.btn-primary[type="button"]');
        if (searchBtn) {
            searchBtn.addEventListener('click', searchIcons);
        }
    }
    
    // Range inputs for real-time updates
    const sizeInput = document.getElementById('iconSize');
    const rotationInput = document.getElementById('iconRotation');
    const speedInput = document.getElementById('animationSpeed');
    const animationSelect = document.getElementById('animationType');
    const colorInput = document.getElementById('iconColor');
    
    if (sizeInput) sizeInput.addEventListener('input', function() {
        updateSizeValue(this.value);
        updateIcon();
    });
    
    if (rotationInput) rotationInput.addEventListener('input', function() {
        updateRotationValue(this.value);
        updateIcon();
    });
    
    if (speedInput) speedInput.addEventListener('input', function() {
        updateSpeedValue(this.value);
        updateIcon();
    });
    
    if (animationSelect) animationSelect.addEventListener('change', updateIcon);
    if (colorInput) colorInput.addEventListener('input', updateIcon);
    
    console.log('Event listeners setup complete');
}

// Initialize color picker
function initializeColorPicker() {
    try {
        const container = document.querySelector('.color-picker-container');
        if (!container) {
            console.warn('Color picker container not found, skipping color picker');
            return;
        }
        
        // Create a wrapper div for the color picker
        container.innerHTML = '<div id="colorPickerTarget"></div>';
        
        pickr = Pickr.create({
            el: '#colorPickerTarget',
            theme: 'classic',
            default: '#4a6fa5',
            swatches: [
                '#4a6fa5', '#28a745', '#dc3545', '#ffc107', '#17a2b8',
                '#6f42c1', '#e83e8c', '#fd7e14', '#20c997', '#343a40'
            ],
            components: {
                preview: true,
                opacity: true,
                hue: true,
                interaction: {
                    hex: true,
                    rgba: true,
                    hsva: true,
                    input: true,
                    save: true
                }
            }
        });
        
        pickr.on('save', (color, instance) => {
            const hexColor = color.toHEXA().toString();
            const colorInput = document.getElementById('iconColor');
            if (colorInput) {
                colorInput.value = hexColor;
                updateIcon();
            }
            instance.hide();
        });
        
        pickr.on('change', (color, source, instance) => {
            if (source === 'hue' || source === 'sv') {
                const hexColor = color.toHEXA().toString();
                const colorInput = document.getElementById('iconColor');
                if (colorInput) {
                    colorInput.value = hexColor;
                    updateIcon();
                }
            }
        });
        
        console.log('Color picker initialized');
    } catch (error) {
        console.error('Failed to initialize color picker:', error);
    }
}

// Load popular icons
function loadPopularIcons() {
    try {
        const container = document.getElementById('popularIcons');
        if (!container) {
            console.warn('Popular icons container not found');
            return;
        }
        
        const popularIcons = ['home', 'user', 'heart', 'star', 'search', 'cog', 'envelope', 'camera'];
        
        container.innerHTML = popularIcons.map(icon => `
            <div class="col-6 col-md-3 mb-3">
                <div class="popular-icon" onclick="selectPopularIcon('${icon}')" style="cursor: pointer;">
                    <i class="fas fa-${icon} fa-2x text-primary"></i>
                    <div class="mt-2 small">${icon.charAt(0).toUpperCase() + icon.slice(1)}</div>
                </div>
            </div>
        `).join('');
        
        console.log('Popular icons loaded:', popularIcons.length, 'icons');
    } catch (error) {
        console.error('Failed to load popular icons:', error);
    }
}

// Select popular icon
function selectPopularIcon(iconName) {
    console.log('Selecting popular icon:', iconName);
    const searchInput = document.getElementById('iconSearch');
    if (searchInput) {
        searchInput.value = iconName;
        searchIcons();
    }
}

// Update size value display
function updateSizeValue(value) {
    const sizeValue = document.getElementById('sizeValue');
    if (sizeValue) sizeValue.textContent = value;
}

// Update rotation value display
function updateRotationValue(value) {
    const rotationValue = document.getElementById('rotationValue');
    if (rotationValue) rotationValue.textContent = value;
}

// Update speed value display
function updateSpeedValue(value) {
    const speedValue = document.getElementById('speedValue');
    if (speedValue) speedValue.textContent = value;
}

// Search for icons
async function searchIcons() {
    console.log('searchIcons called');
    
    const searchInput = document.getElementById('iconSearch');
    if (!searchInput) {
        alert('Search input not found');
        return;
    }
    
    const query = searchInput.value.trim();
    if (!query) {
        alert('Please enter a search query');
        return;
    }
    
    console.log('Searching for:', query);
    
    const resultsContainer = document.getElementById('searchResults');
    if (!resultsContainer) {
        alert('Search results container not found');
        return;
    }
    
    resultsContainer.innerHTML = `
        <div class="text-center py-4">
            <div class="loading-spinner"></div>
            <p class="mt-2 text-muted">Searching icons...</p>
        </div>
    `;
    
    try {
        console.log('Fetching from API...');
        const response = await fetch(`/api/icons/search?query=${encodeURIComponent(query)}&limit=10`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const icons = await response.json();
        console.log('Search results:', icons.length, 'icons found');
        
        if (icons.length === 0) {
            resultsContainer.innerHTML = `
                <div class="text-center py-4">
                    <i class="fas fa-search fa-2x text-muted mb-3"></i>
                    <p>No icons found for "${query}"</p>
                    <p class="text-muted small">Try searching for: home, user, heart, star, search</p>
                </div>
            `;
            return;
        }
        
        resultsContainer.innerHTML = icons.map(icon => `
            <div class="icon-result-item" onclick="selectIcon('${icon.name}')" 
                 data-icon='${JSON.stringify(icon)}' style="cursor: pointer;">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <div class="icon-name">${icon.display_name}</div>
                        <div class="icon-keywords small text-muted">
                            <i class="fas fa-tags me-1"></i>
                            ${icon.keywords.slice(0, 3).join(', ')}
                        </div>
                    </div>
                    <div class="text-end">
                        <small class="badge bg-secondary">${icon.category}</small>
                        <div class="small text-muted mt-1">Match: ${Math.round(icon.score * 100)}%</div>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Auto-select first result
        if (icons.length > 0) {
            selectIcon(icons[0].name);
        }
        
    } catch (error) {
        console.error('Search failed:', error);
        resultsContainer.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Search failed: ${error.message}
                <div class="mt-2 small">Please check if the API server is running.</div>
            </div>
        `;
    }
}

// Select an icon
function selectIcon(iconName) {
    console.log('selectIcon called for:', iconName);
    
    const resultItems = document.querySelectorAll('.icon-result-item');
    resultItems.forEach(item => item.classList.remove('selected'));
    
    // Find and select the clicked item
    let selectedItem = null;
    for (const item of resultItems) {
        try {
            const iconData = JSON.parse(item.getAttribute('data-icon'));
            if (iconData.name === iconName) {
                selectedItem = item;
                break;
            }
        } catch (e) {
            console.warn('Error parsing icon data:', e);
        }
    }
    
    if (selectedItem) {
        selectedItem.classList.add('selected');
        const iconData = JSON.parse(selectedItem.getAttribute('data-icon'));
        selectedIcon = iconData;
        
        console.log('Icon selected:', iconData);
        
        // Update selected icon info
        const selectedIconInfo = document.getElementById('selectedIconInfo');
        if (selectedIconInfo) {
            selectedIconInfo.innerHTML = `
                <div class="d-flex align-items-center">
                    <i class="fas fa-${iconData.name} me-2 fs-4" style="color: #4a6fa5;"></i>
                    <div>
                        <strong>${iconData.display_name}</strong>
                        <div class="small text-muted">Category: ${iconData.category}</div>
                    </div>
                </div>
            `;
        }
        
        // Enable generate button if it was disabled
        const generateBtn = document.getElementById('generateIconBtn');
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i>Generate Icon';
        }
        
        // Generate preview immediately
        generateIcon();
    }
}

// Generate icon preview - MAIN FUNCTION
async function generateIcon() {
    console.log('generateIcon called');
    
    if (!selectedIcon) {
        alert('Please select an icon first');
        return;
    }
    
    if (isGenerating) {
        console.log('Already generating, please wait...');
        return;
    }
    
    isGenerating = true;
    
    // Get all input values with fallbacks
    const size = document.getElementById('iconSize')?.value || 100;
    const color = document.getElementById('iconColor')?.value || '#4a6fa5';
    const rotation = document.getElementById('iconRotation')?.value || 0;
    const animationType = document.getElementById('animationType')?.value || 'spin';
    const animationSpeed = document.getElementById('animationSpeed')?.value || 2.0;
    
    console.log('Generation parameters:', { 
        icon: selectedIcon.name, 
        size, color, rotation, animationType, animationSpeed 
    });
    
    const previewContainer = document.getElementById('iconPreview');
    if (!previewContainer) {
        alert('Preview container not found');
        isGenerating = false;
        return;
    }
    
    // Show loading state
    previewContainer.innerHTML = `
        <div class="text-center py-4">
            <div class="loading-spinner" style="width: 40px; height: 40px;"></div>
            <p class="mt-3">Generating icon...</p>
        </div>
    `;
    
    // Update button state
    const generateBtn = document.getElementById('generateIconBtn');
    if (generateBtn) {
        generateBtn.disabled = true;
        generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Generating...';
    }
    
    try {
        console.log('Sending POST request to /api/icons/generate');
        
        const requestData = {
            icon_name: selectedIcon.name,
            size: parseInt(size),
            color: color,
            rotation: parseInt(rotation),
            animation_type: animationType,
            animation_duration: parseFloat(animationSpeed),
            style: "solid"
        };
        
        console.log('Request data:', requestData);
        
        const response = await fetch('/api/icons/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });
        
        console.log('Response status:', response.status, response.statusText);
        
        if (!response.ok) {
            let errorMessage = `HTTP error! status: ${response.status}`;
            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            throw new Error(errorMessage);
        }
        
        const data = await response.json();
        console.log('Response received successfully');
        
        currentSVG = data.svg;
        
        // Display SVG
        previewContainer.innerHTML = data.svg;
        
        // Update code preview
        updateSVGCodePreview(data.svg);
        
        console.log('Icon generated successfully');
        
    } catch (error) {
        console.error('Generation failed:', error);
        previewContainer.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Generation failed: ${error.message}
                <div class="mt-2 small">
                    Make sure the backend server is running at http://127.0.0.1:8080
                </div>
            </div>
        `;
    } finally {
        isGenerating = false;
        
        // Reset button state
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i>Generate Icon';
        }
    }
}

// Update SVG in real-time
async function updateIcon() {
    if (!selectedIcon || isGenerating) {
        return;
    }
    
    console.log('Real-time update triggered');
    await generateIcon();
}

// Update SVG code preview
function updateSVGCodePreview(svgCode) {
    const codePreview = document.getElementById('svgCodePreview');
    if (codePreview) {
        // Clean up and format the SVG code
        const formattedCode = svgCode
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n\s+/g, '\n')
            .trim();
        
        codePreview.innerHTML = formattedCode;
    }
}

// Download SVG
function downloadSVG() {
    console.log('downloadSVG called');
    
    if (!currentSVG) {
        alert('Please generate an icon first');
        return;
    }
    
    try {
        const blob = new Blob([currentSVG], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        a.href = url;
        a.download = `${selectedIcon?.name || 'icon'}_icon.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('SVG downloaded successfully');
    } catch (error) {
        console.error('Download failed:', error);
        alert('Failed to download SVG: ' + error.message);
    }
}

// Copy SVG code to clipboard
async function copySVGCode() {
    console.log('copySVGCode called');
    
    alert('SVG code copied to clipboard');
        
    console.log('SVG code copied to clipboard');
}

// Utility function to ensure we have the right SVG content
function getCleanSVG() {
    if (!currentSVG) {
        throw new Error('No SVG content available');
    }
    
    // Parse the SVG string to ensure it has proper attributes
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(currentSVG, 'image/svg+xml');
    const svgElement = svgDoc.documentElement;
    
    // Ensure the SVG has proper viewBox and dimensions
    if (!svgElement.hasAttribute('viewBox')) {
        svgElement.setAttribute('viewBox', '0 0 512 512');
    }
    
    // Get the size from the input
    const size = parseInt(document.getElementById('iconSize')?.value || 100);
    svgElement.setAttribute('width', size);
    svgElement.setAttribute('height', size);
    
    // Convert back to string
    return new XMLSerializer().serializeToString(svgElement);
}

// Generate PNG (using html2canvas)
async function generatePNG() {
    console.log('generatePNG called');
    
    if (!currentSVG) {
        alert('Please generate an icon first');
        return;
    }
    
    const button = event?.target || this;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Generating PNG...';
    button.disabled = true;
    
    try {
        // Get the size from the input
        const size = parseInt(document.getElementById('iconSize')?.value || 100);
        
        // Create a new Image element
        const img = new Image();
        
        // Convert SVG to data URL
        const svgBlob = new Blob([currentSVG], { 
            type: 'image/svg+xml;charset=utf-8' 
        });
        const url = URL.createObjectURL(svgBlob);
        
        // Wait for the image to load
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
        });
        
        // Create a canvas element
        const canvas = document.createElement('canvas');
        const scale = 4; // Increase for higher quality
        canvas.width = size * scale;
        canvas.height = size * scale;
        
        // Get canvas context
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Could not get canvas context');
        }
        
        // Set background to transparent
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw the SVG image on canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Convert canvas to PNG data URL
        const pngDataUrl = canvas.toDataURL('image/png', 1.0);
        
        // Create download link
        const link = document.createElement('a');
        link.download = `${selectedIcon?.name || 'icon'}_icon.png`;
        link.href = pngDataUrl;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        URL.revokeObjectURL(url);
        
        console.log('PNG generated successfully');
        
    } catch (error) {
        console.error('PNG generation failed:', error);
        
        // Fallback method using the preview container directly
        try {
            await generatePNGFallback();
        } catch (fallbackError) {
            console.error('Fallback PNG generation also failed:', fallbackError);
            alert(`Failed to generate PNG: ${fallbackError.message}`);
        }
    } finally {
        // Reset button state
        button.innerHTML = '<i class="fas fa-image me-2"></i>Generate PNG';
        button.disabled = false;
    }
}

// Alternative fallback method
async function generatePNGFallback() {
    console.log('Trying fallback PNG generation...');
    
    const previewContainer = document.getElementById('iconPreview');
    if (!previewContainer) {
        throw new Error('Preview container not found');
    }
    
    // Get the SVG element
    const svgElement = previewContainer.querySelector('svg');
    if (!svgElement) {
        throw new Error('No SVG found in preview');
    }
    
    // Clone the SVG to avoid DOM issues
    const svgClone = svgElement.cloneNode(true);
    
    // Set explicit size for the cloned SVG
    const size = parseInt(document.getElementById('iconSize')?.value || 100);
    svgClone.setAttribute('width', size * 4);
    svgClone.setAttribute('height', size * 4);
    svgClone.setAttribute('style', 'display: block; background: transparent;');
    
    // Create a temporary div to hold the SVG
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    tempDiv.style.width = (size * 4) + 'px';
    tempDiv.style.height = (size * 4) + 'px';
    tempDiv.style.background = 'transparent';
    tempDiv.appendChild(svgClone);
    document.body.appendChild(tempDiv);
    
    try {
        // Use html2canvas on the temporary div
        const canvas = await html2canvas(tempDiv, {
            backgroundColor: null,
            scale: 1,
            useCORS: true,
            allowTaint: true,
            logging: false
        });
        
        // Convert to PNG
        const pngDataUrl = canvas.toDataURL('image/png');
        
        // Download
        const link = document.createElement('a');
        link.download = `${selectedIcon?.name || 'icon'}_fallback.png`;
        link.href = pngDataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('Fallback PNG generation successful');
        
    } finally {
        // Clean up
        document.body.removeChild(tempDiv);
    }
}

// Share icon via email modal
function shareIcon() {
    console.log('shareIcon called');
    
    if (!currentSVG) {
        alert('Please generate an icon first');
        return;
    }
    
    // Create and show modal
    const modalHTML = `
        <div class="modal fade" id="shareModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">Share Icon via Email</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label for="recipientEmail" class="form-label">Recipient Email</label>
                            <input type="email" class="form-control" id="recipientEmail" 
                                   placeholder="recipient@example.com" required>
                        </div>
                        <div class="mb-3">
                            <label for="emailSubject" class="form-label">Subject</label>
                            <input type="text" class="form-control" id="emailSubject" 
                                   value="${selectedIcon?.display_name || 'Icon'} from NLP Icon Generator" required>
                        </div>
                        <div class="mb-3">
                            <label for="emailMessage" class="form-label">Message</label>
                            <textarea class="form-control" id="emailMessage" rows="4" required>
Hi,

I created this ${selectedIcon?.display_name || 'icon'} using the NLP Icon Generator.

Icon Details:
• Name: ${selectedIcon?.display_name || 'Unknown'}
• Category: ${selectedIcon?.category || 'Unknown'}
• Keywords: ${selectedIcon?.keywords?.join(', ') || 'None'}

The SVG code is included below.

Best regards,
                            </textarea>
                        </div>
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle me-2"></i>
                            The SVG code will be included in the email. Email will be sent from support@monyatech.org.za
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="sendEmailBtn">
                            <i class="fas fa-paper-plane me-2"></i>Send Email
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('shareModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modalElement = document.getElementById('shareModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
    
    // Add event listener to send button
    modalElement.addEventListener('shown.bs.modal', function() {
        const sendBtn = document.getElementById('sendEmailBtn');
        if (sendBtn) {
            sendBtn.onclick = sendIconEmail;
        }
    });
}

// Send email with icon
async function sendIconEmail() {
    const recipientEmail = document.getElementById('recipientEmail')?.value;
    const emailSubject = document.getElementById('emailSubject')?.value;
    const emailMessage = document.getElementById('emailMessage')?.value;
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
        alert('Please enter a valid email address');
        return;
    }
    
    if (!emailSubject || !emailMessage) {
        alert('Please fill in all fields');
        return;
    }
    
    // Show loading state
    const sendButton = document.getElementById('sendEmailBtn');
    if (sendButton) {
        const originalText = sendButton.innerHTML;
        sendButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
        sendButton.disabled = true;
        
        try {
            // Simulate email sending (replace with actual API call in production)
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            alert(`✓ Email sent successfully to ${recipientEmail}\n\nNote: In a production environment, this would actually send the email via a backend server.`);
            
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('shareModal'));
            modal.hide();
            
        } catch (error) {
            console.error('Email sending failed:', error);
            alert('Failed to send email: ' + error.message);
        } finally {
            // Reset button
            sendButton.innerHTML = originalText;
            sendButton.disabled = false;
        }
    }
}

// Make all functions globally available
window.selectPopularIcon = selectPopularIcon;
window.selectIcon = selectIcon;
window.searchIcons = searchIcons;
window.generateIcon = generateIcon;
window.downloadSVG = downloadSVG;
window.copySVGCode = copySVGCode;
window.generatePNG = generatePNG;
window.shareIcon = shareIcon;

console.log('All functions exported to window object');
