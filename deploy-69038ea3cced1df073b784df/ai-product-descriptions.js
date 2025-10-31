/**
 * AI-Generated Product Descriptions
 * Auto drafts for product descriptions, short ads, and social captions with editor approval
 */

class AIProductDescriptions {
  constructor(options = {}) {
    this.options = {
      apiEndpoint: '/api/ai-descriptions',
      editorSelector: '.product-description-editor',
      productId: null,
      productData: null,
      generationTypes: ['description', 'bullets', 'social', 'ads'],
      ...options
    };
    
    this.editor = document.querySelector(this.options.editorSelector);
    this.isGenerating = false;
    this.currentType = 'description';
    
    if (this.editor) {
      this.init();
    }
  }
  
  init() {
    // Create editor interface
    this.createEditorInterface();
    
    // Extract product data if not provided
    if (!this.options.productId || !this.options.productData) {
      this.extractProductData();
    }
    
    // Add event listeners
    this.addEventListeners();
  }
  
  createEditorInterface() {
    this.editor.innerHTML = `
      <div class="ai-editor-header">
        <h3>AI-Generated Content</h3>
        <div class="ai-label">AI-assisted <i class="fas fa-robot"></i></div>
      </div>
      
      <div class="ai-editor-tabs">
        <button class="ai-tab active" data-type="description">Description</button>
        <button class="ai-tab" data-type="bullets">Bullet Points</button>
        <button class="ai-tab" data-type="social">Social Posts</button>
        <button class="ai-tab" data-type="ads">Ad Copy</button>
      </div>
      
      <div class="ai-editor-content">
        <div class="ai-editor-actions">
          <button class="ai-generate-btn">
            <i class="fas fa-magic"></i> Generate
          </button>
          <div class="ai-tone-selector">
            <label>Tone:</label>
            <select class="ai-tone">
              <option value="professional">Professional</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="technical">Technical</option>
              <option value="casual">Casual</option>
            </select>
          </div>
        </div>
        
        <div class="ai-editor-workspace">
          <div class="ai-editor-loading">
            <div class="ai-loading-spinner"></div>
            <p>Generating content...</p>
          </div>
          
          <div class="ai-editor-result">
            <div class="ai-result-header">
              <span class="ai-suggestion-label">AI Suggestion - Please review</span>
              <div class="ai-result-actions">
                <button class="ai-regenerate-btn" title="Generate new version">
                  <i class="fas fa-redo-alt"></i>
                </button>
                <button class="ai-copy-btn" title="Copy to clipboard">
                  <i class="fas fa-copy"></i>
                </button>
                <button class="ai-approve-btn" title="Approve and use">
                  <i class="fas fa-check"></i>
                </button>
              </div>
            </div>
            
            <div class="ai-content-container">
              <textarea class="ai-content-editor" placeholder="AI-generated content will appear here"></textarea>
            </div>
          </div>
        </div>
        
        <div class="ai-editor-history">
          <h4>Previous Versions</h4>
          <div class="ai-history-items"></div>
        </div>
      </div>
    `;
    
    // Cache DOM elements
    this.tabButtons = this.editor.querySelectorAll('.ai-tab');
    this.generateBtn = this.editor.querySelector('.ai-generate-btn');
    this.toneSelector = this.editor.querySelector('.ai-tone');
    this.loadingElement = this.editor.querySelector('.ai-editor-loading');
    this.resultElement = this.editor.querySelector('.ai-editor-result');
    this.contentEditor = this.editor.querySelector('.ai-content-editor');
    this.regenerateBtn = this.editor.querySelector('.ai-regenerate-btn');
    this.copyBtn = this.editor.querySelector('.ai-copy-btn');
    this.approveBtn = this.editor.querySelector('.ai-approve-btn');
    this.historyContainer = this.editor.querySelector('.ai-history-items');
    
    // Initially hide loading and result
    this.loadingElement.style.display = 'none';
    this.resultElement.style.display = 'none';
  }
  
  extractProductData() {
    // Extract product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    this.options.productId = urlParams.get('id');
    
    // Extract basic product data from page
    this.options.productData = {
      name: document.querySelector('.product-title')?.textContent?.trim() || '',
      category: document.querySelector('.product-category')?.textContent?.trim() || '',
      price: document.querySelector('.product-price')?.textContent?.trim() || '',
      features: Array.from(document.querySelectorAll('.product-feature')).map(el => el.textContent.trim()),
      specs: {}
    };
    
    // Extract specs from spec table if available
    const specRows = document.querySelectorAll('.product-specs tr');
    specRows.forEach(row => {
      const label = row.querySelector('th')?.textContent?.trim();
      const value = row.querySelector('td')?.textContent?.trim();
      if (label && value) {
        this.options.productData.specs[label] = value;
      }
    });
  }
  
  addEventListeners() {
    // Tab switching
    this.tabButtons.forEach(tab => {
      tab.addEventListener('click', () => {
        this.tabButtons.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentType = tab.dataset.type;
        
        // Clear current result when switching tabs
        this.contentEditor.value = '';
        this.resultElement.style.display = 'none';
      });
    });
    
    // Generate button
    this.generateBtn.addEventListener('click', () => {
      this.generateContent();
    });
    
    // Regenerate button
    this.regenerateBtn.addEventListener('click', () => {
      this.generateContent();
    });
    
    // Copy button
    this.copyBtn.addEventListener('click', () => {
      this.copyToClipboard();
    });
    
    // Approve button
    this.approveBtn.addEventListener('click', () => {
      this.approveContent();
    });
  }
  
  async generateContent() {
    if (this.isGenerating) return;
    
    this.isGenerating = true;
    this.loadingElement.style.display = 'flex';
    this.resultElement.style.display = 'none';
    
    try {
      // In a real implementation, this would be an actual API call
      // For demo purposes, we'll simulate results
      const content = await this.simulateAIGeneration();
      
      // Display the generated content
      this.contentEditor.value = content;
      
      // Add to history
      this.addToHistory(content);
      
      // Show result
      this.resultElement.style.display = 'block';
    } catch (error) {
      console.error('Error generating content:', error);
      alert('Failed to generate content. Please try again.');
    } finally {
      this.isGenerating = false;
      this.loadingElement.style.display = 'none';
    }
  }
  
  simulateAIGeneration() {
    // This simulates an AI response
    // In production, replace with actual API call
    return new Promise(resolve => {
      const tone = this.toneSelector.value;
      const type = this.currentType;
      const productName = this.options.productData?.name || 'Canon EOS R5';
      
      setTimeout(() => {
        let content = '';
        
        switch (type) {
          case 'description':
            if (tone === 'professional') {
              content = `The ${productName} represents the pinnacle of imaging technology, offering exceptional performance for professionals and serious enthusiasts alike. Featuring a high-resolution sensor, advanced autofocus system, and robust build quality, this camera delivers outstanding image quality in a versatile package. Its intuitive controls and customizable interface allow for efficient operation in any shooting scenario, while the comprehensive feature set ensures you have all the tools needed to realize your creative vision.`;
            } else if (tone === 'enthusiastic') {
              content = `Prepare to be amazed by the incredible ${productName}! This game-changing camera will transform your photography with its mind-blowing image quality and lightning-fast performance! Packed with cutting-edge features and stunning innovations, it's the ultimate tool for capturing those once-in-a-lifetime moments with breathtaking clarity and detail. You'll be blown away by how this camera elevates your creative potential to new heights!`;
            } else if (tone === 'technical') {
              content = `The ${productName} incorporates a 45MP full-frame CMOS sensor with DIGIC X image processor, delivering 14-bit RAW output with 12 stops of dynamic range. Its autofocus system features 1,053 phase-detection points with 100% frame coverage and -6EV low-light sensitivity. Video capabilities include 8K30p and 4K120p recording with 10-bit 4:2:2 color sampling and Canon Log. Dual card slots (CFexpress Type B and UHS-II SD) ensure optimal data management for professional workflows.`;
            } else {
              content = `Looking for a camera that does it all? The ${productName} has got you covered! It's super easy to use but packs all the pro features you might need as you grow. Great photos, amazing video, and it connects to your phone in seconds to share your best shots. Perfect for everything from family events to serious creative projects when you're ready to take things up a notch.`;
            }
            break;
            
          case 'bullets':
            content = `• High-resolution sensor captures incredible detail and allows for extensive cropping\n• Advanced autofocus system with eye-detection for humans, animals, and birds\n• 8K video recording capability with professional-grade color options\n• Weather-sealed construction for reliable operation in challenging conditions\n• Dual card slots for backup and extended recording capacity\n• Improved ergonomics with intuitive button layout and customizable controls\n• Enhanced battery life for all-day shooting sessions\n• Built-in Wi-Fi and Bluetooth for seamless connectivity`;
            break;
            
          case 'social':
            if (tone === 'professional') {
              content = `Elevate your imaging capabilities with the new ${productName}. Designed for professionals who demand uncompromising quality and reliability. #ProfessionalPhotography #${productName.replace(/\s+/g, '')}`;
            } else if (tone === 'enthusiastic') {
              content = `😍 JUST ARRIVED! The incredible ${productName} is here and it's a GAME CHANGER! 🔥 Who else can't wait to create amazing content with this beauty? Double tap if you're as excited as we are! ✨ #NewGearDay #${productName.replace(/\s+/g, '')}`;
            } else if (tone === 'technical') {
              content = `Now testing: ${productName} with its 45MP sensor, 8K video, and improved AF algorithms. Initial results show 2-stop improvement in low light performance over previous generation. Full analysis coming soon. #CameraTesting #${productName.replace(/\s+/g, '')}`;
            } else {
              content = `Just got my hands on the new ${productName} and wow, the photos look amazing! So easy to use and the quality is 👌 Perfect for my upcoming vacation! #NewCamera #${productName.replace(/\s+/g, '')}`;
            }
            break;
            
          case 'ads':
            content = `INTRODUCING THE ${productName.toUpperCase()}\n\nCapture the moments that matter with unparalleled clarity and precision.\n\nUnleash your creativity with our most advanced camera system yet.\n\nLimited time offer: Free professional camera bag with purchase.\n\nShop now and elevate your photography journey.`;
            break;
        }
        
        resolve(content);
      }, 1500);
    });
  }
  
  addToHistory(content) {
    // Create history item
    const historyItem = document.createElement('div');
    historyItem.className = 'ai-history-item';
    
    // Truncate content for history display
    const truncatedContent = content.length > 100 ? content.substring(0, 100) + '...' : content;
    
    historyItem.innerHTML = `
      <div class="ai-history-content">${truncatedContent}</div>
      <div class="ai-history-meta">
        <span>${this.currentType} • ${this.toneSelector.value}</span>
        <span>${new Date().toLocaleTimeString()}</span>
      </div>
      <button class="ai-history-restore" title="Restore this version">
        <i class="fas fa-undo"></i>
      </button>
    `;
    
    // Add restore functionality
    historyItem.querySelector('.ai-history-restore').addEventListener('click', () => {
      this.contentEditor.value = content;
      this.resultElement.style.display = 'block';
    });
    
    // Add to history container
    this.historyContainer.prepend(historyItem);
    
    // Limit history items
    const historyItems = this.historyContainer.querySelectorAll('.ai-history-item');
    if (historyItems.length > 5) {
      historyItems[historyItems.length - 1].remove();
    }
  }
  
  copyToClipboard() {
    this.contentEditor.select();
    document.execCommand('copy');
    
    // Show feedback
    this.copyBtn.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => {
      this.copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
    }, 2000);
  }
  
  approveContent() {
    const content = this.contentEditor.value;
    
    // In a real implementation, this would save to the database
    // For demo purposes, we'll just show a notification
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = 'ai-approval-notification';
    notification.innerHTML = `
      <i class="fas fa-check-circle"></i>
      <span>Content approved and published</span>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after animation
    setTimeout(() => {
      notification.classList.add('show');
      
      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
          notification.remove();
        }, 300);
      }, 3000);
    }, 10);
    
    // Update product description on page if in description mode
    if (this.currentType === 'description') {
      const productDescription = document.querySelector('.product-description');
      if (productDescription) {
        productDescription.textContent = content;
      }
    }
    
    // Update bullet points if in bullets mode
    if (this.currentType === 'bullets') {
      const bulletContainer = document.querySelector('.product-features');
      if (bulletContainer) {
        const bullets = content.split('\n').filter(bullet => bullet.trim() !== '');
        bulletContainer.innerHTML = '';
        
        bullets.forEach(bullet => {
          const li = document.createElement('li');
          li.textContent = bullet.replace(/^•\s*/, '');
          bulletContainer.appendChild(li);
        });
      }
    }
  }
}

// Add styles
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('ai-descriptions-styles')) {
    const style = document.createElement('style');
    style.id = 'ai-descriptions-styles';
    style.textContent = `
      .product-description-editor {
        margin: 30px 0;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
        font-family: var(--font-primary, 'Inter', sans-serif);
      }
      
      .ai-editor-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        background-color: #f8f9fa;
        border-bottom: 1px solid #e0e0e0;
      }
      
      .ai-editor-header h3 {
        margin: 0;
        font-size: 1.2rem;
      }
      
      .ai-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.85rem;
        color: #6c757d;
        background-color: #e9ecef;
        padding: 4px 8px;
        border-radius: 4px;
      }
      
      .ai-editor-tabs {
        display: flex;
        border-bottom: 1px solid #e0e0e0;
        background-color: #f8f9fa;
      }
      
      .ai-tab {
        padding: 12px 16px;
        border: none;
        background: none;
        cursor: pointer;
        font-weight: 500;
        color: #495057;
        transition: all 0.2s;
      }
      
      .ai-tab:hover {
        background-color: #e9ecef;
      }
      
      .ai-tab.active {
        color: var(--color-primary, #3498db);
        border-bottom: 2px solid var(--color-primary, #3498db);
      }
      
      .ai-editor-content {
        padding: 16px;
      }
      
      .ai-editor-actions {
        display: flex;
        justify-content: space-between;
        margin-bottom: 16px;
      }
      
      .ai-generate-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        background-color: var(--color-primary, #3498db);
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        transition: background-color 0.2s;
      }
      
      .ai-generate-btn:hover {
        background-color: var(--color-primary-dark, #2980b9);
      }
      
      .ai-tone-selector {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .ai-tone {
        padding: 8px;
        border: 1px solid #ced4da;
        border-radius: 4px;
      }
      
      .ai-editor-workspace {
        position: relative;
        min-height: 200px;
        margin-bottom: 20px;
      }
      
      .ai-editor-loading {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background-color: rgba(255, 255, 255, 0.9);
        z-index: 10;
      }
      
      .ai-loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(0, 0, 0, 0.1);
        border-radius: 50%;
        border-top-color: var(--color-primary, #3498db);
        animation: spin 1s ease-in-out infinite;
        margin-bottom: 10px;
      }
      
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      
      .ai-editor-result {
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        overflow: hidden;
      }
      
      .ai-result-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 16px;
        background-color: #f8f9fa;
        border-bottom: 1px solid #e0e0e0;
      }
      
      .ai-suggestion-label {
        font-size: 0.85rem;
        color: #6c757d;
      }
      
      .ai-result-actions {
        display: flex;
        gap: 8px;
      }
      
      .ai-result-actions button {
        width: 30px;
        height: 30px;
        border: none;
        background-color: transparent;
        border-radius: 4px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6c757d;
        transition: all 0.2s;
      }
      
      .ai-result-actions button:hover {
        background-color: #e9ecef;
        color: #212529;
      }
      
      .ai-approve-btn {
        color: #28a745 !important;
      }
      
      .ai-approve-btn:hover {
        background-color: #d4edda !important;
        color: #155724 !important;
      }
      
      .ai-content-container {
        padding: 16px;
      }
      
      .ai-content-editor {
        width: 100%;
        min-height: 150px;
        padding: 12px;
        border: 1px solid #ced4da;
        border-radius: 4px;
        font-family: inherit;
        line-height: 1.5;
        resize: vertical;
      }
      
      .ai-editor-history {
        margin-top: 30px;
      }
      
      .ai-editor-history h4 {
        font-size: 1rem;
        margin-bottom: 12px;
        color: #495057;
      }
      
      .ai-history-items {
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-height: 300px;
        overflow-y: auto;
      }
      
      .ai-history-item {
        display: flex;
        flex-direction: column;
        padding: 12px;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        background-color: #f8f9fa;
        position: relative;
      }
      
      .ai-history-content {
        font-size: 0.9rem;
        margin-bottom: 8px;
        color: #495057;
        white-space: pre-line;
        line-height: 1.4;
      }
      
      .ai-history-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        color: #6c757d;
      }
      
      .ai-history-restore {
        position: absolute;
        top: 10px;
        right: 10px;
        width: 24px;
        height: 24px;
        border: none;
        background-color: transparent;
        border-radius: 4px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6c757d;
        opacity: 0;
        transition: all 0.2s;
      }
      
      .ai-history-item:hover .ai-history-restore {
        opacity: 1;
      }
      
      .ai-history-restore:hover {
        background-color: #e9ecef;
        color: #212529;
      }
      
      .ai-approval-notification {
        position: fixed;
        bottom: 20px;
        right: 20px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 20px;
        background-color: #d4edda;
        color: #155724;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transform: translateY(100px);
        opacity: 0;
        transition: all 0.3s ease;
        z-index: 9999;
      }
      
      .ai-approval-notification.show {
        transform: translateY(0);
        opacity: 1;
      }
      
      .ai-approval-notification i {
        font-size: 1.2rem;
      }
      
      /* Responsive adjustments */
      @media (max-width: 768px) {
        .ai-editor-actions {
          flex-direction: column;
          gap: 10px;
        }
        
        .ai-editor-tabs {
          overflow-x: auto;
          white-space: nowrap;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  // Initialize on admin product edit pages
  const adminProductEdit = document.querySelector('.admin-product-edit');
  if (adminProductEdit) {
    // Create editor container if it doesn't exist
    if (!document.querySelector('.product-description-editor')) {
      const editorContainer = document.createElement('div');
      editorContainer.className = 'product-description-editor';
      adminProductEdit.appendChild(editorContainer);
    }
    
    // Initialize editor
    new AIProductDescriptions();
  }
});