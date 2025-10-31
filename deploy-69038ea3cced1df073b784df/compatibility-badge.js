/**
 * Compatibility Badge System
 * Shows mount + sensor compatibility on product cards
 */

class CompatibilityBadge {
  constructor(options = {}) {
    this.options = {
      productCardSelector: '.product-card',
      badgePosition: 'top-right', // top-right, top-left, bottom-right, bottom-left
      apiEndpoint: '/api/compatibility',
      cacheExpiration: 3600000, // 1 hour in milliseconds
      ...options
    };
    
    this.compatibilityCache = new Map();
    this.mountTypes = {
      'canon-ef': { name: 'Canon EF', color: '#d60000' },
      'canon-rf': { name: 'Canon RF', color: '#d60000' },
      'nikon-f': { name: 'Nikon F', color: '#ffd100' },
      'nikon-z': { name: 'Nikon Z', color: '#ffd100' },
      'sony-e': { name: 'Sony E', color: '#0072ce' },
      'fuji-x': { name: 'Fuji X', color: '#0f2e3e' },
      'mft': { name: 'Micro 4/3', color: '#00a0df' },
      'l-mount': { name: 'L-Mount', color: '#7c878e' },
      'universal': { name: 'Universal', color: '#28a745' }
    };
    
    this.sensorTypes = {
      'full-frame': { name: 'Full Frame', abbreviation: 'FF' },
      'aps-c': { name: 'APS-C', abbreviation: 'APS-C' },
      'micro-four-thirds': { name: 'Micro 4/3', abbreviation: 'M4/3' },
      'medium-format': { name: 'Medium Format', abbreviation: 'MF' },
      'one-inch': { name: '1-inch', abbreviation: '1"' }
    };
    
    this.init();
  }
  
  init() {
    // Add styles
    this.addStyles();
    
    // Find all product cards and add badges
    this.addBadgesToCards();
    
    // Add mutation observer to handle dynamically added cards
    this.observeNewCards();
  }
  
  addStyles() {
    if (!document.getElementById('compatibility-badge-styles')) {
      const style = document.createElement('style');
      style.id = 'compatibility-badge-styles';
      style.textContent = `
        .compatibility-badge {
          position: absolute;
          z-index: 2;
          display: flex;
          align-items: center;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          color: white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s, opacity 0.2s;
          cursor: help;
        }
        
        .compatibility-badge.top-right {
          top: 10px;
          right: 10px;
        }
        
        .compatibility-badge.top-left {
          top: 10px;
          left: 10px;
        }
        
        .compatibility-badge.bottom-right {
          bottom: 10px;
          right: 10px;
        }
        
        .compatibility-badge.bottom-left {
          bottom: 10px;
          left: 10px;
        }
        
        .compatibility-badge:hover {
          transform: translateY(-2px);
        }
        
        .compatibility-badge .mount-icon {
          margin-right: 4px;
          font-size: 0.85rem;
        }
        
        .compatibility-badge .sensor-type {
          margin-left: 4px;
          background-color: rgba(255, 255, 255, 0.2);
          padding: 2px 4px;
          border-radius: 3px;
          font-size: 0.7rem;
        }
        
        .compatibility-tooltip {
          position: absolute;
          z-index: 100;
          width: 220px;
          background-color: white;
          border-radius: 6px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 12px;
          font-size: 0.85rem;
          color: #333;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.2s, visibility 0.2s;
          pointer-events: none;
        }
        
        .compatibility-tooltip.show {
          opacity: 1;
          visibility: visible;
        }
        
        .compatibility-tooltip h4 {
          margin: 0 0 8px 0;
          font-size: 0.95rem;
        }
        
        .compatibility-tooltip p {
          margin: 0 0 8px 0;
          line-height: 1.4;
        }
        
        .compatibility-tooltip .compatibility-list {
          margin: 8px 0;
        }
        
        .compatibility-tooltip .compatibility-item {
          display: flex;
          justify-content: space-between;
          padding: 4px 0;
          border-bottom: 1px solid #eee;
        }
        
        .compatibility-tooltip .compatibility-item:last-child {
          border-bottom: none;
        }
        
        .compatibility-tooltip .compatibility-status {
          display: flex;
          align-items: center;
        }
        
        .compatibility-tooltip .compatibility-status.compatible {
          color: #28a745;
        }
        
        .compatibility-tooltip .compatibility-status.partial {
          color: #ffc107;
        }
        
        .compatibility-tooltip .compatibility-status.incompatible {
          color: #dc3545;
        }
        
        .compatibility-tooltip .status-icon {
          margin-right: 4px;
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  addBadgesToCards() {
    const productCards = document.querySelectorAll(this.options.productCardSelector);
    productCards.forEach(card => this.addBadgeToCard(card));
  }
  
  addBadgeToCard(card) {
    // Skip if card already has a badge
    if (card.querySelector('.compatibility-badge')) return;
    
    // Get product ID
    const productId = card.dataset.productId || this.extractProductIdFromCard(card);
    if (!productId) return;
    
    // Get compatibility data
    this.getCompatibilityData(productId).then(data => {
      if (!data) return;
      
      // Create badge
      const badge = document.createElement('div');
      badge.className = `compatibility-badge ${this.options.badgePosition}`;
      badge.style.backgroundColor = this.getMountColor(data.mount);
      
      badge.innerHTML = `
        <span class="mount-icon"><i class="fas fa-camera"></i></span>
        <span class="mount-type">${this.getMountName(data.mount)}</span>
        <span class="sensor-type">${this.getSensorAbbreviation(data.sensor)}</span>
      `;
      
      // Add tooltip
      this.addTooltipToBadge(badge, data);
      
      // Add badge to card
      card.style.position = 'relative';
      card.appendChild(badge);
    });
  }
  
  addTooltipToBadge(badge, data) {
    const tooltip = document.createElement('div');
    tooltip.className = 'compatibility-tooltip';
    
    // Populate tooltip content
    tooltip.innerHTML = `
      <h4>Compatibility Info</h4>
      <p><strong>Mount:</strong> ${this.getMountName(data.mount)}</p>
      <p><strong>Sensor:</strong> ${this.getSensorName(data.sensor)}</p>
      
      <div class="compatibility-list">
        ${this.generateCompatibilityList(data)}
      </div>
      
      <p class="tooltip-note">${data.note || 'Hover over status icons for more details.'}</p>
    `;
    
    // Add tooltip to badge
    badge.appendChild(tooltip);
    
    // Add event listeners for tooltip
    badge.addEventListener('mouseenter', () => {
      const rect = badge.getBoundingClientRect();
      tooltip.style.top = '100%';
      tooltip.style.left = '0';
      
      // Adjust position if tooltip would go off screen
      const tooltipRect = tooltip.getBoundingClientRect();
      if (rect.left + tooltipRect.width > window.innerWidth) {
        tooltip.style.left = 'auto';
        tooltip.style.right = '0';
      }
      
      tooltip.classList.add('show');
    });
    
    badge.addEventListener('mouseleave', () => {
      tooltip.classList.remove('show');
    });
  }
  
  generateCompatibilityList(data) {
    if (!data.compatibleWith || data.compatibleWith.length === 0) {
      return '<div class="compatibility-item">No compatibility data available</div>';
    }
    
    return data.compatibleWith.map(item => {
      let statusClass = 'compatible';
      let statusIcon = '<i class="fas fa-check status-icon"></i>';
      let statusText = 'Compatible';
      
      if (item.status === 'partial') {
        statusClass = 'partial';
        statusIcon = '<i class="fas fa-exclamation-triangle status-icon"></i>';
        statusText = 'Partial';
      } else if (item.status === 'incompatible') {
        statusClass = 'incompatible';
        statusIcon = '<i class="fas fa-times status-icon"></i>';
        statusText = 'Incompatible';
      }
      
      return `
        <div class="compatibility-item">
          <span>${item.name}</span>
          <span class="compatibility-status ${statusClass}" title="${item.note || ''}">
            ${statusIcon} ${statusText}
          </span>
        </div>
      `;
    }).join('');
  }
  
  extractProductIdFromCard(card) {
    // Try to extract from URL in links
    const link = card.querySelector('a[href*="product"]');
    if (link) {
      const url = new URL(link.href, window.location.origin);
      const productId = url.searchParams.get('id');
      if (productId) return productId;
    }
    
    // Try to extract from card ID
    const cardId = card.id;
    if (cardId && cardId.startsWith('product-')) {
      return cardId.replace('product-', '');
    }
    
    return null;
  }
  
  async getCompatibilityData(productId) {
    // Check cache first
    if (this.compatibilityCache.has(productId)) {
      const cachedData = this.compatibilityCache.get(productId);
      if (Date.now() - cachedData.timestamp < this.options.cacheExpiration) {
        return cachedData.data;
      }
    }
    
    try {
      // In a real implementation, this would be an actual API call
      // For demo purposes, we'll simulate results
      const data = await this.simulateCompatibilityData(productId);
      
      // Cache the result
      this.compatibilityCache.set(productId, {
        data,
        timestamp: Date.now()
      });
      
      return data;
    } catch (error) {
      console.error('Error fetching compatibility data:', error);
      return null;
    }
  }
  
  simulateCompatibilityData(productId) {
    // This simulates an API response with compatibility data
    // In production, replace with actual API call
    return new Promise(resolve => {
      setTimeout(() => {
        // Generate random compatibility data based on product ID
        const productIdNum = parseInt(productId) || Math.floor(Math.random() * 100);
        
        // Determine mount and sensor type based on product ID
        let mount, sensor;
        
        if (productIdNum % 7 === 0) {
          mount = 'canon-rf';
          sensor = 'full-frame';
        } else if (productIdNum % 7 === 1) {
          mount = 'sony-e';
          sensor = productIdNum % 2 === 0 ? 'full-frame' : 'aps-c';
        } else if (productIdNum % 7 === 2) {
          mount = 'nikon-z';
          sensor = 'full-frame';
        } else if (productIdNum % 7 === 3) {
          mount = 'fuji-x';
          sensor = 'aps-c';
        } else if (productIdNum % 7 === 4) {
          mount = 'mft';
          sensor = 'micro-four-thirds';
        } else if (productIdNum % 7 === 5) {
          mount = 'l-mount';
          sensor = 'full-frame';
        } else {
          mount = 'universal';
          sensor = productIdNum % 3 === 0 ? 'full-frame' : 'aps-c';
        }
        
        // Generate compatible with data
        const compatibleWith = [];
        
        if (mount === 'canon-rf') {
          compatibleWith.push(
            { name: 'Canon RF Cameras', status: 'compatible', note: 'Native mount' },
            { name: 'Canon EF Cameras', status: 'partial', note: 'Requires adapter' },
            { name: 'Other Cameras', status: 'incompatible', note: 'Not compatible' }
          );
        } else if (mount === 'sony-e') {
          compatibleWith.push(
            { name: 'Sony E-Mount Cameras', status: 'compatible', note: 'Native mount' },
            { name: 'Sony A-Mount Cameras', status: 'partial', note: 'Requires LA-EA adapter' },
            { name: 'Other Cameras', status: 'incompatible', note: 'Not compatible' }
          );
        } else if (mount === 'nikon-z') {
          compatibleWith.push(
            { name: 'Nikon Z Cameras', status: 'compatible', note: 'Native mount' },
            { name: 'Nikon F Cameras', status: 'partial', note: 'Requires FTZ adapter' },
            { name: 'Other Cameras', status: 'incompatible', note: 'Not compatible' }
          );
        } else if (mount === 'universal') {
          compatibleWith.push(
            { name: 'All Camera Systems', status: 'compatible', note: 'Universal compatibility' }
          );
        } else {
          compatibleWith.push(
            { name: `${this.getMountName(mount)} Cameras`, status: 'compatible', note: 'Native mount' },
            { name: 'Other Cameras', status: 'incompatible', note: 'Not compatible' }
          );
        }
        
        resolve({
          mount,
          sensor,
          compatibleWith,
          note: this.generateCompatibilityNote(mount, sensor)
        });
      }, 100);
    });
  }
  
  generateCompatibilityNote(mount, sensor) {
    if (mount === 'universal') {
      return 'This accessory is compatible with all camera systems.';
    }
    
    if (mount === 'canon-rf' && sensor === 'full-frame') {
      return 'Designed for Canon RF full-frame cameras. Can be used on EF cameras with an adapter.';
    }
    
    if (mount === 'sony-e' && sensor === 'aps-c') {
      return 'Designed for Sony APS-C cameras. Will work on full-frame in crop mode.';
    }
    
    return `Designed for ${this.getMountName(mount)} ${this.getSensorName(sensor)} cameras.`;
  }
  
  getMountName(mountCode) {
    return this.mountTypes[mountCode]?.name || mountCode;
  }
  
  getMountColor(mountCode) {
    return this.mountTypes[mountCode]?.color || '#6c757d';
  }
  
  getSensorName(sensorCode) {
    return this.sensorTypes[sensorCode]?.name || sensorCode;
  }
  
  getSensorAbbreviation(sensorCode) {
    return this.sensorTypes[sensorCode]?.abbreviation || sensorCode;
  }
  
  observeNewCards() {
    // Create a mutation observer to detect new product cards
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check if the added node is a product card
              if (node.matches(this.options.productCardSelector)) {
                this.addBadgeToCard(node);
              }
              
              // Check for product cards within the added node
              const cards = node.querySelectorAll(this.options.productCardSelector);
              cards.forEach(card => this.addBadgeToCard(card));
            }
          });
        }
      });
    });
    
    // Start observing
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

// Initialize compatibility badges when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new CompatibilityBadge();
});