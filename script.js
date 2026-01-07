// Mecca coordinates
const MECCA_LAT = 21.4225;
const MECCA_LNG = 39.8262;

// Global variables
let map;
let userMarker;
let qiblaLine;
let currentUserLocation = null;

// Solar events when sun is directly above Kaaba (2025)
const SOLAR_EVENTS = [
    {
        date: new Date('2025-05-27T09:18:00Z'), // 12:18 PM SAST = 09:18 UTC
        name: 'May 27, 2025 - 12:18 PM SAST'
    },
    {
        date: new Date('2025-07-15T09:27:00Z'), // 12:27 PM SAST = 09:27 UTC
        name: 'July 15, 2025 - 12:27 PM SAST'
    }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    setupEventListeners();
    updateSolarInfo();
    
    // Update solar info every minute
    setInterval(updateSolarInfo, 60000);
});

// Initialize Leaflet map
function initializeMap() {
    map = L.map('map').setView([MECCA_LAT, MECCA_LNG], 6);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Add Mecca marker
    const meccaMarker = L.marker([MECCA_LAT, MECCA_LNG])
        .addTo(map)
        .bindPopup('🕌 Mecca (Kaaba)')
        .openPopup();
    
    // Handle map clicks
    map.on('click', function(e) {
        setUserLocation(e.latlng.lat, e.latlng.lng);
    });
}

// Setup event listeners
function setupEventListeners() {
    // GPS location button
    document.getElementById('use-gps').addEventListener('click', function() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    setUserLocation(lat, lng);
                    map.setView([lat, lng], 13);
                },
                function(error) {
                    alert('Error getting your location: ' + error.message);
                }
            );
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    });
    
    // Coordinates form
    document.getElementById('calculate-coords').addEventListener('click', function() {
        const lat = parseFloat(document.getElementById('latitude').value);
        const lng = parseFloat(document.getElementById('longitude').value);
        
        if (isNaN(lat) || isNaN(lng)) {
            alert('Please enter valid coordinates');
            return;
        }
        
        setUserLocation(lat, lng);
    });
    
    // Address search
    document.getElementById('search-address').addEventListener('click', function() {
        const address = document.getElementById('address').value.trim();
        if (!address) {
            alert('Please enter an address');
            return;
        }
        
        geocodeAddress(address);
    });
    
    // Floor plan upload
    document.getElementById('floorplan-upload').addEventListener('change', handleFloorPlanUpload);
    
    // Floor plan GPS button
    document.getElementById('use-gps-floorplan').addEventListener('click', function() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    document.getElementById('plan-latitude').value = lat;
                    document.getElementById('plan-longitude').value = lng;
                },
                function(error) {
                    alert('Error getting your location: ' + error.message);
                }
            );
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    });
    
    // Floor plan overlay
    document.getElementById('overlay-direction').addEventListener('click', function() {
        const lat = parseFloat(document.getElementById('plan-latitude').value);
        const lng = parseFloat(document.getElementById('plan-longitude').value);
        
        if (isNaN(lat) || isNaN(lng)) {
            alert('Please enter valid coordinates for your location');
            return;
        }
        
        overlayQiblaOnFloorPlan(lat, lng);
    });
    
    // Download floor plan with arrow
    document.getElementById('download-floorplan').addEventListener('click', downloadFloorPlanWithArrow);
}

// Set user location and calculate Qibla
function setUserLocation(lat, lng) {
    currentUserLocation = { lat, lng };
    
    // Remove existing marker and line
    if (userMarker) {
        map.removeLayer(userMarker);
    }
    if (qiblaLine) {
        map.removeLayer(qiblaLine);
    }
    
    // Add user marker
    userMarker = L.marker([lat, lng])
        .addTo(map)
        .bindPopup('📍 Your Location');
    
    // Draw great circle line to Mecca
    const greatCirclePath = calculateGreatCirclePath(lat, lng, MECCA_LAT, MECCA_LNG);
    qiblaLine = L.polyline(greatCirclePath, {
        color: 'red',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 10'
    }).addTo(map);
    
    // Calculate and display direction
    const direction = calculateQiblaDirection(lat, lng);
    displayResults(direction);
    
    // Fit map to show both points
    const group = new L.featureGroup([userMarker, L.marker([MECCA_LAT, MECCA_LNG])]);
    map.fitBounds(group.getBounds().pad(0.1));
}

// Calculate Qibla direction using great circle bearing
function calculateQiblaDirection(userLat, userLng) {
    const lat1 = toRadians(userLat);
    const lat2 = toRadians(MECCA_LAT);
    const deltaLng = toRadians(MECCA_LNG - userLng);
    
    const y = Math.sin(deltaLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLng);
    
    let bearing = Math.atan2(y, x);
    bearing = toDegrees(bearing);
    bearing = (bearing + 360) % 360; // Normalize to 0-360
    
    const distance = calculateDistance(userLat, userLng, MECCA_LAT, MECCA_LNG);
    
    return {
        degrees: Math.round(bearing * 100) / 100,
        bearing: degreesToCompass(bearing),
        distance: Math.round(distance)
    };
}

// Calculate great circle path points for accurate visualization
function calculateGreatCirclePath(lat1, lng1, lat2, lng2, numPoints = 100) {
    const path = [];
    const lat1Rad = toRadians(lat1);
    const lng1Rad = toRadians(lng1);
    const lat2Rad = toRadians(lat2);
    const lng2Rad = toRadians(lng2);
    
    const d = 2 * Math.asin(Math.sqrt(
        Math.pow(Math.sin((lat1Rad - lat2Rad) / 2), 2) +
        Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.pow(Math.sin((lng1Rad - lng2Rad) / 2), 2)
    ));
    
    for (let i = 0; i <= numPoints; i++) {
        const f = i / numPoints;
        const a = Math.sin((1 - f) * d) / Math.sin(d);
        const b = Math.sin(f * d) / Math.sin(d);
        
        const x = a * Math.cos(lat1Rad) * Math.cos(lng1Rad) + b * Math.cos(lat2Rad) * Math.cos(lng2Rad);
        const y = a * Math.cos(lat1Rad) * Math.sin(lng1Rad) + b * Math.cos(lat2Rad) * Math.sin(lng2Rad);
        const z = a * Math.sin(lat1Rad) + b * Math.sin(lat2Rad);
        
        const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
        const lng = Math.atan2(y, x);
        
        path.push([toDegrees(lat), toDegrees(lng)]);
    }
    
    return path;
}

// Calculate distance using Haversine formula
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRadians(lat2 - lat1);
    const dLng = toRadians(lng2 - lng1);
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(toRadians(lat1)) * Math.cos(lat2) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Convert degrees to compass bearing
function degreesToCompass(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
}

// Display calculation results
function displayResults(direction) {
    document.getElementById('direction-degrees').textContent = direction.degrees;
    document.getElementById('direction-bearing').textContent = direction.bearing;
    document.getElementById('distance').textContent = direction.distance.toLocaleString();
    
    // Rotate arrow
    const arrow = document.getElementById('qibla-arrow');
    arrow.style.transform = `rotate(${direction.degrees}deg)`;
    
    // Show results
    document.getElementById('results').classList.remove('hidden');
}

// Geocode address using Nominatim API
async function geocodeAddress(address) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
        const data = await response.json();
        
        if (data.length === 0) {
            alert('Address not found. Please try a different address.');
            return;
        }
        
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        
        setUserLocation(lat, lng);
        map.setView([lat, lng], 13);
        
        // Switch to map tab to show result
        showTab('map-tab');
        
    } catch (error) {
        alert('Error searching for address. Please try again.');
        console.error('Geocoding error:', error);
    }
}

// Handle floor plan upload
function handleFloorPlanUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const container = document.getElementById('floorplan-container');
        container.innerHTML = `
            <div class="floorplan-wrapper">
                <img src="${e.target.result}" alt="Floor Plan" class="floorplan-image" id="floorplan-image">
            </div>
        `;
    };
    reader.readAsDataURL(file);
}

// Overlay Qibla direction on floor plan
function overlayQiblaOnFloorPlan(lat, lng) {
    const floorplanImage = document.getElementById('floorplan-image');
    if (!floorplanImage) {
        alert('Please upload a floor plan first');
        return;
    }
    
    const direction = calculateQiblaDirection(lat, lng);
    const wrapper = floorplanImage.parentElement;
    
    // Remove existing overlay
    const existingOverlay = wrapper.querySelector('.qibla-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }
    
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'qibla-overlay';
    overlay.innerHTML = `
        <div class="qibla-line"></div>
        <div style="text-align: center; margin-top: 10px; color: #dc3545; font-weight: bold;">
            Qibla Direction: ${direction.degrees}° (${direction.bearing})
        </div>
    `;
    
    // Position and rotate overlay
    // The qibla-line is horizontal by default (pointing East = 90°)
    // CSS rotation: 0° = North (up), clockwise positive
    // We need to subtract 90° because the line starts pointing East
    const rotationAngle = direction.degrees - 90;
    overlay.style.transform = `translate(-50%, -50%) rotate(${rotationAngle}deg)`;
    
    wrapper.appendChild(overlay);
    
    // Show results
    displayResults(direction);
    
    // Show download button
    document.getElementById('download-floorplan').classList.remove('hidden');
}

// Download floor plan with arrow overlay
function downloadFloorPlanWithArrow() {
    const floorplanImage = document.getElementById('floorplan-image');
    const wrapper = floorplanImage.parentElement;
    
    if (!floorplanImage || !wrapper.querySelector('.qibla-overlay')) {
        alert('Please overlay the Qibla direction first');
        return;
    }
    
    // Load the image to get its natural dimensions
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
        // Create a canvas with the natural image dimensions
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Draw the floor plan image at full resolution
        ctx.drawImage(img, 0, 0);
        
        // Get the direction from the results
        const directionDegrees = parseFloat(document.getElementById('direction-degrees').textContent);
        const directionBearing = document.getElementById('direction-bearing').textContent;
        
        // Calculate center position
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Draw the arrow line
        // Use the same rotation as the web display: direction.degrees - 90
        // because the line starts pointing East (90°) in CSS
        const rotationAngle = directionDegrees - 90;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(rotationAngle * Math.PI / 180);
        
        // Draw line
        ctx.strokeStyle = '#dc3545';
        ctx.lineWidth = Math.max(4, canvas.width / 200); // Scale line width with image
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-canvas.width / 3, 0);
        ctx.lineTo(canvas.width / 3, 0);
        ctx.stroke();
        
        // Draw arrow head
        const arrowSize = canvas.width / 30;
        ctx.fillStyle = '#dc3545';
        ctx.beginPath();
        ctx.moveTo(canvas.width / 3, 0);
        ctx.lineTo(canvas.width / 3 - arrowSize, -arrowSize / 2);
        ctx.lineTo(canvas.width / 3 - arrowSize, arrowSize / 2);
        ctx.closePath();
        ctx.fill();
        
        // Draw mosque emoji at the end
        ctx.font = `bold ${Math.max(24, canvas.width / 20)}px Arial`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText('🕌', canvas.width / 3 + arrowSize, 0);
        
        ctx.restore();
        
        // Draw direction text at bottom
        ctx.fillStyle = '#dc3545';
        ctx.font = `bold ${Math.max(16, canvas.width / 40)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`Qibla: ${directionDegrees}° (${directionBearing})`, centerX, canvas.height - 20);
        
        // Convert canvas to blob and download
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `floorplan-qibla-${new Date().getTime()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        });
    };
    
    img.src = floorplanImage.src;
}

// Tab switching functionality
function showTab(tabId) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Show selected tab
    document.getElementById(tabId).classList.add('active');
    
    // Add active class to corresponding button
    const tabName = tabId.split('-')[0];
    const activeButton = Array.from(tabButtons).find(button => {
        const buttonText = button.textContent.toLowerCase();
        return buttonText.includes(tabName) || 
               (tabName === 'solar' && buttonText.includes('shadow'));
    });
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Resize map if map tab is shown
    if (tabId === 'map-tab' && map) {
        setTimeout(() => map.invalidateSize(), 100);
    }
}

// Utility functions
function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

function toDegrees(radians) {
    return radians * (180 / Math.PI);
}

// Update solar shadow information
function updateSolarInfo() {
    const now = new Date();
    const currentTimeElement = document.getElementById('current-time');
    const nextEventElement = document.getElementById('next-event');
    const shadowStatusElement = document.getElementById('shadow-status');
    
    if (!currentTimeElement) return; // Element not loaded yet
    
    // Display current time
    currentTimeElement.textContent = `Current UTC Time: ${now.toUTCString()}`;
    
    // Find next event and check if we're currently in a shadow event
    let nextEvent = null;
    let isActiveEvent = false;
    const tolerance = 5 * 60 * 1000; // 5 minutes tolerance
    
    for (const event of SOLAR_EVENTS) {
        const timeDiff = event.date.getTime() - now.getTime();
        
        // Check if we're within 5 minutes of the event
        if (Math.abs(timeDiff) <= tolerance) {
            isActiveEvent = true;
            shadowStatusElement.textContent = '🌞 ACTIVE: Shadows are pointing toward Mecca right now!';
            shadowStatusElement.className = 'shadow-status active';
            break;
        }
        
        // Find next future event
        if (timeDiff > 0 && (!nextEvent || timeDiff < (nextEvent.date.getTime() - now.getTime()))) {
            nextEvent = event;
        }
    }
    
    if (!isActiveEvent) {
        if (nextEvent) {
            const timeUntil = nextEvent.date.getTime() - now.getTime();
            const days = Math.floor(timeUntil / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeUntil % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));
            
            nextEventElement.textContent = `Next Event: ${nextEvent.name}`;
            shadowStatusElement.textContent = `⏰ Next shadow event in: ${days} days, ${hours} hours, ${minutes} minutes`;
            shadowStatusElement.className = 'shadow-status upcoming';
        } else {
            // All events for this year have passed
            nextEventElement.textContent = 'Next events will be in 2026 (dates to be calculated)';
            shadowStatusElement.textContent = '📅 All 2025 shadow events have passed';
            shadowStatusElement.className = 'shadow-status past';
        }
    }
}

// Make showTab globally available
window.showTab = showTab;