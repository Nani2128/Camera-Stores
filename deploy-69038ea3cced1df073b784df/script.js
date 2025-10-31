// Toggle button functionality
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-mode');
            const isDarkMode = document.body.classList.contains('dark-mode');
            localStorage.setItem('darkMode', isDarkMode);
            
            // Change icon based on mode
            const icon = themeToggle.querySelector('i');
            if (isDarkMode) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        });
        
        // Check for saved theme preference
        const savedDarkMode = localStorage.getItem('darkMode') === 'true';
        if (savedDarkMode) {
            document.body.classList.add('dark-mode');
            const icon = themeToggle.querySelector('i');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    }
}

// Initialize Mega Menu
function initMegaMenu() {
    const navItems = document.querySelectorAll('.nav-item.has-mega-menu');

    navItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            const megaMenu = item.querySelector('.mega-menu');
            if (megaMenu) megaMenu.classList.add('active');
        });

        item.addEventListener('mouseleave', () => {
            const megaMenu = item.querySelector('.mega-menu');
            if (megaMenu) megaMenu.classList.remove('active');
        });
    });

    // Initialize mega menu tabs
    const megaMenuTabs = document.querySelectorAll('.mega-menu-tab');
    megaMenuTabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();

            const tabName = this.dataset.tab;
            const megaMenu = this.closest('.mega-menu');

            // Remove active class from all tabs
            megaMenu.querySelectorAll('.mega-menu-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Hide all content sections
            megaMenu.querySelectorAll('.mega-menu-content').forEach(content => {
                content.style.display = 'none';
            });

            // Show selected content
            const selectedContent = megaMenu.querySelector(`[data-content="${tabName}"]`);
            if (selectedContent) {
                selectedContent.style.display = 'grid';
            }
        });
    });
}

// Initialize Mobile Navigation
function initMobileNavigation() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.nav-overlay');
    
    if (mobileMenuToggle && mobileNav) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            if (overlay) overlay.classList.toggle('active');
            document.body.classList.toggle('nav-open');
        });
        
        // Handle submenu toggles
        const subMenuToggles = mobileNav.querySelectorAll('.submenu-toggle');
        subMenuToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                const parent = toggle.closest('li');
                parent.classList.toggle('submenu-open');
            });
        });
    }
    
    if (overlay) {
        overlay.addEventListener('click', () => {
            mobileNav.classList.remove('active');
            overlay.classList.remove('active');
            document.body.classList.remove('nav-open');
        });
    }
}

// Initialize Smart Search
function initSmartSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchSuggestions = document.querySelector('.search-suggestions');
    const searchFilter = document.getElementById('searchFilter');
    const voiceSearchBtn = document.querySelector('.voice-search-btn');
    
    if (searchInput && searchSuggestions) {
        // Sample product data for search suggestions
        const sampleProducts = [
            { id: 1, name: 'Canon EOS R5', category: 'Cameras', price: '$3,899', image: 'assets/products/camera-1-thumb.webp' },
            { id: 2, name: 'Sony Alpha a7 IV', category: 'Cameras', price: '$2,499', image: 'assets/products/camera-2-thumb.webp' },
            { id: 3, name: 'Nikon Z6 II', category: 'Cameras', price: '$1,999', image: 'assets/products/camera-3-thumb.webp' },
            { id: 4, name: 'Canon RF 24-70mm f/2.8', category: 'Lenses', price: '$2,299', image: 'assets/products/lens-1-thumb.webp' },
            { id: 5, name: 'Sony 85mm f/1.4 GM', category: 'Lenses', price: '$1,799', image: 'assets/products/lens-2-thumb.webp' },
            { id: 6, name: 'Camera Backpack Pro', category: 'Accessories', price: '$149', image: 'assets/products/accessory-1-thumb.webp' }
        ];
        
        // Handle input with debounce
        searchInput.addEventListener('input', debounce(function(e) {
            const query = e.target.value.trim().toLowerCase();
            const filterValue = searchFilter ? searchFilter.value : 'all';
            
            if (query.length >= 2) {
                // Filter products based on query and selected filter
                let filteredProducts = sampleProducts.filter(product => {
                    const matchesQuery = product.name.toLowerCase().includes(query) || 
                                        product.category.toLowerCase().includes(query);
                    
                    const matchesFilter = filterValue === 'all' || 
                                         product.category.toLowerCase() === filterValue.toLowerCase();
                    
                    return matchesQuery && matchesFilter;
                });
                
                // Handle typos with fuzzy matching (simple implementation)
                if (filteredProducts.length === 0 && query.length > 3) {
                    filteredProducts = sampleProducts.filter(product => {
                        // Simple fuzzy match - if 70% of characters match in sequence
                        const productName = product.name.toLowerCase();
                        let matchCount = 0;
                        let lastMatchIndex = -1;
                        
                        for (let i = 0; i < query.length; i++) {
                            const char = query[i];
                            const nextIndex = productName.indexOf(char, lastMatchIndex + 1);
                            
                            if (nextIndex > -1) {
                                matchCount++;
                                lastMatchIndex = nextIndex;
                            }
                        }
                        
                        const matchRatio = matchCount / query.length;
                        return matchRatio > 0.7 && (filterValue === 'all' || product.category.toLowerCase() === filterValue.toLowerCase());
                    });
                }
                
                // Display results
                if (filteredProducts.length > 0) {
                    searchSuggestions.innerHTML = '';
                    filteredProducts.forEach(product => {
                        const item = document.createElement('div');
                        item.className = 'search-suggestion-item';
                        item.innerHTML = `
                            <img src="${product.image}" alt="${product.name}" class="suggestion-image">
                            <div class="suggestion-content">
                                <div class="suggestion-title">${product.name}</div>
                                <div class="suggestion-category">${product.category}</div>
                            </div>
                            <div class="suggestion-price">${product.price}</div>
                        `;
                        
                        item.addEventListener('click', () => {
                            // Navigate to product page (in a real app)
                            console.log(`Navigating to product: ${product.name}`);
                            searchSuggestions.style.display = 'none';
                        });
                        
                        searchSuggestions.appendChild(item);
                    });
                    
                    searchSuggestions.style.display = 'block';
                } else {
                    searchSuggestions.innerHTML = `
                        <div class="search-suggestion-item no-results">
                            <div class="suggestion-content">
                                <div class="suggestion-title">No results found for "${query}"</div>
                                <div class="suggestion-category">Try different keywords</div>
                            </div>
                        </div>
                    `;
                    searchSuggestions.style.display = 'block';
                }
            } else {
                searchSuggestions.style.display = 'none';
            }
        }, 300));
        
        // Close search suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
                searchSuggestions.style.display = 'none';
            }
        });
        
        // Handle voice search
        if (voiceSearchBtn) {
            voiceSearchBtn.addEventListener('click', () => {
                if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                    const recognition = new SpeechRecognition();
                    
                    recognition.lang = 'en-US';
                    recognition.interimResults = false;
                    
                    recognition.onstart = () => {
                        voiceSearchBtn.classList.add('listening');
                        voiceSearchBtn.innerHTML = '<i class="fas fa-microphone-alt"></i>';
                    };
                    
                    recognition.onresult = (event) => {
                        const transcript = event.results[0][0].transcript;
                        searchInput.value = transcript;
                        searchInput.dispatchEvent(new Event('input'));
                    };
                    
                    recognition.onerror = () => {
                        voiceSearchBtn.classList.remove('listening');
                        voiceSearchBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                    };
                    
                    recognition.onend = () => {
                        voiceSearchBtn.classList.remove('listening');
                        voiceSearchBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                    };
                    
                    recognition.start();
                } else {
                    alert('Voice search is not supported in your browser.');
                }
            });
        }
    }
    
    // Helper debounce function
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }
}

// Translations object
const translations = {
    en: {
        cameras: "Cameras",
        lenses: "Lenses",
        accessories: "Accessories",
        all_categories: "All Categories",
        search_placeholder: "Search for cameras, lenses, and accessories...",
        featured_products: "Featured Products",
        new_arrivals: "New Arrivals",
        best_sellers: "Best Sellers",
        add_to_cart: "Add to Cart",
        compare: "Compare",
        view_details: "View Details",
        deals: "Deals",
        learn: "Learn"
    },
    es: {
        cameras: "Cámaras",
        lenses: "Objetivos",
        accessories: "Accesorios",
        all_categories: "Todas las Categorías",
        search_placeholder: "Buscar cámaras, objetivos y accesorios...",
        featured_products: "Productos Destacados",
        new_arrivals: "Nuevos Lanzamientos",
        best_sellers: "Más Vendidos",
        add_to_cart: "Añadir al Carrito",
        compare: "Comparar",
        view_details: "Ver Detalles",
        deals: "Ofertas",
        learn: "Aprender"
    },
    fr: {
        cameras: "Appareils Photo",
        lenses: "Objectifs",
        accessories: "Accessoires",
        all_categories: "Toutes les Catégories",
        search_placeholder: "Rechercher des appareils photo, objectifs et accessoires...",
        featured_products: "Produits en Vedette",
        new_arrivals: "Nouveautés",
        best_sellers: "Meilleures Ventes",
        add_to_cart: "Ajouter au Panier",
        compare: "Comparer",
        view_details: "Voir les Détails",
        deals: "Offres",
        learn: "Apprendre"
    },
    de: {
        cameras: "Kameras",
        lenses: "Objektive",
        accessories: "Zubehör",
        all_categories: "Alle Kategorien",
        search_placeholder: "Suche nach Kameras, Objektiven und Zubehör...",
        featured_products: "Empfohlene Produkte",
        new_arrivals: "Neuheiten",
        best_sellers: "Bestseller",
        add_to_cart: "In den Warenkorb",
        compare: "Vergleichen",
        view_details: "Details Anzeigen",
        deals: "Angebote",
        learn: "Lernen"
    },
    ja: {
        cameras: "カメラ",
        lenses: "レンズ",
        accessories: "アクセサリー",
        all_categories: "すべてのカテゴリー",
        search_placeholder: "カメラ、レンズ、アクセサリーを検索...",
        featured_products: "おすすめ商品",
        new_arrivals: "新着商品",
        best_sellers: "人気商品",
        add_to_cart: "カートに追加",
        compare: "比較する",
        view_details: "詳細を見る",
        deals: "お得な情報",
        learn: "学ぶ"
    }
};

// Initialize Language Selector and Multilingual Support
function initLanguageSelector() {
    const languageBtn = document.querySelector('.language-btn');
    const languageDropdown = document.querySelector('.language-dropdown');
    const mobileLangSelect = document.getElementById('mobileLangSelect');
    
    // Detect user's language
    function detectUserLanguage() {
        // First try from browser language
        let userLang = navigator.language || navigator.userLanguage;
        userLang = userLang.split('-')[0]; // Get primary language code
        
        // Check if we support this language
        if (!translations[userLang]) {
            userLang = 'en'; // Default to English
        }
        
        // Check if there's a stored preference
        const storedLang = localStorage.getItem('lensCraftLanguage');
        if (storedLang && translations[storedLang]) {
            userLang = storedLang;
        }
        
        return userLang;
    }
    
    // Set active language
    function setLanguage(langCode) {
        if (!translations[langCode]) return;
        
        // Update button text
        if (languageBtn) {
            const langSpan = languageBtn.querySelector('span') || document.createElement('span');
            langSpan.textContent = langCode.toUpperCase();
            if (!languageBtn.querySelector('span')) {
                languageBtn.appendChild(langSpan);
            }
        }
        
        // Update mobile select
        if (mobileLangSelect) {
            mobileLangSelect.value = langCode;
        }
        
        // Update active class in dropdown
        if (languageDropdown) {
            const langLinks = languageDropdown.querySelectorAll('a');
            langLinks.forEach(link => {
                if (link.getAttribute('data-lang') === langCode) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        }
        
        // Store preference
        localStorage.setItem('lensCraftLanguage', langCode);
        
        // Load translations and update UI
        applyTranslations(langCode);
    }
    
    // Apply translations to the page
    function applyTranslations(langCode) {
        const currentTranslations = translations[langCode] || translations['en'];
        
        // Apply translations to elements
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (currentTranslations[key]) {
                // Handle different element types
                if (element.tagName === 'INPUT' && element.getAttribute('placeholder')) {
                    element.setAttribute('placeholder', currentTranslations[key]);
                } else {
                    element.textContent = currentTranslations[key];
                }
            }
        });
        
        // Handle placeholders with data-i18n-placeholder attribute
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            if (currentTranslations[key]) {
                element.setAttribute('placeholder', currentTranslations[key]);
            }
        });
        
        // Set HTML lang attribute
        document.documentElement.lang = langCode;
        
        // Dispatch event for other components to react
        document.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: langCode } }));
    }
    
    // Initialize language
    const userLang = detectUserLanguage();
    setLanguage(userLang);
    
    // Handle language selection
    if (languageDropdown) {
        const langLinks = languageDropdown.querySelectorAll('a');
        langLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const langCode = link.getAttribute('data-lang');
                setLanguage(langCode);
            });
        });
    }
    
    // Handle mobile language selection
    if (mobileLangSelect) {
        mobileLangSelect.addEventListener('change', () => {
            setLanguage(mobileLangSelect.value);
        });
    }
    
    // Make functions available globally
    window.lensCraftLanguage = {
        setLanguage,
        detectUserLanguage,
        getCurrentLanguage: () => localStorage.getItem('lensCraftLanguage') || detectUserLanguage()
    };
    
    // Export functions for DOM content loaded event
    window.detectUserLanguage = detectUserLanguage;
    window.setActiveLanguage = setLanguage;
}

function initialize360View(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const productImage = container.querySelector('.product-image');
    const rotateIcon = document.createElement('div');
    rotateIcon.className = 'rotate-icon';
    rotateIcon.innerHTML = '<i class="fas fa-sync-alt"></i>';
    container.appendChild(rotateIcon);
    
    // Create frame images array (normally these would be separate images)
    // For demo, we'll simulate rotation with CSS transforms
    let isDragging = false;
    let startX = 0;
    let currentRotation = 0;
    
    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        container.style.cursor = 'grabbing';
    });
    
    window.addEventListener('mouseup', () => {
        isDragging = false;
        container.style.cursor = 'grab';
    });
    
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const deltaX = e.clientX - startX;
        currentRotation += deltaX / 5;
        startX = e.clientX;
        
        productImage.style.transform = `rotateY(${currentRotation}deg)`;
    });
    
    // Add 360 badge
    const badge = document.createElement('div');
    badge.className = 'view-360-badge';
    badge.innerHTML = '360°';
    container.appendChild(badge);
    
    // Add perspective to container
    container.style.perspective = '1000px';
    productImage.style.transition = 'transform 0.2s ease';
    container.style.cursor = 'grab';
}

// Parallax Background Effect
function initParallaxBackgrounds() {
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        heroSection.classList.add('parallax-container');
        
        const parallaxBg = document.createElement('div');
        parallaxBg.className = 'parallax-bg';
        parallaxBg.setAttribute('data-speed', '0.2');
        heroSection.prepend(parallaxBg);
    }
    
    const parallaxElements = document.querySelectorAll('.parallax-bg');
    
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.speed || 0.2;
            element.style.transform = `translateY(${scrollY * speed}px)`;
        });
    });
}

// Product Detail View
function initProductDetails() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't trigger if clicking on buttons
            if (e.target.closest('.product-actions') || e.target.closest('button')) {
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            showProductDetail(productId);
        });
    });
}

function showProductDetail(productId) {
    // Get product data
    const product = getProductById(productId);
    if (!product) return;
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'product-detail-modal';
    
    // Create modal content
    modal.innerHTML = `
        <div class="product-detail-content">
            <button class="close-modal"><i class="fas fa-times"></i></button>
            <div class="product-detail-grid">
                <div class="product-detail-images">
                    <div class="main-image-container">
                        <img src="${product.image}" alt="${product.name}" class="main-product-image">
                    </div>
                    <div class="product-thumbnails">
                        <img src="${product.image}" alt="${product.name}" class="thumbnail active">
                        <img src="${product.image.replace('center', 'bottom')}" alt="${product.name}" class="thumbnail">
                        <img src="${product.image.replace('center', 'top')}" alt="${product.name}" class="thumbnail">
                    </div>
                </div>
                <div class="product-detail-info">
                    <h2 class="product-detail-name">${product.name}</h2>
                    <div class="product-detail-rating">
                        ${getStarRating(product.rating)}
                        <span class="rating-number">${product.rating}/5</span>
                        <span class="review-count">(${product.reviewCount} reviews)</span>
                    </div>
                    <div class="product-detail-price">
                        <span class="current-price">${product.price}</span>
                        ${product.originalPrice ? `<span class="original-price">${product.originalPrice}</span>` : ''}
                    </div>
                    <div class="product-availability ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                        <i class="fas ${product.inStock ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                        <span>${product.inStock ? 'In Stock' : 'Out of Stock'}</span>
                    </div>
                    <div class="product-detail-description">
                        ${product.description}
                    </div>
                    <div class="product-detail-features">
                        <h3>Key Features</h3>
                        <ul>
                            ${product.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="product-detail-actions">
                        <div class="quantity-selector">
                            <button class="quantity-btn minus"><i class="fas fa-minus"></i></button>
                            <input type="number" value="1" min="1" max="10" class="quantity-input">
                            <button class="quantity-btn plus"><i class="fas fa-plus"></i></button>
                        </div>
                        <button class="add-to-cart-detail">
                            <i class="fas fa-shopping-cart"></i>
                            <span>Add to Cart</span>
                        </button>
                        <button class="buy-now-btn">
                            <i class="fas fa-bolt"></i>
                            <span>Buy Now</span>
                        </button>
                    </div>
                    <div class="product-detail-meta">
                        <div class="meta-item">
                            <span class="meta-label">SKU:</span>
                            <span class="meta-value">${product.sku}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-label">Category:</span>
                            <span class="meta-value">${product.category}</span>
                        </div>
                        <div class="meta-item">
                            <span class="meta-label">Brand:</span>
                            <span class="meta-value">${product.brand}</span>
                        </div>
                    </div>

                    <!-- Customer Reviews Section -->
                    ${typeof renderReviewsSection === 'function' ? renderReviewsSection(productId) : ''}
                </div>
            </div>
        </div>
    `;

    // Add modal to body
    document.body.appendChild(modal);

    // Initialize review filters if reviews are present
    if (typeof initReviewFilters === 'function') {
        setTimeout(initReviewFilters, 100);
    }
    
    // Add event listeners
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => {
        modal.classList.add('closing');
        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    });
    
    // Quantity buttons
    const minusBtn = modal.querySelector('.quantity-btn.minus');
    const plusBtn = modal.querySelector('.quantity-btn.plus');
    const quantityInput = modal.querySelector('.quantity-input');
    
    minusBtn.addEventListener('click', () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
        }
    });
    
    plusBtn.addEventListener('click', () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue < 10) {
            quantityInput.value = currentValue + 1;
        }
    });
    
    // Add to cart button
    const addToCartBtn = modal.querySelector('.add-to-cart-detail');
    addToCartBtn.addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);
        addToCart(product.name, parseFloat(product.price.replace(/[₹,]/g, '')), quantity);
        
        // Show confirmation
        const confirmation = document.createElement('div');
        confirmation.className = 'add-to-cart-confirmation';
        confirmation.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${product.name} added to cart!</span>
        `;
        document.body.appendChild(confirmation);
        
        setTimeout(() => {
            confirmation.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            confirmation.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(confirmation);
            }, 300);
        }, 2000);
    });
    
    // Buy now button
    const buyNowBtn = modal.querySelector('.buy-now-btn');
    buyNowBtn.addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);
        addToCart(product.name, parseFloat(product.price.replace(/[₹,]/g, '')), quantity);
        window.location.href = 'checkout.html';
    });
    
    // Show modal with animation
    setTimeout(() => {
        modal.classList.add('active');
    }, 10);
}

// Helper function to get star rating HTML
function getStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i - 0.5 <= rating) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return `<div class="stars">${stars}</div>`;
}

// Sample product data
function getProductById(id) {
    const products = {
        '1': {
            id: '1',
            name: 'Canon EOS R5',
            image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=300&fit=crop&crop=center',
            price: '₹299,999',
            originalPrice: '₹329,999',
            rating: 4.2,
            reviewCount: 128,
            inStock: true,
            description: 'The Canon EOS R5 is a high-end full-frame mirrorless camera with groundbreaking specifications. It features a 45MP CMOS sensor, DIGIC X processor, and can record 8K RAW video. The camera offers in-body image stabilization, dual card slots, and advanced autofocus capabilities.',
            features: [
                '45MP Full-Frame CMOS Sensor',
                '8K RAW Video Recording',
                'In-Body Image Stabilization',
                'Dual Pixel CMOS AF II with 1,053 AF Points',
                'High-Speed Continuous Shooting up to 20 fps',
                'Dual Card Slots (CFexpress & SD UHS-II)'
            ],
            sku: 'CNEOS-R5-45MP',
            category: 'Mirrorless Cameras',
            brand: 'Canon'
        },
        '2': {
            id: '2',
            name: 'Sony A7 IV',
            image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=300&h=300&fit=crop&crop=center',
            price: '₹189,999',
            originalPrice: '₹209,999',
            rating: 4.7,
            reviewCount: 95,
            inStock: true,
            description: 'The Sony A7 IV is a versatile full-frame mirrorless camera that offers excellent image quality and video capabilities. It features a 33MP Exmor R CMOS sensor, BIONZ XR processor, and can record 4K 60p video. The camera offers 5-axis in-body image stabilization and advanced autofocus with real-time tracking.',
            features: [
                '33MP Full-Frame Exmor R CMOS Sensor',
                '4K 60p Video Recording',
                '5-Axis In-Body Image Stabilization',
                'Real-Time Tracking Autofocus',
                'Up to 10 fps Continuous Shooting',
                'Dual Card Slots (CFexpress Type A & SD UHS-II)'
            ],
            sku: 'SNYA7-IV-33MP',
            category: 'Mirrorless Cameras',
            brand: 'Sony'
        }
    };
    
    return products[id];
}

// Shopping Cart Functions
let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

function toggleCart() {
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        const isVisible = cartModal.style.display === 'block';
        cartModal.style.display = isVisible ? 'none' : 'block';
        if (!isVisible) {
            loadCartItems();
        }
    }
}

function addToCart(productName, price, quantity = 1) {
    const existingItem = cartItems.find(item => item.name === productName);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cartItems.push({
            id: Date.now(),
            name: productName,
            price: price,
            quantity: quantity,
            image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=100&h=100&fit=crop'
        });
    }

    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    updateCartCount();
    showCartNotification(productName);
}

function loadCartItems() {
    const cartBody = document.getElementById('cartBody');
    const cartTotal = document.getElementById('cartTotal');

    if (!cartBody) return;

    if (cartItems.length === 0) {
        cartBody.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        if (cartTotal) cartTotal.textContent = '0.00';
        return;
    }

    let total = 0;
    cartBody.innerHTML = cartItems.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        return `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                </div>
                <div class="cart-item-quantity">
                    <button onclick="updateCartQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');

    if (cartTotal) cartTotal.textContent = total.toFixed(2);
}

function updateCartQuantity(itemId, change) {
    const item = cartItems.find(i => i.id === itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            localStorage.setItem('cartItems', JSON.stringify(cartItems));
            loadCartItems();
            updateCartCount();
        }
    }
}

function removeFromCart(itemId) {
    cartItems = cartItems.filter(item => item.id !== itemId);
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    loadCartItems();
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

function showCartNotification(productName) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${productName} added to cart!</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function proceedToCheckout() {
    if (cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    window.location.href = 'checkout.html';
}

// Initialize all components when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initMegaMenu();
    initMobileNavigation();
    initSmartSearch();
    initLanguageSelector();
    initModernUIEffects();
    initThemeToggle();
    initProductDetails();

    // Detect user language on initial load
    detectUserLanguage();
    setActiveLanguage();

    // Convert all prices to INR
    convertCurrencyToINR();

    // Initialize login/registration functionality
    initLoginRegistration();

    // Initialize search functionality and profile navigation
    initSearchFunctionality();
    initVoiceSearch();
    initProfileNavigation();

    // Initialize cart
    updateCartCount();
});

// Convert USD to INR
function convertCurrencyToINR() {
    const priceElements = document.querySelectorAll('.current-price, .original-price');
    const exchangeRate = 75; // Approximate USD to INR rate
    
    priceElements.forEach(element => {
        const text = element.textContent;
        if (text.includes('$')) {
            const priceValue = parseFloat(text.replace('$', '').trim());
            const inrValue = Math.round(priceValue * exchangeRate);
            element.textContent = `₹${inrValue.toLocaleString('en-IN')}`;
        }
    });
}

// Search Functionality
function initSearchFunctionality() {
    const searchInput = document.getElementById('smartSearchInput');
    const searchBtn = document.getElementById('searchBtn');
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    // Popular search keywords
    const popularKeywords = [
        'DSLR Cameras', 'Mirrorless', 'Canon', 'Nikon', 'Sony', 
        'Wide Angle Lens', 'Telephoto Lens', 'Camera Bags', 
        'Tripods', 'Memory Cards', 'Camera Accessories'
    ];
    
    // Sample product suggestions
    const productSuggestions = [
        { name: 'Canon EOS R5', icon: 'fa-camera' },
        { name: 'Sony A7 IV', icon: 'fa-camera' },
        { name: 'Nikon Z6 II', icon: 'fa-camera' },
        { name: '24-70mm f/2.8 Lens', icon: 'fa-circle' },
        { name: 'Camera Backpack', icon: 'fa-shopping-bag' },
        { name: 'Tripod', icon: 'fa-grip-lines-vertical' }
    ];
    
    // Create keywords section
    const keywordsSection = document.createElement('div');
    keywordsSection.className = 'search-keywords';
    popularKeywords.forEach(keyword => {
        const keywordElement = document.createElement('span');
        keywordElement.className = 'search-keyword';
        keywordElement.textContent = keyword;
        keywordElement.addEventListener('click', () => {
            searchInput.value = keyword;
            performSearch(keyword);
        });
        keywordsSection.appendChild(keywordElement);
    });
    
    // Add suggestions when typing
    searchInput.addEventListener('focus', showSuggestions);
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase();
        updateSuggestions(query);
    });
    
    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.smart-search-wrapper')) {
            suggestionsContainer.classList.remove('active');
        }
    });
    
    // Search button click
    searchBtn.addEventListener('click', () => {
        performSearch(searchInput.value);
    });
    
    // Enter key press
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch(searchInput.value);
        }
    });
    
    function showSuggestions() {
        // Clear previous suggestions
        suggestionsContainer.innerHTML = '';
        
        // Add product suggestions
        productSuggestions.forEach(product => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.innerHTML = `<i class="fas ${product.icon}"></i> ${product.name}`;
            item.addEventListener('click', () => {
                searchInput.value = product.name;
                performSearch(product.name);
            });
            suggestionsContainer.appendChild(item);
        });
        
        // Add keywords section
        suggestionsContainer.appendChild(keywordsSection);
        
        // Show suggestions
        suggestionsContainer.classList.add('active');
    }
    
    function updateSuggestions(query) {
        if (query.length === 0) {
            showSuggestions();
            return;
        }
        
        // Filter suggestions based on query
        const filteredProducts = productSuggestions.filter(product => 
            product.name.toLowerCase().includes(query)
        );
        
        // Clear previous suggestions
        suggestionsContainer.innerHTML = '';
        
        // Add filtered product suggestions
        filteredProducts.forEach(product => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.innerHTML = `<i class="fas ${product.icon}"></i> ${product.name}`;
            item.addEventListener('click', () => {
                searchInput.value = product.name;
                performSearch(product.name);
            });
            suggestionsContainer.appendChild(item);
        });
        
        // Add keywords section
        suggestionsContainer.appendChild(keywordsSection);
        
        // Show suggestions
        suggestionsContainer.classList.add('active');
    }
    
    function performSearch(query) {
        // Close suggestions
        suggestionsContainer.classList.remove('active');
        
        // For demonstration purposes, alert the search query
        console.log(`Searching for: ${query}`);
        
        // In a real application, you would redirect to search results page or filter products
        alert(`Searching for: ${query}`);
    }
}

// Voice Search Functionality
function initVoiceSearch() {
    const voiceBtn = document.getElementById('voiceSearchBtn');
    const searchInput = document.getElementById('smartSearchInput');
    
    // Check if browser supports speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        
        voiceBtn.addEventListener('click', () => {
            // Visual feedback
            voiceBtn.classList.add('listening');
            voiceBtn.innerHTML = '<i class="fas fa-microphone-alt"></i>';
            
            // Start listening
            recognition.start();
        });
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            searchInput.value = transcript;
            
            // Trigger search
            const searchEvent = new Event('input');
            searchInput.dispatchEvent(searchEvent);
        };
        
        recognition.onend = function() {
            // Reset button
            voiceBtn.classList.remove('listening');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            // Reset button
            voiceBtn.classList.remove('listening');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
            
            // Show error message
            alert('Voice recognition failed. Please try again or type your search.');
        };
    } else {
        // Browser doesn't support speech recognition
        voiceBtn.addEventListener('click', () => {
            alert('Your browser does not support voice search. Please try using a different browser.');
        });
    }
}

// Profile Navigation
function initProfileNavigation() {
    const profileBtn = document.querySelector('.profile-btn');
    
    if (profileBtn) {
        profileBtn.addEventListener('click', function(e) {
            e.preventDefault();
            // Check if user is logged in
            const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
            
            if (isLoggedIn) {
                // Redirect to user dashboard
                window.location.href = 'user-dashboard.html';
            } else {
                // Redirect to login page
                window.location.href = 'login.html';
            }
        });
    }
}

// Initialize Modern UI Effects
function initModernUIEffects() {
    // Add 3D tilt effect to product cards
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
    
    // Add button click effects
    const buttons = document.querySelectorAll('.btn-primary, .add-to-cart, button[type="submit"], .toggle-btn, .nav-link, .theme-toggle');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple-effect');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}

// Login and Registration with Twilio OTP
function initLoginRegistration() {
    // Twilio credentials
    const TWILIO_SID = 'AC2733804068c55ef2513e0c10c648bdf7';
    const TWILIO_AUTH = '6856db1225c81ec1bb8be9977aafeca7';
    const TWILIO_PHONE = '+16504144962';
    
    // Tab switching
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    
    // Register form elements
    const registerSendOtp = document.getElementById('registerSendOtp');
    const registerVerifyOtp = document.getElementById('registerVerifyOtp');
    const registerResendOtp = document.getElementById('registerResendOtp');
    const registerOtpContainer = document.getElementById('registerOtpContainer');
    
    if (authTabs.length > 0) {
        authTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                
                // Update active tab
                authTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                
                // Show active form
                authForms.forEach(form => {
                    form.classList.remove('active');
                    if (form.id === tabId + 'Form') {
                        form.classList.add('active');
                    }
                });
            });
        });
        
        // OTP input handling
        const otpInputs = document.querySelectorAll('.otp-input');
        otpInputs.forEach(input => {
            input.addEventListener('input', function() {
                if (this.value.length === 1) {
                    const nextIndex = parseInt(this.getAttribute('data-index')) + 1;
                    const nextInput = document.querySelector(`.otp-input[data-index="${nextIndex}"]`);
                    if (nextInput) {
                        nextInput.focus();
                    }
                }
            });
            
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Backspace' && this.value === '') {
                    const prevIndex = parseInt(this.getAttribute('data-index')) - 1;
                    const prevInput = document.querySelector(`.otp-input[data-index="${prevIndex}"]`);
                    if (prevInput) {
                        prevInput.focus();
                    }
                }
            });
        });
        
        // Login form handling
        const loginSendOtp = document.getElementById('loginSendOtp');
        const loginVerifyOtp = document.getElementById('loginVerifyOtp');
        const loginResendOtp = document.getElementById('loginResendOtp');
        const loginOtpContainer = document.getElementById('loginOtpContainer');
        const userDetailsContainer = document.getElementById('userDetailsContainer');
        const submitUserDetails = document.getElementById('submitUserDetails');
        
        // Handle login OTP sending
        if (loginSendOtp) {
            loginSendOtp.addEventListener('click', async function() {
                const phoneNumber = document.getElementById('loginPhone').value;
                if (phoneNumber && phoneNumber.length === 10) {
                    // Disable button during API call
                    loginSendOtp.disabled = true;
                    loginSendOtp.textContent = 'Sending...';
                    
                    // Send OTP via backend
                    const result = await sendOTP(phoneNumber, false);
                    
                    if (result.success) {
                        showAlert('success', result.message);
                        loginOtpContainer.classList.add('active');
                        // Store phone number for verification
                        localStorage.setItem('currentLoginPhone', phoneNumber);
                    } else {
                        showAlert('error', result.message);
                    }
                    
                    // Re-enable button
                    loginSendOtp.disabled = false;
                    loginSendOtp.textContent = 'Send OTP';
                }
                else {
                    showAlert('error', 'Please enter a valid 10-digit mobile number.');
                }
            });
        }
        
        if (loginVerifyOtp) {
            loginVerifyOtp.addEventListener('click', async function() {
                // Get OTP from inputs
                let otp = '';
                document.querySelectorAll('#loginOtpContainer .otp-input').forEach(input => {
                    otp += input.value;
                });
                
                if (otp.length === 6) {
                    // Disable button during API call
                    loginVerifyOtp.disabled = true;
                    loginVerifyOtp.textContent = 'Verifying...';
                    
                    const phoneNumber = localStorage.getItem('currentLoginPhone');
                    const result = await verifyOTP(phoneNumber, otp, false);
                    
                    if (result.success) {
                        if (result.user) {
                            // User exists, login successful
                            localStorage.setItem('userDetails', JSON.stringify(result.user));
                            showAlert('success', 'Login successful! Redirecting...');
                            setTimeout(() => {
                                window.location.href = 'index.html';
                            }, 1500);
                        } else {
                            // New user, show registration form
                            loginOtpContainer.classList.remove('active');
                            userDetailsContainer.classList.add('active');
                        }
                    } else {
                        showAlert('error', result.message);
                    }
                    
                    // Re-enable button
                    loginVerifyOtp.disabled = false;
                    loginVerifyOtp.textContent = 'Verify OTP';
                }
                else {
                    showAlert('error', 'Please enter a valid 6-digit OTP.');
                }
            });
        }
        
        if (submitUserDetails) {
            submitUserDetails.addEventListener('click', async function() {
                const fullName = document.getElementById('userFullName').value;
                const place = document.getElementById('userPlace').value;
                const email = document.getElementById('userEmail').value;
                
                if (fullName && place) {
                    // Disable button during API call
                    submitUserDetails.disabled = true;
                    submitUserDetails.textContent = 'Completing Registration...';
                    
                    const phoneNumber = localStorage.getItem('currentLoginPhone');
                    const userDetails = {
                        full_name: fullName,
                        place: place,
                        email: email || ''
                    };
                    
                    const result = await completeRegistration(phoneNumber, userDetails);
                    
                    if (result.success) {
                        localStorage.setItem('userDetails', JSON.stringify(result.user));
                        showAlert('success', 'Registration completed successfully! Redirecting...');
                        setTimeout(() => {
                            window.location.href = 'index.html';
                        }, 1500);
                    } else {
                        showAlert('error', result.message);
                        // Re-enable button
                        submitUserDetails.disabled = false;
                        submitUserDetails.textContent = 'Complete Registration';
                    }
                }
                else {
                    showAlert('error', 'Please fill in all required fields.');
                }
            });
        }
        
        if (loginResendOtp) {
            loginResendOtp.addEventListener('click', async function(e) {
                e.preventDefault();
                
                const phoneNumber = localStorage.getItem('currentLoginPhone');
                if (phoneNumber) {
                    const result = await sendOTP(phoneNumber, false);
                    if (result.success) {
                        showAlert('success', result.message);
                    } else {
                        showAlert('error', result.message);
                    }
                } else {
                    showAlert('error', 'Please enter your phone number first.');
                }
            });
        }
        
        // Register form handling
        if (registerSendOtp) {
            registerSendOtp.addEventListener('click', async function() {
                const name = document.getElementById('registerName').value;
                const email = document.getElementById('registerEmail').value;
                const phoneNumber = document.getElementById('registerPhone').value;
                
                if (name && validateEmail(email) && validatePhone(phoneNumber)) {
                    // Disable button during API call
                    registerSendOtp.disabled = true;
                    registerSendOtp.textContent = 'Sending...';
                    
                    // Store registration data temporarily
                    localStorage.setItem('tempRegistrationData', JSON.stringify({
                        name: name,
                        email: email,
                        phone: phoneNumber
                    }));
                    
                    const result = await sendOTP(phoneNumber, true);
                    
                    if (result.success) {
                        registerOtpContainer.classList.add('active');
                        showAlert('success', result.message);
                    } else {
                        showAlert('error', result.message);
                    }
                    
                    // Re-enable button
                    registerSendOtp.disabled = false;
                    registerSendOtp.textContent = 'Send OTP';
                } else {
                    showAlert('error', 'Please fill all fields correctly');
                }
            });
        }
        
        if (registerVerifyOtp) {
            registerVerifyOtp.addEventListener('click', async function() {
                const otp = getOTPValue('registerOtpContainer');
                if (otp.length === 6) {
                    // Disable button during API call
                    registerVerifyOtp.disabled = true;
                    registerVerifyOtp.textContent = 'Verifying...';
                    
                    const tempData = JSON.parse(localStorage.getItem('tempRegistrationData'));
                    const result = await verifyOTP(tempData.phone, otp, true);
                    
                    if (result.success) {
                        // Complete registration with user details
                        const registrationResult = await completeRegistration(tempData.phone, {
                            full_name: tempData.name,
                            email: tempData.email,
                            place: '' // Will be updated later if needed
                        });
                        
                        if (registrationResult.success) {
                            localStorage.setItem('userDetails', JSON.stringify(registrationResult.user));
                            localStorage.removeItem('tempRegistrationData');
                            showAlert('success', 'Registration successful! Redirecting...');
                            setTimeout(() => {
                                window.location.href = 'index.html';
                            }, 2000);
                        } else {
                            showAlert('error', registrationResult.message);
                        }
                    } else {
                        showAlert('error', result.message);
                    }
                    
                    // Re-enable button
                    registerVerifyOtp.disabled = false;
                    registerVerifyOtp.textContent = 'Verify OTP';
                } else {
                    showAlert('error', 'Please enter a valid 6-digit OTP');
                }
            });
        }
        
        if (registerResendOtp) {
            registerResendOtp.addEventListener('click', function(e) {
                e.preventDefault();
                const phoneNumber = document.getElementById('registerPhone').value;
                if (validatePhone(phoneNumber)) {
                    // Resend OTP via Twilio (simulated)
                    sendOTP(phoneNumber);
                    showAlert('success', 'OTP resent successfully!');
                } else {
                    showAlert('error', 'Please enter a valid 10-digit mobile number');
                }
            });
        }
    }
}

// Helper functions
function validatePhone(phone) {
    return /^\d{10}$/.test(phone);
}

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getOTPValue(containerId) {
    const container = document.getElementById(containerId);
    const inputs = container.querySelectorAll('.otp-input');
    let otp = '';
    inputs.forEach(input => {
        otp += input.value;
    });
    return otp;
}

function showAlert(type, message) {
    const successAlert = document.getElementById('successAlert');
    const errorAlert = document.getElementById('errorAlert');
    
    if (type === 'success' && successAlert) {
        successAlert.textContent = message;
        successAlert.classList.add('active');
        setTimeout(() => {
            successAlert.classList.remove('active');
        }, 5000);
    } else if (type === 'error' && errorAlert) {
        errorAlert.textContent = message;
        errorAlert.classList.add('active');
        setTimeout(() => {
            errorAlert.classList.remove('active');
        }, 5000);
    }
}

// Backend API configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Real Twilio functions using Python backend
async function sendOTP(phoneNumber, isRegistration = false) {
    try {
        console.log(`Sending OTP to ${phoneNumber} via Python backend`);
        
        const response = await fetch(`${API_BASE_URL}/send-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone: phoneNumber,
                is_registration: isRegistration
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('OTP sent successfully');
            return { success: true, message: data.message };
        } else {
            console.error('Failed to send OTP:', data.error);
            return { success: false, message: data.error };
        }
    } catch (error) {
        console.error('Error sending OTP:', error);
        return { success: false, message: 'Network error. Please try again.' };
    }
}

async function verifyOTP(phoneNumber, otp, isRegistration = false) {
    try {
        const response = await fetch(`${API_BASE_URL}/verify-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone: phoneNumber,
                otp: otp,
                is_registration: isRegistration
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('OTP verified successfully');
            return { success: true, message: data.message, user: data.user };
        } else {
            console.error('Failed to verify OTP:', data.error);
            return { success: false, message: data.error };
        }
    } catch (error) {
        console.error('Error verifying OTP:', error);
        return { success: false, message: 'Network error. Please try again.' };
    }
}

async function completeRegistration(phoneNumber, userDetails) {
    try {
        const response = await fetch(`${API_BASE_URL}/complete-registration`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                phone: phoneNumber,
                ...userDetails
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('Registration completed successfully');
            return { success: true, message: data.message, user: data.user };
        } else {
            console.error('Failed to complete registration:', data.error);
            return { success: false, message: data.error };
        }
    } catch (error) {
        console.error('Error completing registration:', error);
        return { success: false, message: 'Network error. Please try again.' };
    }
}

// Image Format Detection and Loading
function loadOptimalImageFormat() {
    const supportsWebp = localStorage.getItem('supportsWebp');
    const supportsAvif = localStorage.getItem('supportsAvif');
    
    if (supportsWebp === null) {
        // Test for WebP support
        const webpTest = new Image();
        webpTest.onload = function() {
            localStorage.setItem('supportsWebp', 'true');
            replaceImagesWithOptimalFormat('webp');
        };
        webpTest.onerror = function() {
            localStorage.setItem('supportsWebp', 'false');
        };
        webpTest.src = 'data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=';
    } else if (supportsWebp === 'true') {
        replaceImagesWithOptimalFormat('webp');
    }
    
    if (supportsAvif === null) {
        // Test for AVIF support
        const avifTest = new Image();
        avifTest.onload = function() {
            localStorage.setItem('supportsAvif', 'true');
            replaceImagesWithOptimalFormat('avif');
        };
        avifTest.onerror = function() {
            localStorage.setItem('supportsAvif', 'false');
        };
        avifTest.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
    } else if (supportsAvif === 'true') {
        replaceImagesWithOptimalFormat('avif');
    }
    
    // Add data attributes to images for future format switching
    const images = document.querySelectorAll('img:not([data-src])');
    images.forEach(img => {
        const src = img.getAttribute('src');
        if (src && !img.hasAttribute('data-src')) {
            img.setAttribute('data-src', src);
            
            // Create potential WebP/AVIF paths (in a real implementation, these would be actual files)
            const srcBase = src.substring(0, src.lastIndexOf('.'));
            const srcExt = src.substring(src.lastIndexOf('.'));
            
            if (srcExt.toLowerCase() !== '.webp' && srcExt.toLowerCase() !== '.avif') {
                img.setAttribute('data-src-webp', srcBase + '.webp');
                img.setAttribute('data-src-avif', srcBase + '.avif');
            }
        }
    });
}

function replaceImagesWithOptimalFormat(format) {
    const images = document.querySelectorAll('img[data-src]');
    
    images.forEach(img => {
        const optimizedSrc = img.getAttribute('data-src-' + format);
        if (optimizedSrc) {
            // In a real implementation, we would check if the file exists
            // For now, we'll just log that we would use the optimized format
            console.log(`Would replace ${img.src} with ${optimizedSrc}`);
            // img.setAttribute('src', optimizedSrc);
        }
    });
}
