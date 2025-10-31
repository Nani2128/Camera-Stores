/**
 * LensAssist - Conversational Shopping Agent
 * A chat + voice + image input assistant that recommends products,
 * checks compatibility, and helps complete checkout
 */

class LensAssist {
  constructor(options = {}) {
    this.options = {
      containerSelector: '#lens-assist-container',
      apiEndpoint: '/api/lens-assist',
      welcomeMessage: 'Hi! I\'m LensAssist, your camera shopping expert. How can I help you today?',
      placeholderText: 'Ask about cameras, lenses, or photography...',
      voiceEnabled: true,
      imageInputEnabled: true,
      suggestedPrompts: [
        'What camera is best for beginners?',
        'Recommend a portrait lens for Sony A7',
        'Compare Canon R5 vs Nikon Z7',
        'What fits in a small camera bag?'
      ],
      ...options
    };
    
    this.isOpen = false;
    this.isListening = false;
    this.conversation = [];
    this.audioRecorder = null;
    this.speechRecognition = null;
    this.productDatabase = null;
    this.compatibilityEngine = null;
    
    this.init();
  }
  
  async init() {
    this.createUI();
    this.addEventListeners();
    await this.loadResources();
    this.addChatButton();
  }
  
  createUI() {
    // Create main container if it doesn't exist
    let container = document.querySelector(this.options.containerSelector);
    if (!container) {
      container = document.createElement('div');
      container.id = this.options.containerSelector.substring(1);
      document.body.appendChild(container);
    }
    
    // Add styles
    this.addStyles();
    
    // Create chat interface
    container.innerHTML = `
      <div class="lens-assist-wrapper">
        <div class="lens-assist-header">
          <div class="lens-assist-title">
            <div class="lens-assist-logo">
              <i class="fas fa-camera-retro"></i>
            </div>
            <h3>LensAssist</h3>
          </div>
          <div class="lens-assist-controls">
            <button class="lens-assist-minimize" title="Minimize">
              <i class="fas fa-minus"></i>
            </button>
            <button class="lens-assist-close" title="Close">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        
        <div class="lens-assist-body">
          <div class="lens-assist-messages" id="lens-assist-messages"></div>
          
          <div class="lens-assist-suggested-prompts">
            ${this.renderSuggestedPrompts()}
          </div>
        </div>
        
        <div class="lens-assist-footer">
          <div class="lens-assist-input-container">
            <textarea 
              class="lens-assist-input" 
              id="lens-assist-input" 
              placeholder="${this.options.placeholderText}" 
              rows="1"
            ></textarea>
            
            <div class="lens-assist-input-buttons">
              ${this.options.imageInputEnabled ? `
                <button class="lens-assist-image-btn" title="Upload an image">
                  <i class="fas fa-image"></i>
                </button>
              ` : ''}
              
              ${this.options.voiceEnabled ? `
                <button class="lens-assist-voice-btn" title="Voice input">
                  <i class="fas fa-microphone"></i>
                </button>
              ` : ''}
              
              <button class="lens-assist-send-btn" title="Send message">
                <i class="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <input type="file" id="lens-assist-image-input" accept="image/*" style="display: none;">
    `;
    
    // Add initial welcome message
    this.addMessage({
      type: 'assistant',
      content: this.options.welcomeMessage
    });
  }
  
  addStyles() {
    if (!document.getElementById('lens-assist-styles')) {
      const style = document.createElement('style');
      style.id = 'lens-assist-styles';
      style.textContent = `
        .lens-assist-wrapper {
          font-family: var(--font-primary, 'Inter', sans-serif);
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 380px;
          height: 600px;
          background-color: white;
          border-radius: 12px;
          box-shadow: 0 5px 25px rgba(0, 0, 0, 0.15);
          display: flex;
          flex-direction: column;
          z-index: 1000;
          overflow: hidden;
          transition: transform 0.3s ease, opacity 0.3s ease;
        }
        
        .lens-assist-wrapper.minimized {
          transform: translateY(calc(100% - 60px));
        }
        
        .lens-assist-wrapper.hidden {
          transform: translateY(100%);
          opacity: 0;
          pointer-events: none;
        }
        
        .lens-assist-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          background-color: var(--primary-color, #3a86ff);
          color: white;
          border-top-left-radius: 12px;
          border-top-right-radius: 12px;
        }
        
        .lens-assist-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .lens-assist-logo {
          font-size: 1.2rem;
        }
        
        .lens-assist-title h3 {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 600;
        }
        
        .lens-assist-controls {
          display: flex;
          gap: 10px;
        }
        
        .lens-assist-controls button {
          background: none;
          border: none;
          color: white;
          font-size: 0.9rem;
          cursor: pointer;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s ease;
        }
        
        .lens-assist-controls button:hover {
          background-color: rgba(255, 255, 255, 0.2);
        }
        
        .lens-assist-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        
        .lens-assist-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .lens-assist-message {
          display: flex;
          flex-direction: column;
          max-width: 80%;
        }
        
        .lens-assist-message.user {
          align-self: flex-end;
        }
        
        .lens-assist-message.assistant {
          align-self: flex-start;
        }
        
        .lens-assist-message-content {
          padding: 12px 16px;
          border-radius: 18px;
          font-size: 0.95rem;
          line-height: 1.4;
        }
        
        .lens-assist-message.user .lens-assist-message-content {
          background-color: var(--primary-color, #3a86ff);
          color: white;
          border-bottom-right-radius: 4px;
        }
        
        .lens-assist-message.assistant .lens-assist-message-content {
          background-color: var(--light-color, #f0f2f5);
          color: var(--text-color, #333);
          border-bottom-left-radius: 4px;
        }
        
        .lens-assist-message-time {
          font-size: 0.75rem;
          color: var(--text-muted, #6c757d);
          margin-top: 5px;
          align-self: flex-end;
        }
        
        .lens-assist-message.user .lens-assist-message-time {
          margin-right: 5px;
        }
        
        .lens-assist-message.assistant .lens-assist-message-time {
          margin-left: 5px;
        }
        
        .lens-assist-message-image {
          max-width: 200px;
          max-height: 150px;
          border-radius: 8px;
          margin-top: 8px;
        }
        
        .lens-assist-product-card {
          background-color: white;
          border-radius: 8px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
          margin-top: 10px;
          overflow: hidden;
        }
        
        .lens-assist-product-image {
          width: 100%;
          height: 120px;
          object-fit: cover;
        }
        
        .lens-assist-product-info {
          padding: 10px;
        }
        
        .lens-assist-product-title {
          font-weight: 600;
          margin-bottom: 5px;
          font-size: 0.9rem;
        }
        
        .lens-assist-product-price {
          color: var(--primary-color, #3a86ff);
          font-weight: 700;
          font-size: 1rem;
        }
        
        .lens-assist-product-actions {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }
        
        .lens-assist-product-btn {
          flex: 1;
          padding: 6px 0;
          font-size: 0.8rem;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
          transition: background-color 0.2s ease;
        }
        
        .lens-assist-view-btn {
          background-color: var(--light-color, #f0f2f5);
          color: var(--text-color, #333);
        }
        
        .lens-assist-view-btn:hover {
          background-color: var(--border-color, #ced4da);
        }
        
        .lens-assist-cart-btn {
          background-color: var(--primary-color, #3a86ff);
          color: white;
        }
        
        .lens-assist-cart-btn:hover {
          background-color: var(--primary-dark, #2970d9);
        }
        
        .lens-assist-suggested-prompts {
          padding: 10px 20px;
          display: flex;
          gap: 10px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        
        .lens-assist-suggested-prompts::-webkit-scrollbar {
          display: none;
        }
        
        .lens-assist-prompt {
          padding: 8px 12px;
          background-color: var(--light-color, #f0f2f5);
          border-radius: 16px;
          font-size: 0.85rem;
          white-space: nowrap;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        
        .lens-assist-prompt:hover {
          background-color: var(--border-color, #ced4da);
        }
        
        .lens-assist-footer {
          padding: 15px 20px;
          border-top: 1px solid var(--border-color, #ced4da);
        }
        
        .lens-assist-input-container {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          background-color: var(--light-color, #f0f2f5);
          border-radius: 24px;
          padding: 8px 16px;
        }
        
        .lens-assist-input {
          flex: 1;
          border: none;
          background: none;
          resize: none;
          max-height: 100px;
          font-family: inherit;
          font-size: 0.95rem;
          padding: 8px 0;
          outline: none;
        }
        
        .lens-assist-input-buttons {
          display: flex;
          gap: 8px;
        }
        
        .lens-assist-input-buttons button {
          background: none;
          border: none;
          color: var(--text-muted, #6c757d);
          font-size: 1rem;
          cursor: pointer;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s ease, color 0.2s ease;
        }
        
        .lens-assist-input-buttons button:hover {
          background-color: rgba(0, 0, 0, 0.05);
          color: var(--primary-color, #3a86ff);
        }
        
        .lens-assist-voice-btn.active {
          color: var(--danger-color, #dc3545);
          animation: pulse 1.5s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        
        .lens-assist-typing {
          display: flex;
          gap: 4px;
          padding: 12px 16px;
          background-color: var(--light-color, #f0f2f5);
          border-radius: 18px;
          border-bottom-left-radius: 4px;
          align-self: flex-start;
          margin-top: 10px;
        }
        
        .lens-assist-typing-dot {
          width: 8px;
          height: 8px;
          background-color: var(--text-muted, #6c757d);
          border-radius: 50%;
          animation: typing-dot 1.4s infinite ease-in-out both;
        }
        
        .lens-assist-typing-dot:nth-child(1) {
          animation-delay: -0.32s;
        }
        
        .lens-assist-typing-dot:nth-child(2) {
          animation-delay: -0.16s;
        }
        
        @keyframes typing-dot {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        
        .lens-assist-chat-button {
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 60px;
          height: 60px;
          border-radius: 30px;
          background-color: var(--primary-color, #3a86ff);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          z-index: 999;
        }
        
        .lens-assist-chat-button:hover {
          transform: translateY(-5px);
          box-shadow: 0 6px 15px rgba(0, 0, 0, 0.2);
        }
        
        .lens-assist-chat-button i {
          font-size: 1.5rem;
        }
        
        .lens-assist-chat-button.hidden {
          display: none;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .lens-assist-wrapper {
            width: 100%;
            height: 100%;
            bottom: 0;
            right: 0;
            border-radius: 0;
          }
          
          .lens-assist-header {
            border-radius: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  renderSuggestedPrompts() {
    return this.options.suggestedPrompts.map(prompt => 
      `<div class="lens-assist-prompt">${prompt}</div>`
    ).join('');
  }
  
  addEventListeners() {
    // Get elements
    const minimizeBtn = document.querySelector('.lens-assist-minimize');
    const closeBtn = document.querySelector('.lens-assist-close');
    const input = document.querySelector('#lens-assist-input');
    const sendBtn = document.querySelector('.lens-assist-send-btn');
    const imageBtn = document.querySelector('.lens-assist-image-btn');
    const voiceBtn = document.querySelector('.lens-assist-voice-btn');
    const imageInput = document.querySelector('#lens-assist-image-input');
    const suggestedPrompts = document.querySelectorAll('.lens-assist-prompt');
    
    // Minimize button
    if (minimizeBtn) {
      minimizeBtn.addEventListener('click', () => {
        const wrapper = document.querySelector('.lens-assist-wrapper');
        wrapper.classList.toggle('minimized');
      });
    }
    
    // Close button
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.hideChat();
      });
    }
    
    // Send button
    if (sendBtn && input) {
      sendBtn.addEventListener('click', () => {
        this.sendMessage();
      });
    }
    
    // Input keypress (Enter to send)
    if (input) {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
      
      // Auto-resize textarea
      input.addEventListener('input', () => {
        input.style.height = 'auto';
        input.style.height = (input.scrollHeight) + 'px';
      });
    }
    
    // Image button
    if (imageBtn && imageInput) {
      imageBtn.addEventListener('click', () => {
        imageInput.click();
      });
      
      imageInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.handleImageUpload(e.target.files[0]);
        }
      });
    }
    
    // Voice button
    if (voiceBtn && this.options.voiceEnabled) {
      voiceBtn.addEventListener('click', () => {
        if (this.isListening) {
          this.stopVoiceInput();
        } else {
          this.startVoiceInput();
        }
      });
    }
    
    // Suggested prompts
    suggestedPrompts.forEach(prompt => {
      prompt.addEventListener('click', () => {
        if (input) {
          input.value = prompt.textContent;
          input.dispatchEvent(new Event('input'));
          this.sendMessage();
        }
      });
    });
  }
  
  async loadResources() {
    try {
      // In a real implementation, load product database and compatibility engine
      // For demo purposes, we'll simulate loading
      await this.simulateResourceLoading();
    } catch (error) {
      console.error('Error loading LensAssist resources:', error);
    }
  }
  
  simulateResourceLoading() {
    return new Promise(resolve => {
      setTimeout(() => {
        this.productDatabase = {
          getProductById: this.simulateGetProductById.bind(this),
          searchProducts: this.simulateSearchProducts.bind(this),
          getCompatibleProducts: this.simulateGetCompatibleProducts.bind(this)
        };
        
        this.compatibilityEngine = {
          checkCompatibility: this.simulateCheckCompatibility.bind(this),
          suggestAlternatives: this.simulateSuggestAlternatives.bind(this)
        };
        
        resolve();
      }, 1000);
    });
  }
  
  simulateGetProductById(id) {
    // Simulate product database lookup
    const products = this.generateSampleProducts();
    return products.find(p => p.id === id) || null;
  }
  
  simulateSearchProducts(query) {
    // Simulate product search
    const products = this.generateSampleProducts();
    query = query.toLowerCase();
    
    return products.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.category.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );
  }
  
  simulateGetCompatibleProducts(productId, category) {
    // Simulate getting compatible products
    const products = this.generateSampleProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) return [];
    
    // Filter by category and compatibility
    return products.filter(p => 
      p.category === category && 
      p.compatibleWith.includes(product.mount || 'universal')
    );
  }
  
  simulateCheckCompatibility(product1Id, product2Id) {
    // Simulate compatibility check
    const products = this.generateSampleProducts();
    const product1 = products.find(p => p.id === product1Id);
    const product2 = products.find(p => p.id === product2Id);
    
    if (!product1 || !product2) return { compatible: false, reason: 'Product not found' };
    
    // Check if products are compatible
    if (product1.category === 'Camera' && product2.category === 'Lens') {
      return {
        compatible: product2.compatibleWith.includes(product1.mount),
        reason: product2.compatibleWith.includes(product1.mount) 
          ? 'Mount types match' 
          : `Lens mount (${product2.mount}) is not compatible with camera mount (${product1.mount})`
      };
    }
    
    return { compatible: true, reason: 'Products are compatible' };
  }
  
  simulateSuggestAlternatives(productId) {
    // Simulate suggesting alternative products
    const products = this.generateSampleProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) return [];
    
    // Find similar products in the same category
    return products.filter(p => 
      p.id !== productId && 
      p.category === product.category &&
      (Math.abs(p.price - product.price) < product.price * 0.3) // Within 30% price range
    ).slice(0, 3);
  }
  
  generateSampleProducts() {
    // Generate sample products for demonstration
    return [
      {
        id: 'cam1',
        name: 'Canon EOS R5',
        category: 'Camera',
        description: 'Professional full-frame mirrorless camera with 8K video',
        price: 3899,
        mount: 'canon-rf',
        sensor: 'full-frame',
        imageUrl: 'https://source.unsplash.com/300x300/?canon-camera',
        compatibleWith: ['canon-rf']
      },
      {
        id: 'cam2',
        name: 'Sony A7 IV',
        category: 'Camera',
        description: 'Full-frame mirrorless camera with advanced autofocus',
        price: 2499,
        mount: 'sony-e',
        sensor: 'full-frame',
        imageUrl: 'https://source.unsplash.com/300x300/?sony-camera',
        compatibleWith: ['sony-e']
      },
      {
        id: 'cam3',
        name: 'Nikon Z6 II',
        category: 'Camera',
        description: 'Versatile full-frame mirrorless camera for photo and video',
        price: 1999,
        mount: 'nikon-z',
        sensor: 'full-frame',
        imageUrl: 'https://source.unsplash.com/300x300/?nikon-camera',
        compatibleWith: ['nikon-z']
      },
      {
        id: 'lens1',
        name: 'Canon RF 24-70mm f/2.8L IS USM',
        category: 'Lens',
        description: 'Professional standard zoom lens for RF mount',
        price: 2399,
        mount: 'canon-rf',
        imageUrl: 'https://source.unsplash.com/300x300/?canon-lens',
        compatibleWith: ['canon-rf']
      },
      {
        id: 'lens2',
        name: 'Sony FE 24-70mm f/2.8 GM',
        category: 'Lens',
        description: 'G Master standard zoom lens with exceptional resolution',
        price: 2199,
        mount: 'sony-e',
        imageUrl: 'https://source.unsplash.com/300x300/?sony-lens',
        compatibleWith: ['sony-e']
      },
      {
        id: 'lens3',
        name: 'Nikon NIKKOR Z 24-70mm f/2.8 S',
        category: 'Lens',
        description: 'Professional standard zoom for Z mount cameras',
        price: 2299,
        mount: 'nikon-z',
        imageUrl: 'https://source.unsplash.com/300x300/?nikon-lens',
        compatibleWith: ['nikon-z']
      },
      {
        id: 'acc1',
        name: 'Peak Design Everyday Backpack',
        category: 'Bag',
        description: 'Versatile camera backpack with customizable dividers',
        price: 259,
        imageUrl: 'https://source.unsplash.com/300x300/?camera-bag',
        compatibleWith: ['universal']
      },
      {
        id: 'acc2',
        name: 'Manfrotto Befree Advanced Travel Tripod',
        category: 'Tripod',
        description: 'Lightweight and compact travel tripod',
        price: 189,
        imageUrl: 'https://source.unsplash.com/300x300/?tripod',
        compatibleWith: ['universal']
      }
    ];
  }
  
  addChatButton() {
    // Create chat button if it doesn't exist
    if (!document.querySelector('.lens-assist-chat-button')) {
      const chatButton = document.createElement('div');
      chatButton.className = 'lens-assist-chat-button';
      chatButton.innerHTML = '<i class="fas fa-comments"></i>';
      chatButton.addEventListener('click', () => {
        this.showChat();
      });
      document.body.appendChild(chatButton);
    }
  }
  
  showChat() {
    const wrapper = document.querySelector('.lens-assist-wrapper');
    const chatButton = document.querySelector('.lens-assist-chat-button');
    
    if (wrapper && chatButton) {
      wrapper.classList.remove('hidden');
      chatButton.classList.add('hidden');
      this.isOpen = true;
      
      // Focus input
      setTimeout(() => {
        const input = document.querySelector('#lens-assist-input');
        if (input) input.focus();
      }, 300);
    }
  }
  
  hideChat() {
    const wrapper = document.querySelector('.lens-assist-wrapper');
    const chatButton = document.querySelector('.lens-assist-chat-button');
    
    if (wrapper && chatButton) {
      wrapper.classList.add('hidden');
      chatButton.classList.remove('hidden');
      this.isOpen = false;
    }
  }
  
  sendMessage() {
    const input = document.querySelector('#lens-assist-input');
    if (!input || !input.value.trim()) return;
    
    const message = input.value.trim();
    input.value = '';
    input.style.height = 'auto';
    
    // Add user message to conversation
    this.addMessage({
      type: 'user',
      content: message
    });
    
    // Process message and generate response
    this.processMessage(message);
  }
  
  addMessage(message) {
    const messagesContainer = document.querySelector('#lens-assist-messages');
    if (!messagesContainer) return;
    
    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `lens-assist-message ${message.type}`;
    
    // Format time
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add content
    let contentHtml = `<div class="lens-assist-message-content">${this.formatMessageContent(message.content)}</div>`;
    
    // Add image if present
    if (message.image) {
      contentHtml += `<img src="${message.image}" alt="Shared image" class="lens-assist-message-image">`;
    }
    
    // Add product card if present
    if (message.product) {
      contentHtml += this.renderProductCard(message.product);
    }
    
    // Add time
    contentHtml += `<div class="lens-assist-message-time">${time}</div>`;
    
    messageEl.innerHTML = contentHtml;
    
    // Add to container
    messagesContainer.appendChild(messageEl);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Add to conversation history
    this.conversation.push({
      ...message,
      timestamp: new Date()
    });
  }
  
  formatMessageContent(content) {
    // Convert URLs to links
    content = content.replace(
      /(https?:\/\/[^\s]+)/g, 
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    
    // Convert line breaks to <br>
    content = content.replace(/\n/g, '<br>');
    
    return content;
  }
  
  renderProductCard(product) {
    return `
      <div class="lens-assist-product-card">
        <img src="${product.imageUrl}" alt="${product.name}" class="lens-assist-product-image">
        <div class="lens-assist-product-info">
          <div class="lens-assist-product-title">${product.name}</div>
          <div class="lens-assist-product-price">$${product.price.toLocaleString()}</div>
          <div class="lens-assist-product-actions">
            <button class="lens-assist-product-btn lens-assist-view-btn" data-product-id="${product.id}">View Details</button>
            <button class="lens-assist-product-btn lens-assist-cart-btn" data-product-id="${product.id}">Add to Cart</button>
          </div>
        </div>
      </div>
    `;
  }
  
  showTypingIndicator() {
    const messagesContainer = document.querySelector('#lens-assist-messages');
    if (!messagesContainer) return;
    
    // Create typing indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'lens-assist-typing';
    typingEl.id = 'lens-assist-typing';
    typingEl.innerHTML = `
      <div class="lens-assist-typing-dot"></div>
      <div class="lens-assist-typing-dot"></div>
      <div class="lens-assist-typing-dot"></div>
    `;
    
    // Add to container
    messagesContainer.appendChild(typingEl);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
  
  hideTypingIndicator() {
    const typingEl = document.querySelector('#lens-assist-typing');
    if (typingEl) {
      typingEl.remove();
    }
  }
  
  async processMessage(message) {
    // Show typing indicator
    this.showTypingIndicator();
    
    try {
      // In a real implementation, this would call the API with the message
      // For demo purposes, we'll simulate API response
      const response = await this.simulateProcessMessage(message);
      
      // Hide typing indicator
      this.hideTypingIndicator();
      
      // Add assistant response
      this.addMessage({
        type: 'assistant',
        content: response.text,
        product: response.product
      });
      
      // Add product action event listeners
      this.addProductActionListeners();
    } catch (error) {
      console.error('Error processing message:', error);
      
      // Hide typing indicator
      this.hideTypingIndicator();
      
      // Add error message
      this.addMessage({
        type: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.'
      });
    }
  }
  
  simulateProcessMessage(message) {
    return new Promise(resolve => {
      // Simulate processing time
      setTimeout(() => {
        // Process message based on content
        const lowerMessage = message.toLowerCase();
        
        // Check for product recommendations
        if (lowerMessage.includes('recommend') || lowerMessage.includes('suggest') || lowerMessage.includes('best')) {
          if (lowerMessage.includes('camera') || lowerMessage.includes('cameras')) {
            // Camera recommendation
            const product = this.simulateGetProductById('cam2'); // Sony A7 IV
            resolve({
              text: 'Based on your needs, I recommend the Sony A7 IV. It\'s a versatile full-frame mirrorless camera with excellent autofocus and image quality. Great for both photography and video.',
              product
            });
          } else if (lowerMessage.includes('lens') || lowerMessage.includes('lenses')) {
            // Lens recommendation
            if (lowerMessage.includes('sony')) {
              const product = this.simulateGetProductById('lens2'); // Sony lens
              resolve({
                text: 'For Sony cameras, the Sony FE 24-70mm f/2.8 GM is an excellent choice. It\'s a versatile zoom lens with exceptional image quality that works well for portraits, landscapes, and everyday photography.',
                product
              });
            } else {
              const product = this.simulateGetProductById('lens1'); // Canon lens
              resolve({
                text: 'I recommend the Canon RF 24-70mm f/2.8L IS USM. It\'s a professional-grade standard zoom lens with image stabilization and excellent optics.',
                product
              });
            }
          } else if (lowerMessage.includes('bag') || lowerMessage.includes('backpack')) {
            // Bag recommendation
            const product = this.simulateGetProductById('acc1'); // Peak Design bag
            resolve({
              text: 'The Peak Design Everyday Backpack is an excellent choice for carrying your camera gear. It has customizable dividers, multiple access points, and a comfortable design for all-day wear.',
              product
            });
          } else if (lowerMessage.includes('tripod')) {
            // Tripod recommendation
            const product = this.simulateGetProductById('acc2'); // Manfrotto tripod
            resolve({
              text: 'I recommend the Manfrotto Befree Advanced Travel Tripod. It\'s lightweight yet sturdy, making it perfect for travel photography while still providing the stability you need.',
              product
            });
          } else {
            // General recommendation
            resolve({
              text: 'I\'d be happy to recommend products for you. Could you tell me what type of photography you do most often, and what your budget range is?'
            });
          }
        }
        // Check for compatibility questions
        else if (lowerMessage.includes('compatible') || lowerMessage.includes('work with') || lowerMessage.includes('fit')) {
          if ((lowerMessage.includes('sony') && lowerMessage.includes('canon')) || 
              (lowerMessage.includes('nikon') && lowerMessage.includes('sony'))) {
            resolve({
              text: 'Different brand lenses typically aren\'t directly compatible with other brand cameras. However, you can use adapters in many cases, though you might lose some functionality like autofocus or image stabilization. Would you like me to recommend some compatible options instead?'
            });
          } else if (lowerMessage.includes('sony') && lowerMessage.includes('lens')) {
            resolve({
              text: 'Sony E-mount lenses are compatible with all Sony mirrorless cameras. Full-frame (FE) lenses work on both full-frame and APS-C bodies, while APS-C (E) lenses will cause vignetting on full-frame bodies unless used in crop mode.'
            });
          } else {
            resolve({
              text: 'Compatibility depends on the specific mount system of your camera and lens. Could you tell me which camera model you have, and which lens you\'re interested in?'
            });
          }
        }
        // Check for comparison questions
        else if (lowerMessage.includes('compare') || lowerMessage.includes('difference') || lowerMessage.includes('vs') || lowerMessage.includes('versus')) {
          if (lowerMessage.includes('canon') && lowerMessage.includes('sony')) {
            resolve({
              text: 'Canon and Sony both make excellent cameras, but they have different strengths. Canon RF cameras typically have better ergonomics and menu systems, while Sony cameras often lead in autofocus technology and sensor performance. Canon has a growing RF lens lineup, while Sony has a more mature E-mount ecosystem with many third-party options.'
            });
          } else if (lowerMessage.includes('mirrorless') && lowerMessage.includes('dslr')) {
            resolve({
              text: 'Mirrorless cameras are generally more compact, have better video capabilities, and offer features like electronic viewfinders and in-body image stabilization. DSLRs typically have better battery life, optical viewfinders (which some photographers prefer), and a more extensive used lens market. Most manufacturers are now focusing on mirrorless systems for future development.'
            });
          } else {
            resolve({
              text: 'I\'d be happy to compare specific products for you. Could you tell me which models you\'re interested in comparing?'
            });
          }
        }
        // Check for beginner questions
        else if (lowerMessage.includes('beginner') || lowerMessage.includes('start') || lowerMessage.includes('new to')) {
          resolve({
            text: 'For beginners, I recommend starting with a mirrorless camera like the Sony A6400, Canon EOS RP, or Fujifilm X-T30. These are user-friendly while still offering room to grow. Pair it with a versatile zoom lens (like a 18-55mm or 24-70mm) to start. Would you like specific recommendations based on your budget and what you want to photograph?'
          });
        }
        // Default response
        else {
          resolve({
            text: 'I can help you find the perfect camera gear for your needs. I can recommend products, check compatibility, compare options, or answer questions about photography. What would you like to know?'
          });
        }
      }, 1500);
    });
  }
  
  addProductActionListeners() {
    // Add event listeners to product buttons
    const viewButtons = document.querySelectorAll('.lens-assist-view-btn');
    const cartButtons = document.querySelectorAll('.lens-assist-cart-btn');
    
    viewButtons.forEach(button => {
      button.addEventListener('click', () => {
        const productId = button.dataset.productId;
        if (productId) {
          // In a real implementation, navigate to product page
          window.location.href = `#product-${productId}`;
        }
      });
    });
    
    cartButtons.forEach(button => {
      button.addEventListener('click', () => {
        const productId = button.dataset.productId;
        if (productId) {
          // In a real implementation, add to cart
          this.addToCart(productId);
          
          // Show confirmation message
          this.addMessage({
            type: 'assistant',
            content: 'I\'ve added this item to your cart! Would you like to continue shopping or proceed to checkout?'
          });
        }
      });
    });
  }
  
  addToCart(productId) {
    // In a real implementation, add product to cart
    console.log(`Adding product ${productId} to cart`);
    
    // Simulate cart update
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
      const currentCount = parseInt(cartCount.textContent) || 0;
      cartCount.textContent = currentCount + 1;
    }
  }
  
  handleImageUpload(file) {
    if (!file.type.startsWith('image/')) {
      this.addMessage({
        type: 'assistant',
        content: 'Please select a valid image file.'
      });
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      // Add user message with image
      this.addMessage({
        type: 'user',
        content: 'I\'m looking for something like this:',
        image: e.target.result
      });
      
      // Process image
      this.processImage(e.target.result);
    };
    
    reader.readAsDataURL(file);
  }
  
  async processImage(imageDataUrl) {
    // Show typing indicator
    this.showTypingIndicator();
    
    try {
      // In a real implementation, this would analyze the image
      // For demo purposes, we'll simulate image analysis
      const response = await this.simulateImageAnalysis(imageDataUrl);
      
      // Hide typing indicator
      this.hideTypingIndicator();
      
      // Add assistant response
      this.addMessage({
        type: 'assistant',
        content: response.text,
        product: response.product
      });
      
      // Add product action event listeners
      this.addProductActionListeners();
    } catch (error) {
      console.error('Error processing image:', error);
      
      // Hide typing indicator
      this.hideTypingIndicator();
      
      // Add error message
      this.addMessage({
        type: 'assistant',
        content: 'Sorry, I encountered an error analyzing your image. Please try again.'
      });
    }
  }
  
  simulateImageAnalysis(imageDataUrl) {
    return new Promise(resolve => {
      // Simulate processing time
      setTimeout(() => {
        // Randomly select a product to recommend
        const products = this.generateSampleProducts();
        const randomIndex = Math.floor(Math.random() * products.length);
        const product = products[randomIndex];
        
        // Generate response based on product category
        let text;
        if (product.category === 'Camera') {
          text = `Based on the image you shared, I think you might be interested in the ${product.name}. It's a ${product.description.toLowerCase()} that would be perfect for capturing similar shots.`;
        } else if (product.category === 'Lens') {
          text = `The image you shared looks like it was taken with a similar lens to the ${product.name}. This ${product.description.toLowerCase()} would help you achieve that look.`;
        } else {
          text = `Based on what I can see in your image, you might find the ${product.name} useful. It's a ${product.description.toLowerCase()} that many photographers use for similar situations.`;
        }
        
        resolve({
          text,
          product
        });
      }, 2000);
    });
  }
  
  startVoiceInput() {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.addMessage({
        type: 'assistant',
        content: 'Sorry, your browser doesn\'t support voice input.'
      });
      return;
    }
    
    try {
      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = false;
      this.speechRecognition.interimResults = false;
      this.speechRecognition.lang = 'en-US';
      
      // Update UI
      const voiceBtn = document.querySelector('.lens-assist-voice-btn');
      if (voiceBtn) {
        voiceBtn.classList.add('active');
        voiceBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
      }
      
      // Show listening indicator
      const input = document.querySelector('#lens-assist-input');
      if (input) {
        input.placeholder = 'Listening...';
      }
      
      this.isListening = true;
      
      // Start recognition
      this.speechRecognition.start();
      
      // Results event
      this.speechRecognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        
        // Update input field
        if (input) {
          input.value = transcript;
          input.dispatchEvent(new Event('input'));
        }
        
        // Stop listening
        this.stopVoiceInput();
        
        // Send message
        setTimeout(() => {
          this.sendMessage();
        }, 500);
      };
      
      // Error event
      this.speechRecognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        this.stopVoiceInput();
      };
      
      // End event
      this.speechRecognition.onend = () => {
        this.stopVoiceInput();
      };
    } catch (error) {
      console.error('Error starting voice input:', error);
      this.stopVoiceInput();
    }
  }
  
  stopVoiceInput() {
    // Stop recognition
    if (this.speechRecognition) {
      try {
        this.speechRecognition.stop();
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }
    }
    
    // Update UI
    const voiceBtn = document.querySelector('.lens-assist-voice-btn');
    if (voiceBtn) {
      voiceBtn.classList.remove('active');
      voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
    }
    
    // Reset placeholder
    const input = document.querySelector('#lens-assist-input');
    if (input) {
      input.placeholder = this.options.placeholderText;
    }
    
    this.isListening = false;
  }
}

// Initialize LensAssist when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new LensAssist();
});