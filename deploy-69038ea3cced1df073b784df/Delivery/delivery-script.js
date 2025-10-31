// Initialize Mapbox map
mapboxgl.accessToken = 'pk.eyJ1IjoiZGVtby1hY2NvdW50IiwiYSI6ImNrbmhuOHppcTBwNWgyd3BqcHVpZ2k1ZWYifQ.dlEU7S6xpKQQK3CGm6Z4ig';
const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [-74.5, 40],
    zoom: 9
});

// Add navigation controls
map.addControl(new mapboxgl.NavigationControl());

// Sample delivery locations
const deliveryLocations = [
    { id: 1, coordinates: [-74.5, 40], title: "Order #38291", status: "In Transit" },
    { id: 2, coordinates: [-74.45, 40.05], title: "Order #38295", status: "Preparing" },
    { id: 3, coordinates: [-74.55, 39.95], title: "Order #38302", status: "Delivered" }
];

// Add markers to the map
deliveryLocations.forEach(location => {
    // Create a marker element
    const el = document.createElement('div');
    el.className = 'marker';
    el.style.width = '25px';
    el.style.height = '25px';
    el.style.borderRadius = '50%';
    el.style.backgroundColor = location.status === 'Delivered' ? '#10b981' : 
                              location.status === 'In Transit' ? '#3b82f6' : '#f59e0b';
    el.style.border = '2px solid white';
    el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
    
    // Add popup
    const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML(`<h4>${location.title}</h4><p>Status: ${location.status}</p>`);
    
    // Add marker to map
    new mapboxgl.Marker(el)
        .setLngLat(location.coordinates)
        .setPopup(popup)
        .addTo(map);
});

// Initialize performance chart
const ctx = document.getElementById('performanceChart').getContext('2d');
const performanceChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Deliveries',
                data: [18, 22, 19, 24, 28, 32, 24],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            },
            {
                label: 'Avg. Delivery Time (min)',
                data: [48, 45, 42, 40, 38, 42, 40],
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                yAxisID: 'y1'
            }
        ]
    },
    options: {
        responsive: true,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Deliveries'
                }
            },
            y1: {
                beginAtZero: true,
                position: 'right',
                grid: {
                    drawOnChartArea: false,
                },
                title: {
                    display: true,
                    text: 'Minutes'
                }
            }
        },
        plugins: {
            legend: {
                position: 'top',
            }
        }
    }
});

// AI Route Optimization Simulation
document.querySelector('.optimize-btn').addEventListener('click', function() {
    // Simulate optimization process
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Optimizing...';
    this.disabled = true;
    
    setTimeout(() => {
        // Update stats with "optimized" values
        document.querySelectorAll('.opt-stat p')[0].textContent = '15%';
        document.querySelectorAll('.opt-stat p')[1].textContent = '22%';
        document.querySelectorAll('.opt-stat p')[2].textContent = '+3.1';
        
        // Show success message
        const suggestion = document.querySelector('.optimization-suggestion');
        suggestion.innerHTML = `
            <h4><i class="fas fa-check-circle"></i> Optimization Complete</h4>
            <p>Routes have been optimized for maximum efficiency. 3 delivery routes consolidated, saving 42 minutes total delivery time.</p>
            <button class="apply-suggestion">View Optimized Routes</button>
        `;
        
        // Reset button
        this.innerHTML = '<i class="fas fa-magic"></i> Optimize Routes';
        this.disabled = false;
        
        // Show notification
        showNotification('Routes optimized successfully!');
    }, 2000);
});

// Apply suggestion button
document.querySelector('.apply-suggestion').addEventListener('click', function() {
    showNotification('Suggestion applied successfully!');
});

// Notification function
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Add styles
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = 'var(--success-color)';
    notification.style.color = 'white';
    notification.style.padding = '12px 20px';
    notification.style.borderRadius = 'var(--border-radius)';
    notification.style.boxShadow = 'var(--shadow)';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.zIndex = '9999';
    notification.style.transform = 'translateY(100px)';
    notification.style.opacity = '0';
    notification.style.transition = 'all 0.3s ease';
    
    // Show notification
    setTimeout(() => {
        notification.style.transform = 'translateY(0)';
        notification.style.opacity = '1';
    }, 100);
    
    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateY(100px)';
        notification.style.opacity = '0';
        
        // Remove from DOM after animation
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Filter select functionality
document.querySelector('.filter-select').addEventListener('change', function() {
    const value = this.value;
    const items = document.querySelectorAll('.delivery-item');
    
    items.forEach(item => {
        if (value === 'All Deliveries') {
            item.style.display = 'flex';
        } else if (value === 'Priority' && item.classList.contains('priority')) {
            item.style.display = 'flex';
        } else if (value === 'Standard' && !item.classList.contains('priority')) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
});

// Add AI-powered features
document.addEventListener('DOMContentLoaded', function() {
    // Simulate AI-powered delivery time predictions
    const deliveryTimes = document.querySelectorAll('.delivery-time');
    deliveryTimes.forEach(time => {
        const currentEta = time.textContent;
        const randomFactor = Math.random() > 0.5 ? '+' : '-';
        const randomMinutes = Math.floor(Math.random() * 5) + 1;
        
        // Add tooltip with AI prediction
        time.setAttribute('title', `AI Prediction: ${randomFactor}${randomMinutes} minutes from initial estimate`);
        time.style.cursor = 'help';
    });
});