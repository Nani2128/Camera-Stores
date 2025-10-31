/**
 * Order Processing Automation System
 * Handles automated order workflow, notifications, and delivery scheduling
 */

class OrderAutomationSystem {
    constructor() {
        this.orderQueue = [];
        this.processingStatus = {};
        this.deliverySchedule = {};
        this.notificationSystem = null;
        this.initialized = false;
        this.processingInterval = null;
    }

    async initialize() {
        try {
            console.log('Initializing Order Automation System...');
            
            // Initialize notification system
            this.notificationSystem = new NotificationSystem();
            await this.notificationSystem.initialize();
            
            // Load any pending orders from localStorage
            this.loadPendingOrders();
            
            // Start processing queue
            this.startProcessingQueue();
            
            this.initialized = true;
            console.log('Order Automation System initialized successfully');
            
            // Add order tracking UI if on order page
            if (window.location.href.includes('order') || 
                window.location.href.includes('checkout')) {
                this.addOrderTrackingUI();
            }
            
            return true;
        } catch (error) {
            console.error('Failed to initialize Order Automation System:', error);
            return false;
        }
    }
    
    loadPendingOrders() {
        const savedOrders = localStorage.getItem('pendingOrders');
        if (savedOrders) {
            this.orderQueue = JSON.parse(savedOrders);
            
            // Load processing status
            const savedStatus = localStorage.getItem('processingStatus');
            if (savedStatus) {
                this.processingStatus = JSON.parse(savedStatus);
            }
            
            // Load delivery schedule
            const savedSchedule = localStorage.getItem('deliverySchedule');
            if (savedSchedule) {
                this.deliverySchedule = JSON.parse(savedSchedule);
            }
        }
    }
    
    savePendingOrders() {
        localStorage.setItem('pendingOrders', JSON.stringify(this.orderQueue));
        localStorage.setItem('processingStatus', JSON.stringify(this.processingStatus));
        localStorage.setItem('deliverySchedule', JSON.stringify(this.deliverySchedule));
    }
    
    startProcessingQueue() {
        // Process queue every 30 seconds
        this.processingInterval = setInterval(() => {
            this.processNextOrder();
        }, 30000);
        
        // Process one immediately
        this.processNextOrder();
    }
    
    stopProcessingQueue() {
        if (this.processingInterval) {
            clearInterval(this.processingInterval);
            this.processingInterval = null;
        }
    }
    
    addOrder(orderData) {
        if (!this.initialized) return false;
        
        // Generate order ID if not provided
        if (!orderData.orderId) {
            orderData.orderId = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
        }
        
        // Add timestamp
        orderData.timestamp = Date.now();
        
        // Add to queue
        this.orderQueue.push(orderData);
        
        // Initialize processing status
        this.processingStatus[orderData.orderId] = {
            status: 'received',
            lastUpdated: Date.now(),
            steps: [
                { name: 'Order Received', completed: true, timestamp: Date.now() },
                { name: 'Payment Verification', completed: false, timestamp: null },
                { name: 'Inventory Check', completed: false, timestamp: null },
                { name: 'Order Processing', completed: false, timestamp: null },
                { name: 'Packaging', completed: false, timestamp: null },
                { name: 'Shipping', completed: false, timestamp: null },
                { name: 'Delivery', completed: false, timestamp: null }
            ]
        };
        
        // Save to localStorage
        this.savePendingOrders();
        
        // Send confirmation notification
        this.notificationSystem.sendNotification({
            type: 'order_confirmation',
            title: 'Order Received',
            message: `Your order #${orderData.orderId} has been received and is being processed.`,
            orderId: orderData.orderId
        });
        
        return orderData.orderId;
    }
    
    async processNextOrder() {
        if (!this.initialized || this.orderQueue.length === 0) return;
        
        // Get next order that needs processing
        const nextOrderIndex = this.orderQueue.findIndex(order => {
            const status = this.processingStatus[order.orderId];
            return status && status.status !== 'delivered' && status.status !== 'cancelled';
        });
        
        if (nextOrderIndex === -1) return;
        
        const order = this.orderQueue[nextOrderIndex];
        const status = this.processingStatus[order.orderId];
        
        // Process based on current status
        switch (status.status) {
            case 'received':
                await this.verifyPayment(order);
                break;
            case 'payment_verified':
                await this.checkInventory(order);
                break;
            case 'inventory_checked':
                await this.processOrder(order);
                break;
            case 'processed':
                await this.packageOrder(order);
                break;
            case 'packaged':
                await this.shipOrder(order);
                break;
            case 'shipped':
                await this.deliverOrder(order);
                break;
        }
        
        // Save updated status
        this.savePendingOrders();
        
        // Update UI if visible
        this.updateOrderTrackingUI(order.orderId);
    }
    
    async verifyPayment(order) {
        console.log(`Verifying payment for order ${order.orderId}...`);
        
        // Simulate payment verification
        await this.simulateDelay(1000);
        
        // Update status
        this.processingStatus[order.orderId].status = 'payment_verified';
        this.processingStatus[order.orderId].lastUpdated = Date.now();
        
        // Update step
        const paymentStep = this.processingStatus[order.orderId].steps.find(step => 
            step.name === 'Payment Verification');
        if (paymentStep) {
            paymentStep.completed = true;
            paymentStep.timestamp = Date.now();
        }
        
        // Send notification
        this.notificationSystem.sendNotification({
            type: 'payment_verified',
            title: 'Payment Verified',
            message: `Payment for order #${order.orderId} has been verified.`,
            orderId: order.orderId
        });
        
        console.log(`Payment verified for order ${order.orderId}`);
    }
    
    async checkInventory(order) {
        console.log(`Checking inventory for order ${order.orderId}...`);
        
        // Simulate inventory check
        await this.simulateDelay(1500);
        
        // Update status
        this.processingStatus[order.orderId].status = 'inventory_checked';
        this.processingStatus[order.orderId].lastUpdated = Date.now();
        
        // Update step
        const inventoryStep = this.processingStatus[order.orderId].steps.find(step => 
            step.name === 'Inventory Check');
        if (inventoryStep) {
            inventoryStep.completed = true;
            inventoryStep.timestamp = Date.now();
        }
        
        console.log(`Inventory checked for order ${order.orderId}`);
    }
    
    async processOrder(order) {
        console.log(`Processing order ${order.orderId}...`);
        
        // Simulate order processing
        await this.simulateDelay(2000);
        
        // Update status
        this.processingStatus[order.orderId].status = 'processed';
        this.processingStatus[order.orderId].lastUpdated = Date.now();
        
        // Update step
        const processingStep = this.processingStatus[order.orderId].steps.find(step => 
            step.name === 'Order Processing');
        if (processingStep) {
            processingStep.completed = true;
            processingStep.timestamp = Date.now();
        }
        
        // Send notification
        this.notificationSystem.sendNotification({
            type: 'order_processed',
            title: 'Order Processed',
            message: `Your order #${order.orderId} has been processed and is being prepared for shipping.`,
            orderId: order.orderId
        });
        
        console.log(`Order ${order.orderId} processed`);
    }
    
    async packageOrder(order) {
        console.log(`Packaging order ${order.orderId}...`);
        
        // Simulate packaging
        await this.simulateDelay(2500);
        
        // Update status
        this.processingStatus[order.orderId].status = 'packaged';
        this.processingStatus[order.orderId].lastUpdated = Date.now();
        
        // Update step
        const packagingStep = this.processingStatus[order.orderId].steps.find(step => 
            step.name === 'Packaging');
        if (packagingStep) {
            packagingStep.completed = true;
            packagingStep.timestamp = Date.now();
        }
        
        console.log(`Order ${order.orderId} packaged`);
    }
    
    async shipOrder(order) {
        console.log(`Shipping order ${order.orderId}...`);
        
        // Simulate shipping
        await this.simulateDelay(1800);
        
        // Generate tracking number
        const trackingNumber = 'TRK-' + Math.floor(Math.random() * 1000000000);
        
        // Schedule delivery
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + Math.floor(Math.random() * 3) + 1);
        
        this.deliverySchedule[order.orderId] = {
            trackingNumber,
            estimatedDelivery: deliveryDate.getTime(),
            carrier: this.getRandomCarrier(),
            currentLocation: 'Distribution Center'
        };
        
        // Update status
        this.processingStatus[order.orderId].status = 'shipped';
        this.processingStatus[order.orderId].lastUpdated = Date.now();
        
        // Update step
        const shippingStep = this.processingStatus[order.orderId].steps.find(step => 
            step.name === 'Shipping');
        if (shippingStep) {
            shippingStep.completed = true;
            shippingStep.timestamp = Date.now();
        }
        
        // Send notification
        this.notificationSystem.sendNotification({
            type: 'order_shipped',
            title: 'Order Shipped',
            message: `Your order #${order.orderId} has been shipped! Tracking number: ${trackingNumber}`,
            orderId: order.orderId,
            trackingNumber,
            estimatedDelivery: deliveryDate.toLocaleDateString()
        });
        
        console.log(`Order ${order.orderId} shipped with tracking number ${trackingNumber}`);
    }
    
    async deliverOrder(order) {
        console.log(`Delivering order ${order.orderId}...`);
        
        // Simulate delivery
        await this.simulateDelay(3000);
        
        // Update status
        this.processingStatus[order.orderId].status = 'delivered';
        this.processingStatus[order.orderId].lastUpdated = Date.now();
        
        // Update step
        const deliveryStep = this.processingStatus[order.orderId].steps.find(step => 
            step.name === 'Delivery');
        if (deliveryStep) {
            deliveryStep.completed = true;
            deliveryStep.timestamp = Date.now();
        }
        
        // Send notification
        this.notificationSystem.sendNotification({
            type: 'order_delivered',
            title: 'Order Delivered',
            message: `Your order #${order.orderId} has been delivered! Thank you for shopping with us.`,
            orderId: order.orderId
        });
        
        console.log(`Order ${order.orderId} delivered`);
    }
    
    cancelOrder(orderId) {
        if (!this.initialized || !this.processingStatus[orderId]) return false;
        
        // Can only cancel if not yet shipped
        const status = this.processingStatus[orderId].status;
        if (status === 'shipped' || status === 'delivered') {
            return false;
        }
        
        // Update status
        this.processingStatus[orderId].status = 'cancelled';
        this.processingStatus[orderId].lastUpdated = Date.now();
        
        // Send notification
        this.notificationSystem.sendNotification({
            type: 'order_cancelled',
            title: 'Order Cancelled',
            message: `Your order #${orderId} has been cancelled.`,
            orderId
        });
        
        // Save to localStorage
        this.savePendingOrders();
        
        // Update UI if visible
        this.updateOrderTrackingUI(orderId);
        
        return true;
    }
    
    getOrderStatus(orderId) {
        if (!this.initialized || !this.processingStatus[orderId]) return null;
        
        const status = this.processingStatus[orderId];
        const delivery = this.deliverySchedule[orderId] || null;
        
        return {
            orderId,
            status: status.status,
            lastUpdated: status.lastUpdated,
            steps: status.steps,
            delivery
        };
    }
    
    getRandomCarrier() {
        const carriers = ['FedEx', 'UPS', 'USPS', 'DHL'];
        return carriers[Math.floor(Math.random() * carriers.length)];
    }
    
    async simulateDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    addOrderTrackingUI() {
        // Check if we're on an order confirmation or tracking page
        const orderIdParam = new URLSearchParams(window.location.search).get('orderId');
        if (!orderIdParam) return;
        
        // Get order status
        const orderStatus = this.getOrderStatus(orderIdParam);
        if (!orderStatus) return;
        
        // Create tracking UI
        const trackingSection = document.createElement('section');
        trackingSection.className = 'order-tracking-section';
        trackingSection.id = 'order-tracking-section';
        
        this.renderOrderTrackingUI(trackingSection, orderStatus);
        
        // Add to page
        const mainContent = document.querySelector('main') || document.body;
        mainContent.appendChild(trackingSection);
    }
    
    renderOrderTrackingUI(container, orderStatus) {
        // Calculate progress percentage
        const completedSteps = orderStatus.steps.filter(step => step.completed).length;
        const totalSteps = orderStatus.steps.length;
        const progressPercentage = Math.round((completedSteps / totalSteps) * 100);
        
        // Format last updated time
        const lastUpdated = new Date(orderStatus.lastUpdated).toLocaleString();
        
        // Create HTML
        container.innerHTML = `
            <div class="tracking-container">
                <div class="tracking-header">
                    <h2>Order #${orderStatus.orderId}</h2>
                    <span class="status-badge ${orderStatus.status}">${this.formatStatus(orderStatus.status)}</span>
                </div>
                
                <div class="tracking-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercentage}%"></div>
                    </div>
                    <div class="progress-text">${progressPercentage}% Complete</div>
                </div>
                
                <div class="tracking-steps">
                    ${orderStatus.steps.map(step => `
                        <div class="tracking-step ${step.completed ? 'completed' : ''}">
                            <div class="step-icon">
                                ${step.completed ? '<i class="fas fa-check-circle"></i>' : '<i class="far fa-circle"></i>'}
                            </div>
                            <div class="step-content">
                                <div class="step-name">${step.name}</div>
                                ${step.completed ? `<div class="step-time">${new Date(step.timestamp).toLocaleString()}</div>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                ${orderStatus.delivery ? `
                    <div class="delivery-info">
                        <h3>Shipping Information</h3>
                        <div class="delivery-details">
                            <div class="detail-row">
                                <span class="detail-label">Carrier:</span>
                                <span class="detail-value">${orderStatus.delivery.carrier}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Tracking Number:</span>
                                <span class="detail-value">${orderStatus.delivery.trackingNumber}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Estimated Delivery:</span>
                                <span class="detail-value">${new Date(orderStatus.delivery.estimatedDelivery).toLocaleDateString()}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Current Location:</span>
                                <span class="detail-value">${orderStatus.delivery.currentLocation}</span>
                            </div>
                        </div>
                    </div>
                ` : ''}
                
                <div class="tracking-footer">
                    <div class="last-updated">Last updated: ${lastUpdated}</div>
                    ${orderStatus.status !== 'cancelled' && orderStatus.status !== 'delivered' && orderStatus.status !== 'shipped' ? `
                        <button id="cancel-order-btn" class="cancel-order-btn">Cancel Order</button>
                    ` : ''}
                </div>
            </div>
        `;
        
        // Add event listener for cancel button
        const cancelButton = container.querySelector('#cancel-order-btn');
        if (cancelButton) {
            cancelButton.addEventListener('click', () => {
                if (confirm('Are you sure you want to cancel this order?')) {
                    this.cancelOrder(orderStatus.orderId);
                }
            });
        }
    }
    
    updateOrderTrackingUI(orderId) {
        const trackingSection = document.getElementById('order-tracking-section');
        if (!trackingSection) return;
        
        const orderStatus = this.getOrderStatus(orderId);
        if (!orderStatus) return;
        
        this.renderOrderTrackingUI(trackingSection, orderStatus);
    }
    
    formatStatus(status) {
        switch (status) {
            case 'received': return 'Order Received';
            case 'payment_verified': return 'Payment Verified';
            case 'inventory_checked': return 'Inventory Checked';
            case 'processed': return 'Processing Complete';
            case 'packaged': return 'Packaged';
            case 'shipped': return 'Shipped';
            case 'delivered': return 'Delivered';
            case 'cancelled': return 'Cancelled';
            default: return status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ');
        }
    }
}

class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.hasPermission = false;
    }
    
    async initialize() {
        // Check if browser supports notifications
        if (!('Notification' in window)) {
            console.log('This browser does not support notifications');
            return false;
        }
        
        // Check permission
        if (Notification.permission === 'granted') {
            this.hasPermission = true;
        } else if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            this.hasPermission = permission === 'granted';
        }
        
        // Load saved notifications
        this.loadNotifications();
        
        // Add notification UI if on any page
        this.addNotificationUI();
        
        return this.hasPermission;
    }
    
    loadNotifications() {
        const savedNotifications = localStorage.getItem('notifications');
        if (savedNotifications) {
            this.notifications = JSON.parse(savedNotifications);
        }
    }
    
    saveNotifications() {
        localStorage.setItem('notifications', JSON.stringify(this.notifications));
    }
    
    sendNotification(notification) {
        // Add timestamp if not provided
        if (!notification.timestamp) {
            notification.timestamp = Date.now();
        }
        
        // Add to notifications list
        this.notifications.unshift(notification);
        
        // Keep only last 50 notifications
        if (this.notifications.length > 50) {
            this.notifications.pop();
        }
        
        // Save to localStorage
        this.saveNotifications();
        
        // Show browser notification if permission granted
        if (this.hasPermission) {
            const browserNotification = new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.ico'
            });
            
            browserNotification.onclick = () => {
                // Navigate to order page if orderId provided
                if (notification.orderId) {
                    window.location.href = `/order.html?orderId=${notification.orderId}`;
                }
            };
        }
        
        // Update notification UI if visible
        this.updateNotificationUI();
    }
    
    addNotificationUI() {
        // Create notification bell in header
        const header = document.querySelector('header');
        if (!header) return;
        
        // Check if notification bell already exists
        if (document.getElementById('notification-bell')) return;
        
        // Create notification bell
        const notificationBell = document.createElement('div');
        notificationBell.className = 'notification-bell';
        notificationBell.id = 'notification-bell';
        notificationBell.innerHTML = `
            <i class="fas fa-bell"></i>
            <span class="notification-count">${this.getUnreadCount()}</span>
        `;
        
        // Add to header
        const navActions = header.querySelector('.nav-actions') || 
                         header.querySelector('.header-actions') ||
                         header;
        navActions.appendChild(notificationBell);
        
        // Create notification panel
        const notificationPanel = document.createElement('div');
        notificationPanel.className = 'notification-panel';
        notificationPanel.id = 'notification-panel';
        notificationPanel.style.display = 'none';
        
        // Add notification content
        this.renderNotificationPanel(notificationPanel);
        
        // Add to body
        document.body.appendChild(notificationPanel);
        
        // Add event listeners
        notificationBell.addEventListener('click', (e) => {
            e.stopPropagation();
            const panel = document.getElementById('notification-panel');
            if (panel.style.display === 'none') {
                panel.style.display = 'block';
                this.markAllAsRead();
            } else {
                panel.style.display = 'none';
            }
        });
        
        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            const panel = document.getElementById('notification-panel');
            if (panel && panel.style.display === 'block' && !panel.contains(e.target)) {
                panel.style.display = 'none';
            }
        });
    }
    
    renderNotificationPanel(panel) {
        // Create HTML
        panel.innerHTML = `
            <div class="notification-header">
                <h3>Notifications</h3>
                <button class="clear-all-btn">Clear All</button>
            </div>
            <div class="notification-list">
                ${this.notifications.length > 0 ? this.notifications.map(notification => `
                    <div class="notification-item ${notification.read ? '' : 'unread'}" data-id="${notification.timestamp}">
                        <div class="notification-icon">
                            ${this.getNotificationIcon(notification.type)}
                        </div>
                        <div class="notification-content">
                            <div class="notification-title">${notification.title}</div>
                            <div class="notification-message">${notification.message}</div>
                            <div class="notification-time">${this.formatTime(notification.timestamp)}</div>
                        </div>
                    </div>
                `).join('') : `
                    <div class="no-notifications">
                        <i class="fas fa-bell-slash"></i>
                        <p>No notifications</p>
                    </div>
                `}
            </div>
        `;
        
        // Add event listeners
        const clearAllBtn = panel.querySelector('.clear-all-btn');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                this.clearAllNotifications();
            });
        }
        
        // Add click event to notification items
        const notificationItems = panel.querySelectorAll('.notification-item');
        notificationItems.forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.getAttribute('data-id'));
                const notification = this.notifications.find(n => n.timestamp === id);
                
                if (notification && notification.orderId) {
                    window.location.href = `/order.html?orderId=${notification.orderId}`;
                }
                
                // Mark as read
                this.markAsRead(id);
            });
        });
    }
    
    updateNotificationUI() {
        // Update notification count
        const countElement = document.querySelector('.notification-count');
        if (countElement) {
            countElement.textContent = this.getUnreadCount();
        }
        
        // Update notification panel if visible
        const panel = document.getElementById('notification-panel');
        if (panel) {
            this.renderNotificationPanel(panel);
        }
    }
    
    getUnreadCount() {
        return this.notifications.filter(notification => !notification.read).length;
    }
    
    markAsRead(id) {
        const notification = this.notifications.find(n => n.timestamp === id);
        if (notification) {
            notification.read = true;
            this.saveNotifications();
            this.updateNotificationUI();
        }
    }
    
    markAllAsRead() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.saveNotifications();
        this.updateNotificationUI();
    }
    
    clearAllNotifications() {
        this.notifications = [];
        this.saveNotifications();
        this.updateNotificationUI();
    }
    
    getNotificationIcon(type) {
        switch (type) {
            case 'order_confirmation': return '<i class="fas fa-shopping-cart"></i>';
            case 'payment_verified': return '<i class="fas fa-credit-card"></i>';
            case 'order_processed': return '<i class="fas fa-cogs"></i>';
            case 'order_shipped': return '<i class="fas fa-shipping-fast"></i>';
            case 'order_delivered': return '<i class="fas fa-check-circle"></i>';
            case 'order_cancelled': return '<i class="fas fa-times-circle"></i>';
            default: return '<i class="fas fa-bell"></i>';
        }
    }
    
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffSec = Math.round(diffMs / 1000);
        const diffMin = Math.round(diffSec / 60);
        const diffHour = Math.round(diffMin / 60);
        const diffDay = Math.round(diffHour / 24);
        
        if (diffSec < 60) {
            return 'Just now';
        } else if (diffMin < 60) {
            return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
        } else if (diffHour < 24) {
            return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
        } else if (diffDay < 7) {
            return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
}

// Initialize Order Automation System when page loads
document.addEventListener('DOMContentLoaded', async () => {
    const orderSystem = new OrderAutomationSystem();
    await orderSystem.initialize();
    
    // Make available globally
    window.orderAutomation = orderSystem;
    
    // Add to checkout form if on checkout page
    if (window.location.href.includes('checkout')) {
        const checkoutForm = document.querySelector('form.checkout-form');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                // Get form data
                const formData = new FormData(checkoutForm);
                const orderData = {
                    customer: {
                        name: formData.get('name'),
                        email: formData.get('email'),
                        address: formData.get('address'),
                        city: formData.get('city'),
                        state: formData.get('state'),
                        zip: formData.get('zip')
                    },
                    items: JSON.parse(localStorage.getItem('cart') || '[]'),
                    total: parseFloat(localStorage.getItem('cartTotal') || '0'),
                    paymentMethod: formData.get('payment-method')
                };
                
                // Add to order system
                const orderId = orderSystem.addOrder(orderData);
                
                // Redirect to order confirmation
                window.location.href = `/order.html?orderId=${orderId}`;
            });
        }
    }
});