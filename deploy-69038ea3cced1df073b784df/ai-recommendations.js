/**
 * AI-Powered Product Recommendations System
 * Uses TensorFlow.js for image recognition and collaborative filtering
 */

class AIRecommendationEngine {
    constructor() {
        this.model = null;
        this.userPreferences = {};
        this.productDatabase = {};
        this.initialized = false;
        this.similarityThreshold = 0.7;
    }

    async initialize() {
        try {
            // Load MobileNet model for image recognition
            console.log('Loading AI recommendation model...');
            this.model = await mobilenet.load();
            
            // Load user preferences from localStorage or create new
            this.loadUserPreferences();
            
            // Load product database
            await this.loadProductDatabase();
            
            this.initialized = true;
            console.log('AI recommendation engine initialized successfully');
            
            // Add recommendation widgets to the page
            this.addRecommendationWidgets();
            
            return true;
        } catch (error) {
            console.error('Failed to initialize AI recommendation engine:', error);
            return false;
        }
    }
    
    loadUserPreferences() {
        const savedPreferences = localStorage.getItem('userPreferences');
        if (savedPreferences) {
            this.userPreferences = JSON.parse(savedPreferences);
        } else {
            // Default preferences
            this.userPreferences = {
                viewedProducts: [],
                purchasedProducts: [],
                categoryPreferences: {},
                brandPreferences: {},
                priceRange: {
                    min: 0,
                    max: 10000
                }
            };
            this.saveUserPreferences();
        }
    }
    
    saveUserPreferences() {
        localStorage.setItem('userPreferences', JSON.stringify(this.userPreferences));
    }
    
    async loadProductDatabase() {
        // In a real app, this would be loaded from an API
        // For demo purposes, we'll use a small hardcoded database
        this.productDatabase = {
            'camera1': {
                id: 'camera1',
                name: 'Canon EOS R5',
                category: 'mirrorless',
                brand: 'Canon',
                price: 3899,
                features: ['45MP', '8K video', 'IBIS'],
                imageUrl: 'https://i.postimg.cc/QCzXYVps/canon-eos-r5.jpg',
                embedding: [0.2, 0.5, 0.3, 0.8, 0.1] // Simplified embedding vector
            },
            'camera2': {
                id: 'camera2',
                name: 'Sony A7 IV',
                category: 'mirrorless',
                brand: 'Sony',
                price: 2499,
                features: ['33MP', '4K video', 'IBIS'],
                imageUrl: 'https://i.postimg.cc/L8zxJtVs/sony-a7iv.jpg',
                embedding: [0.3, 0.6, 0.2, 0.7, 0.2]
            },
            'camera3': {
                id: 'camera3',
                name: 'Nikon Z9',
                category: 'mirrorless',
                brand: 'Nikon',
                price: 5499,
                features: ['45.7MP', '8K video', 'IBIS'],
                imageUrl: 'https://i.postimg.cc/Y0Ywc7G3/nikon-z9.jpg',
                embedding: [0.1, 0.4, 0.4, 0.9, 0.1]
            },
            'lens1': {
                id: 'lens1',
                name: 'Canon RF 24-70mm f/2.8L IS USM',
                category: 'lens',
                brand: 'Canon',
                price: 2299,
                features: ['f/2.8', 'Image Stabilization', 'USM'],
                imageUrl: 'https://i.postimg.cc/QMJVtyJJ/canon-rf-24-70.jpg',
                embedding: [0.7, 0.2, 0.5, 0.3, 0.6]
            },
            'lens2': {
                id: 'lens2',
                name: 'Sony FE 24-70mm f/2.8 GM II',
                category: 'lens',
                brand: 'Sony',
                price: 2299,
                features: ['f/2.8', 'G Master', 'XD Linear Motor'],
                imageUrl: 'https://i.postimg.cc/L8HJJvBB/sony-24-70-gm.jpg',
                embedding: [0.6, 0.3, 0.6, 0.2, 0.5]
            }
        };
    }
    
    recordProductView(productId) {
        if (!this.initialized) return;
        
        // Add to viewed products if not already there
        if (!this.userPreferences.viewedProducts.includes(productId)) {
            this.userPreferences.viewedProducts.push(productId);
            
            // Keep only last 20 viewed products
            if (this.userPreferences.viewedProducts.length > 20) {
                this.userPreferences.viewedProducts.shift();
            }
            
            // Update category preferences
            const product = this.productDatabase[productId];
            if (product) {
                const category = product.category;
                this.userPreferences.categoryPreferences[category] = 
                    (this.userPreferences.categoryPreferences[category] || 0) + 1;
                
                // Update brand preferences
                const brand = product.brand;
                this.userPreferences.brandPreferences[brand] = 
                    (this.userPreferences.brandPreferences[brand] || 0) + 1;
            }
            
            this.saveUserPreferences();
        }
    }
    
    recordPurchase(productId) {
        if (!this.initialized) return;
        
        // Add to purchased products
        if (!this.userPreferences.purchasedProducts.includes(productId)) {
            this.userPreferences.purchasedProducts.push(productId);
            
            // Update category and brand preferences with higher weight
            const product = this.productDatabase[productId];
            if (product) {
                const category = product.category;
                this.userPreferences.categoryPreferences[category] = 
                    (this.userPreferences.categoryPreferences[category] || 0) + 3;
                
                const brand = product.brand;
                this.userPreferences.brandPreferences[brand] = 
                    (this.userPreferences.brandPreferences[brand] || 0) + 3;
            }
            
            this.saveUserPreferences();
        }
    }
    
    calculateSimilarity(embedding1, embedding2) {
        // Cosine similarity (simplified)
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;
        
        for (let i = 0; i < embedding1.length; i++) {
            dotProduct += embedding1[i] * embedding2[i];
            norm1 += embedding1[i] * embedding1[i];
            norm2 += embedding2[i] * embedding2[i];
        }
        
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }
    
    getRecommendedProducts(count = 3, excludeIds = []) {
        if (!this.initialized) return [];
        
        // Get user's most viewed category and brand
        let topCategory = '';
        let maxCategoryCount = 0;
        
        for (const [category, count] of Object.entries(this.userPreferences.categoryPreferences)) {
            if (count > maxCategoryCount) {
                maxCategoryCount = count;
                topCategory = category;
            }
        }
        
        let topBrand = '';
        let maxBrandCount = 0;
        
        for (const [brand, count] of Object.entries(this.userPreferences.brandPreferences)) {
            if (count > maxBrandCount) {
                maxBrandCount = count;
                topBrand = brand;
            }
        }
        
        // Calculate scores for each product
        const scoredProducts = [];
        
        for (const [id, product] of Object.entries(this.productDatabase)) {
            if (excludeIds.includes(id)) continue;
            
            let score = 0;
            
            // Category match
            if (product.category === topCategory) {
                score += 2;
            }
            
            // Brand match
            if (product.brand === topBrand) {
                score += 1.5;
            }
            
            // Price range match
            if (product.price >= this.userPreferences.priceRange.min && 
                product.price <= this.userPreferences.priceRange.max) {
                score += 1;
            }
            
            // Content-based similarity with viewed products
            for (const viewedId of this.userPreferences.viewedProducts) {
                const viewedProduct = this.productDatabase[viewedId];
                if (viewedProduct && viewedProduct.embedding) {
                    const similarity = this.calculateSimilarity(
                        product.embedding, 
                        viewedProduct.embedding
                    );
                    
                    if (similarity > this.similarityThreshold) {
                        score += similarity;
                    }
                }
            }
            
            scoredProducts.push({
                product,
                score
            });
        }
        
        // Sort by score and return top products
        scoredProducts.sort((a, b) => b.score - a.score);
        return scoredProducts.slice(0, count).map(item => item.product);
    }
    
    async classifyProductImage(imageElement) {
        if (!this.initialized || !this.model) return null;
        
        try {
            const predictions = await this.model.classify(imageElement);
            return predictions;
        } catch (error) {
            console.error('Error classifying image:', error);
            return null;
        }
    }
    
    addRecommendationWidgets() {
        // Add recommendation section to product pages
        if (window.location.href.includes('product')) {
            this.addProductPageRecommendations();
        }
        
        // Add recommendation section to homepage
        if (window.location.href.includes('index.html') || 
            window.location.href.endsWith('/')) {
            this.addHomepageRecommendations();
        }
    }
    
    addProductPageRecommendations() {
        // Get current product ID from URL or page data
        const currentProductId = this.getCurrentProductId();
        if (!currentProductId) return;
        
        // Record view
        this.recordProductView(currentProductId);
        
        // Get recommendations
        const recommendations = this.getRecommendedProducts(3, [currentProductId]);
        
        // Create recommendation section
        const recommendationSection = document.createElement('section');
        recommendationSection.className = 'ai-recommendations';
        recommendationSection.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-robot"></i> AI Recommended Products</h2>
                <p>Based on your browsing history and preferences</p>
            </div>
            <div class="recommendation-grid">
                ${recommendations.map(product => `
                    <div class="recommendation-card">
                        <div class="recommendation-image">
                            <img src="${product.imageUrl}" alt="${product.name}">
                        </div>
                        <div class="recommendation-content">
                            <h3>${product.name}</h3>
                            <p class="recommendation-price">$${product.price.toLocaleString()}</p>
                            <div class="recommendation-features">
                                ${product.features.map(feature => `<span>${feature}</span>`).join('')}
                            </div>
                            <button class="view-product-btn" data-product-id="${product.id}">View Product</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        // Add to page
        const productContainer = document.querySelector('.product-container') || 
                               document.querySelector('.product-details') ||
                               document.querySelector('main');
        
        if (productContainer) {
            productContainer.appendChild(recommendationSection);
            
            // Add event listeners
            const viewButtons = recommendationSection.querySelectorAll('.view-product-btn');
            viewButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const productId = button.getAttribute('data-product-id');
                    // Navigate to product page
                    window.location.href = `product.html?id=${productId}`;
                });
            });
        }
    }
    
    addHomepageRecommendations() {
        // Get personalized recommendations
        const recommendations = this.getRecommendedProducts(4);
        
        if (recommendations.length === 0) return;
        
        // Create recommendation section
        const recommendationSection = document.createElement('section');
        recommendationSection.className = 'ai-recommendations-home';
        recommendationSection.innerHTML = `
            <div class="container">
                <div class="section-header">
                    <h2><i class="fas fa-magic"></i> Personalized Recommendations</h2>
                    <p>Curated just for you by our AI</p>
                </div>
                <div class="recommendation-slider">
                    ${recommendations.map(product => `
                        <div class="recommendation-slide">
                            <div class="recommendation-card">
                                <div class="recommendation-badge">AI Pick</div>
                                <div class="recommendation-image">
                                    <img src="${product.imageUrl}" alt="${product.name}">
                                </div>
                                <div class="recommendation-content">
                                    <h3>${product.name}</h3>
                                    <p class="recommendation-price">$${product.price.toLocaleString()}</p>
                                    <div class="recommendation-features">
                                        ${product.features.slice(0, 2).map(feature => `<span>${feature}</span>`).join('')}
                                    </div>
                                    <button class="view-product-btn" data-product-id="${product.id}">View Details</button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Add to page
        const featuredSection = document.querySelector('.featured-products') || 
                              document.querySelector('.hero-section') ||
                              document.querySelector('main');
        
        if (featuredSection && featuredSection.parentNode) {
            featuredSection.parentNode.insertBefore(recommendationSection, featuredSection.nextSibling);
            
            // Add event listeners
            const viewButtons = recommendationSection.querySelectorAll('.view-product-btn');
            viewButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const productId = button.getAttribute('data-product-id');
                    // Navigate to product page
                    window.location.href = `product.html?id=${productId}`;
                });
            });
        }
    }
    
    getCurrentProductId() {
        // Try to get from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        
        if (productId) return productId;
        
        // Try to get from data attribute
        const productElement = document.querySelector('[data-product-id]');
        if (productElement) {
            return productElement.getAttribute('data-product-id');
        }
        
        return null;
    }
    
    // Visual similarity search using camera
    async enableVisualSearch() {
        if (!this.initialized || !this.model) return;
        
        // Create visual search UI
        const visualSearchButton = document.createElement('button');
        visualSearchButton.className = 'visual-search-btn';
        visualSearchButton.innerHTML = '<i class="fas fa-camera"></i> Visual Search';
        
        // Add to navigation
        const navActions = document.querySelector('.nav-actions') || 
                         document.querySelector('.header-actions') ||
                         document.querySelector('header');
        
        if (navActions) {
            navActions.appendChild(visualSearchButton);
            
            // Add event listener
            visualSearchButton.addEventListener('click', () => {
                this.showVisualSearchModal();
            });
        }
    }
    
    showVisualSearchModal() {
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'visual-search-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Visual Product Search</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="camera-container">
                        <video id="camera-feed" autoplay></video>
                        <canvas id="camera-canvas" style="display: none;"></canvas>
                    </div>
                    <div class="camera-controls">
                        <button id="capture-btn"><i class="fas fa-camera"></i> Capture</button>
                    </div>
                    <div id="search-results" class="search-results"></div>
                </div>
            </div>
        `;
        
        // Add to body
        document.body.appendChild(modal);
        
        // Add event listeners
        const closeButton = modal.querySelector('.close-modal');
        closeButton.addEventListener('click', () => {
            this.stopCamera();
            document.body.removeChild(modal);
        });
        
        // Start camera
        this.startCamera();
        
        // Capture button
        const captureButton = modal.querySelector('#capture-btn');
        captureButton.addEventListener('click', () => {
            this.captureImage();
        });
    }
    
    async startCamera() {
        try {
            const video = document.getElementById('camera-feed');
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = stream;
        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Could not access camera. Please make sure you have granted camera permissions.');
        }
    }
    
    stopCamera() {
        const video = document.getElementById('camera-feed');
        if (video && video.srcObject) {
            const tracks = video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            video.srcObject = null;
        }
    }
    
    async captureImage() {
        const video = document.getElementById('camera-feed');
        const canvas = document.getElementById('camera-canvas');
        const resultsContainer = document.getElementById('search-results');
        
        if (!video || !canvas || !resultsContainer) return;
        
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw video frame to canvas
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Show loading indicator
        resultsContainer.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Analyzing image...</div>';
        
        // Classify image
        try {
            const predictions = await this.classifyProductImage(canvas);
            
            if (predictions && predictions.length > 0) {
                // Find matching products based on predictions
                const matchingProducts = this.findProductsByPredictions(predictions);
                
                // Display results
                if (matchingProducts.length > 0) {
                    resultsContainer.innerHTML = `
                        <h4>Found ${matchingProducts.length} similar products:</h4>
                        <div class="visual-search-results">
                            ${matchingProducts.map(product => `
                                <div class="search-result-item">
                                    <img src="${product.imageUrl}" alt="${product.name}">
                                    <div class="result-details">
                                        <h5>${product.name}</h5>
                                        <p>$${product.price.toLocaleString()}</p>
                                        <button class="view-result-btn" data-product-id="${product.id}">View Details</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                    
                    // Add event listeners to buttons
                    const viewButtons = resultsContainer.querySelectorAll('.view-result-btn');
                    viewButtons.forEach(button => {
                        button.addEventListener('click', () => {
                            const productId = button.getAttribute('data-product-id');
                            window.location.href = `product.html?id=${productId}`;
                        });
                    });
                } else {
                    resultsContainer.innerHTML = `
                        <div class="no-results">
                            <i class="fas fa-search"></i>
                            <p>No matching products found. Try a different angle or lighting.</p>
                        </div>
                    `;
                }
            } else {
                resultsContainer.innerHTML = `
                    <div class="no-results">
                        <i class="fas fa-exclamation-circle"></i>
                        <p>Could not analyze image. Please try again.</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error during image classification:', error);
            resultsContainer.innerHTML = `
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>An error occurred during image analysis. Please try again.</p>
                </div>
            `;
        }
    }
    
    findProductsByPredictions(predictions) {
        const matchingProducts = [];
        const threshold = 0.6; // Minimum confidence threshold
        
        // Extract keywords from predictions
        const keywords = predictions
            .filter(pred => pred.probability > threshold)
            .map(pred => pred.className.toLowerCase().split(',')[0].trim());
        
        // Find products that match the keywords
        for (const [id, product] of Object.entries(this.productDatabase)) {
            for (const keyword of keywords) {
                if (product.name.toLowerCase().includes(keyword) || 
                    product.category.toLowerCase().includes(keyword) ||
                    product.features.some(feature => feature.toLowerCase().includes(keyword))) {
                    
                    matchingProducts.push(product);
                    break;
                }
            }
        }
        
        return matchingProducts;
    }
}

// Initialize AI recommendation engine when page loads
document.addEventListener('DOMContentLoaded', async () => {
    const aiEngine = new AIRecommendationEngine();
    await aiEngine.initialize();
    
    // Enable visual search feature
    aiEngine.enableVisualSearch();
    
    // Make available globally
    window.aiRecommendations = aiEngine;
});