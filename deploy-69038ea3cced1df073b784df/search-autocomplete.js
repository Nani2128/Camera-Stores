/**
 * Enhanced Search Autocomplete with Image Thumbnails
 * Improves conversion by showing visual previews in search results
 */

class SearchAutocomplete {
  constructor(options = {}) {
    this.options = {
      searchInputSelector: '#search-input',
      resultsContainerSelector: '#search-results',
      apiEndpoint: '/api/search-suggestions',
      debounceTime: 300,
      minChars: 2,
      maxResults: 6,
      ...options
    };
    
    this.searchInput = document.querySelector(this.options.searchInputSelector);
    this.resultsContainer = document.querySelector(this.options.resultsContainerSelector);
    this.debounceTimer = null;
    this.cachedResults = new Map();
    
    this.init();
  }
  
  init() {
    if (!this.searchInput || !this.resultsContainer) {
      console.error('Search autocomplete: Required elements not found');
      return;
    }
    
    this.createResultsContainer();
    this.bindEvents();
    
    // Add keyboard navigation
    document.addEventListener('keydown', this.handleKeyboardNavigation.bind(this));
  }
  
  createResultsContainer() {
    this.resultsContainer.classList.add('search-autocomplete-results');
    this.resultsContainer.style.display = 'none';
  }
  
  bindEvents() {
    // Input event for real-time suggestions
    this.searchInput.addEventListener('input', this.handleInput.bind(this));
    
    // Focus events to show/hide results
    this.searchInput.addEventListener('focus', () => {
      if (this.searchInput.value.length >= this.options.minChars) {
        this.showResults();
      }
    });
    
    // Click outside to close results
    document.addEventListener('click', (e) => {
      if (!this.searchInput.contains(e.target) && !this.resultsContainer.contains(e.target)) {
        this.hideResults();
      }
    });
  }
  
  handleInput(e) {
    const query = e.target.value.trim();
    
    clearTimeout(this.debounceTimer);
    
    if (query.length < this.options.minChars) {
      this.hideResults();
      return;
    }
    
    this.debounceTimer = setTimeout(() => {
      this.fetchResults(query);
    }, this.options.debounceTime);
  }
  
  async fetchResults(query) {
    // Check cache first
    if (this.cachedResults.has(query)) {
      this.renderResults(this.cachedResults.get(query));
      return;
    }
    
    try {
      // In a real implementation, this would be an actual API call
      // For demo purposes, we'll simulate results
      const results = await this.simulateApiCall(query);
      
      // Cache results
      this.cachedResults.set(query, results);
      
      // Render results
      this.renderResults(results);
    } catch (error) {
      console.error('Error fetching search suggestions:', error);
    }
  }
  
  simulateApiCall(query) {
    // This simulates an API response with product data
    // In production, replace with actual API call
    return new Promise(resolve => {
      setTimeout(() => {
        const demoProducts = [
          {
            id: 1,
            name: 'Canon EOS R5',
            category: 'Cameras',
            thumbnail: '/images/products/canon-eos-r5-thumb.jpg',
            price: 3899.99,
            rating: 4.8
          },
          {
            id: 2,
            name: 'Sony Alpha a7 III',
            category: 'Cameras',
            thumbnail: '/images/products/sony-a7iii-thumb.jpg',
            price: 1999.99,
            rating: 4.9
          },
          {
            id: 3,
            name: 'Nikon Z6 II',
            category: 'Cameras',
            thumbnail: '/images/products/nikon-z6ii-thumb.jpg',
            price: 1999.95,
            rating: 4.7
          },
          {
            id: 4,
            name: 'Canon RF 24-70mm f/2.8L IS USM',
            category: 'Lenses',
            thumbnail: '/images/products/canon-rf-24-70-thumb.jpg',
            price: 2299.99,
            rating: 4.9
          },
          {
            id: 5,
            name: 'Sony FE 24-70mm f/2.8 GM',
            category: 'Lenses',
            thumbnail: '/images/products/sony-24-70-gm-thumb.jpg',
            price: 2199.99,
            rating: 4.8
          },
          {
            id: 6,
            name: 'Camera Bag Pro',
            category: 'Accessories',
            thumbnail: '/images/products/camera-bag-pro-thumb.jpg',
            price: 149.99,
            rating: 4.6
          }
        ];
        
        // Filter products based on query
        const filteredResults = demoProducts.filter(product => 
          product.name.toLowerCase().includes(query.toLowerCase()) ||
          product.category.toLowerCase().includes(query.toLowerCase())
        ).slice(0, this.options.maxResults);
        
        resolve(filteredResults);
      }, 200); // Simulate network delay
    });
  }
  
  renderResults(results) {
    if (!results || results.length === 0) {
      this.resultsContainer.innerHTML = '<div class="no-results">No matching products found</div>';
      this.showResults();
      return;
    }
    
    this.resultsContainer.innerHTML = '';
    
    results.forEach((item, index) => {
      const resultItem = document.createElement('div');
      resultItem.className = 'search-result-item';
      resultItem.dataset.index = index;
      resultItem.innerHTML = `
        <div class="search-result-thumbnail">
          <img src="${item.thumbnail}" alt="${item.name}" onerror="this.src='/images/placeholder.jpg'">
        </div>
        <div class="search-result-info">
          <div class="search-result-name">${item.name}</div>
          <div class="search-result-category">${item.category}</div>
          <div class="search-result-price">$${item.price.toFixed(2)}</div>
          <div class="search-result-rating">
            ${this.generateStarRating(item.rating)}
          </div>
        </div>
      `;
      
      resultItem.addEventListener('click', () => {
        this.handleResultClick(item);
      });
      
      this.resultsContainer.appendChild(resultItem);
    });
    
    this.showResults();
  }
  
  generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (halfStar) {
      stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
  }
  
  handleResultClick(item) {
    // Navigate to product page
    window.location.href = `/product.html?id=${item.id}`;
  }
  
  handleKeyboardNavigation(e) {
    if (!this.resultsContainer.style.display || this.resultsContainer.style.display === 'none') {
      return;
    }
    
    const items = this.resultsContainer.querySelectorAll('.search-result-item');
    if (!items.length) return;
    
    const currentIndex = Array.from(items).findIndex(item => item.classList.contains('selected'));
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.selectResult(currentIndex < items.length - 1 ? currentIndex + 1 : 0, items);
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.selectResult(currentIndex > 0 ? currentIndex - 1 : items.length - 1, items);
        break;
      case 'Enter':
        if (currentIndex >= 0) {
          e.preventDefault();
          items[currentIndex].click();
        }
        break;
      case 'Escape':
        this.hideResults();
        break;
    }
  }
  
  selectResult(index, items) {
    items.forEach(item => item.classList.remove('selected'));
    items[index].classList.add('selected');
    items[index].scrollIntoView({ block: 'nearest' });
  }
  
  showResults() {
    this.resultsContainer.style.display = 'block';
  }
  
  hideResults() {
    this.resultsContainer.style.display = 'none';
  }
}

// Initialize search autocomplete when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Create search container if it doesn't exist
  if (!document.querySelector('#search-results')) {
    const searchResultsDiv = document.createElement('div');
    searchResultsDiv.id = 'search-results';
    document.querySelector('#search-input')?.parentNode.appendChild(searchResultsDiv);
  }
  
  new SearchAutocomplete();
  
  // Add search autocomplete styles if not already present
  if (!document.getElementById('search-autocomplete-styles')) {
    const style = document.createElement('style');
    style.id = 'search-autocomplete-styles';
    style.textContent = `
      .search-autocomplete-results {
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        max-height: 400px;
        overflow-y: auto;
        background: #fff;
        border-radius: 0 0 8px 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
      }
      
      .search-result-item {
        display: flex;
        padding: 12px;
        border-bottom: 1px solid #eee;
        cursor: pointer;
        transition: background-color 0.2s;
      }
      
      .search-result-item:last-child {
        border-bottom: none;
      }
      
      .search-result-item:hover,
      .search-result-item.selected {
        background-color: #f5f8ff;
      }
      
      .search-result-thumbnail {
        width: 60px;
        height: 60px;
        margin-right: 12px;
        flex-shrink: 0;
      }
      
      .search-result-thumbnail img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 4px;
      }
      
      .search-result-info {
        flex: 1;
      }
      
      .search-result-name {
        font-weight: 600;
        margin-bottom: 4px;
      }
      
      .search-result-category {
        color: #666;
        font-size: 0.85em;
        margin-bottom: 4px;
      }
      
      .search-result-price {
        font-weight: 600;
        color: #e63946;
      }
      
      .search-result-rating {
        color: #ffc107;
        font-size: 0.85em;
        margin-top: 4px;
      }
      
      .no-results {
        padding: 16px;
        text-align: center;
        color: #666;
      }
    `;
    document.head.appendChild(style);
  }
});