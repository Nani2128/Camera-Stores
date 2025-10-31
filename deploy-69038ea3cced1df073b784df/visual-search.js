/**
 * Multimodal Visual Search
 * Allows users to upload or snap photos to find matching products, compatible parts, and visually similar items
 * Uses image embeddings + vector DB approach
 */

class VisualSearch {
  constructor(options = {}) {
    this.options = {
      containerSelector: '#visual-search-container',
      uploadButtonText: 'Upload Image',
      snapButtonText: 'Take Photo',
      dragDropText: 'or drag & drop image here',
      searchingText: 'Analyzing image...',
      noResultsText: 'No matching products found',
      maxResults: 12,
      minConfidence: 0.6,
      apiEndpoint: '/api/visual-search',
      modelPath: '/models/visual-search-model',
      ...options
    };
    
    this.isModelLoaded = false;
    this.isProcessing = false;
    this.searchHistory = [];
    this.model = null;
    this.imageEncoder = null;
    
    this.init();
  }
  
  async init() {
    this.createUI();
    this.addEventListeners();
    await this.loadModel();
  }
  
  createUI() {
    const container = document.querySelector(this.options.containerSelector);
    if (!container) {
      console.error(`Visual Search container not found: ${this.options.containerSelector}`);
      return;
    }
    
    // Add styles
    this.addStyles();
    
    // Create main UI
    container.innerHTML = `
      <div class="visual-search-wrapper">
        <div class="visual-search-header">
          <h2>Visual Search</h2>
          <p>Upload or take a photo to find matching products</p>
        </div>
        
        <div class="visual-search-input">
          <div class="visual-search-dropzone" id="visual-search-dropzone">
            <div class="dropzone-content">
              <div class="dropzone-icon">
                <i class="fas fa-cloud-upload-alt"></i>
              </div>
              <div class="dropzone-text">
                ${this.options.dragDropText}
              </div>
              <div class="preview-container" id="visual-search-preview"></div>
            </div>
          </div>
          
          <div class="visual-search-buttons">
            <button class="vs-button vs-upload-btn" id="visual-search-upload">
              <i class="fas fa-image"></i> ${this.options.uploadButtonText}
            </button>
            <button class="vs-button vs-snap-btn" id="visual-search-snap">
              <i class="fas fa-camera"></i> ${this.options.snapButtonText}
            </button>
          </div>
        </div>
        
        <div class="visual-search-status" id="visual-search-status"></div>
        
        <div class="visual-search-results" id="visual-search-results"></div>
        
        <div class="visual-search-camera-modal" id="visual-search-camera-modal">
          <div class="camera-modal-content">
            <div class="camera-header">
              <h3>Take a Photo</h3>
              <button class="camera-close" id="visual-search-camera-close">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="camera-preview-container">
              <video id="visual-search-camera-preview" autoplay playsinline></video>
              <canvas id="visual-search-camera-canvas" style="display: none;"></canvas>
            </div>
            <div class="camera-controls">
              <button class="vs-button vs-capture-btn" id="visual-search-capture">
                <i class="fas fa-camera"></i> Capture
              </button>
              <button class="vs-button vs-switch-btn" id="visual-search-switch-camera">
                <i class="fas fa-sync"></i> Switch Camera
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    
    // Create hidden file input
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.id = 'visual-search-file-input';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'none';
    container.appendChild(fileInput);
  }
  
  addStyles() {
    if (!document.getElementById('visual-search-styles')) {
      const style = document.createElement('style');
      style.id = 'visual-search-styles';
      style.textContent = `
        .visual-search-wrapper {
          font-family: var(--font-primary, 'Inter', sans-serif);
          color: var(--text-color, #333);
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .visual-search-header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .visual-search-header h2 {
          font-size: 2rem;
          margin-bottom: 10px;
          color: var(--primary-color, #3a86ff);
        }
        
        .visual-search-header p {
          font-size: 1rem;
          color: var(--text-muted, #6c757d);
        }
        
        .visual-search-input {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .visual-search-dropzone {
          border: 2px dashed var(--border-color, #ced4da);
          border-radius: 8px;
          padding: 40px 20px;
          text-align: center;
          transition: all 0.3s ease;
          background-color: var(--light-color, #f8f9fa);
          cursor: pointer;
          position: relative;
          min-height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .visual-search-dropzone.drag-over {
          border-color: var(--primary-color, #3a86ff);
          background-color: rgba(58, 134, 255, 0.05);
        }
        
        .dropzone-content {
          width: 100%;
        }
        
        .dropzone-icon {
          font-size: 3rem;
          color: var(--primary-color, #3a86ff);
          margin-bottom: 15px;
        }
        
        .dropzone-text {
          font-size: 1rem;
          color: var(--text-muted, #6c757d);
        }
        
        .preview-container {
          margin-top: 20px;
          max-width: 100%;
          display: none;
        }
        
        .preview-container img {
          max-width: 100%;
          max-height: 300px;
          border-radius: 8px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .visual-search-buttons {
          display: flex;
          gap: 15px;
          justify-content: center;
        }
        
        .vs-button {
          padding: 12px 24px;
          border-radius: 6px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: none;
        }
        
        .vs-upload-btn {
          background-color: var(--primary-color, #3a86ff);
          color: white;
        }
        
        .vs-upload-btn:hover {
          background-color: var(--primary-dark, #2970d9);
        }
        
        .vs-snap-btn {
          background-color: var(--secondary-color, #ff006e);
          color: white;
        }
        
        .vs-snap-btn:hover {
          background-color: var(--secondary-dark, #d90062);
        }
        
        .visual-search-status {
          text-align: center;
          margin: 20px 0;
          font-weight: 600;
          min-height: 24px;
        }
        
        .visual-search-results {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
          margin-top: 30px;
        }
        
        .result-card {
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          background-color: white;
        }
        
        .result-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
        }
        
        .result-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
          border-bottom: 1px solid var(--border-color, #ced4da);
        }
        
        .result-content {
          padding: 15px;
        }
        
        .result-title {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 8px;
          color: var(--text-color, #333);
        }
        
        .result-category {
          font-size: 0.85rem;
          color: var(--text-muted, #6c757d);
          margin-bottom: 8px;
        }
        
        .result-price {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--primary-color, #3a86ff);
          margin-bottom: 12px;
        }
        
        .result-match {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.85rem;
          color: var(--success-color, #28a745);
        }
        
        .result-match-icon {
          font-size: 0.75rem;
        }
        
        .result-match-text {
          font-weight: 600;
        }
        
        .result-match-value {
          font-weight: 400;
        }
        
        .visual-search-camera-modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.8);
          z-index: 1000;
          display: none;
          align-items: center;
          justify-content: center;
        }
        
        .camera-modal-content {
          background-color: white;
          border-radius: 12px;
          width: 90%;
          max-width: 600px;
          overflow: hidden;
        }
        
        .camera-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 20px;
          border-bottom: 1px solid var(--border-color, #ced4da);
        }
        
        .camera-header h3 {
          margin: 0;
          font-size: 1.2rem;
        }
        
        .camera-close {
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          color: var(--text-muted, #6c757d);
        }
        
        .camera-preview-container {
          width: 100%;
          height: 0;
          padding-bottom: 75%; /* 4:3 aspect ratio */
          position: relative;
          background-color: #000;
        }
        
        .camera-preview-container video {
          position: absolute;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .camera-controls {
          display: flex;
          justify-content: space-between;
          padding: 15px 20px;
          background-color: var(--light-color, #f8f9fa);
        }
        
        .vs-capture-btn {
          background-color: var(--success-color, #28a745);
          color: white;
        }
        
        .vs-capture-btn:hover {
          background-color: var(--success-dark, #218838);
        }
        
        .vs-switch-btn {
          background-color: var(--info-color, #17a2b8);
          color: white;
        }
        
        .vs-switch-btn:hover {
          background-color: var(--info-dark, #138496);
        }
        
        /* Loading spinner */
        .vs-spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: vs-spin 1s ease-in-out infinite;
          margin-right: 8px;
        }
        
        @keyframes vs-spin {
          to { transform: rotate(360deg); }
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .visual-search-results {
            grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
            gap: 15px;
          }
          
          .result-image {
            height: 160px;
          }
          
          .result-content {
            padding: 10px;
          }
          
          .result-title {
            font-size: 0.9rem;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  addEventListeners() {
    // Get elements
    const uploadBtn = document.getElementById('visual-search-upload');
    const snapBtn = document.getElementById('visual-search-snap');
    const fileInput = document.getElementById('visual-search-file-input');
    const dropzone = document.getElementById('visual-search-dropzone');
    const cameraModal = document.getElementById('visual-search-camera-modal');
    const closeCamera = document.getElementById('visual-search-camera-close');
    const captureBtn = document.getElementById('visual-search-capture');
    const switchCameraBtn = document.getElementById('visual-search-switch-camera');
    
    if (!uploadBtn || !snapBtn || !fileInput || !dropzone || !cameraModal || 
        !closeCamera || !captureBtn || !switchCameraBtn) {
      console.error('Visual Search: Required elements not found');
      return;
    }
    
    // Upload button click
    uploadBtn.addEventListener('click', () => {
      fileInput.click();
    });
    
    // File input change
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        this.handleImageUpload(e.target.files[0]);
      }
    });
    
    // Snap button click
    snapBtn.addEventListener('click', () => {
      this.openCamera();
    });
    
    // Close camera button
    closeCamera.addEventListener('click', () => {
      this.closeCamera();
    });
    
    // Capture button
    captureBtn.addEventListener('click', () => {
      this.capturePhoto();
    });
    
    // Switch camera button
    switchCameraBtn.addEventListener('click', () => {
      this.switchCamera();
    });
    
    // Drag and drop events
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });
    
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });
    
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        this.handleImageUpload(e.dataTransfer.files[0]);
      }
    });
    
    // Click on dropzone
    dropzone.addEventListener('click', () => {
      if (!this.isProcessing) {
        fileInput.click();
      }
    });
  }
  
  async loadModel() {
    try {
      const statusEl = document.getElementById('visual-search-status');
      if (statusEl) {
        statusEl.textContent = 'Loading visual search model...';
      }
      
      // In a real implementation, load TensorFlow.js and the model
      // For demo purposes, we'll simulate model loading
      await this.simulateModelLoading();
      
      this.isModelLoaded = true;
      
      if (statusEl) {
        statusEl.textContent = 'Visual search ready';
        setTimeout(() => {
          statusEl.textContent = '';
        }, 2000);
      }
    } catch (error) {
      console.error('Error loading visual search model:', error);
      const statusEl = document.getElementById('visual-search-status');
      if (statusEl) {
        statusEl.textContent = 'Failed to load visual search model';
      }
    }
  }
  
  simulateModelLoading() {
    // Simulate loading time for the model
    return new Promise(resolve => {
      setTimeout(() => {
        this.model = {
          name: 'visual-search-model',
          version: '1.0.0'
        };
        this.imageEncoder = {
          encode: this.simulateImageEncoding.bind(this)
        };
        resolve();
      }, 1500);
    });
  }
  
  simulateImageEncoding(imageElement) {
    // Simulate image encoding to feature vector
    return new Promise(resolve => {
      setTimeout(() => {
        // Generate a random feature vector (in a real implementation, this would be from the model)
        const featureVector = new Float32Array(512).map(() => Math.random() - 0.5);
        resolve(featureVector);
      }, 500);
    });
  }
  
  handleImageUpload(file) {
    if (this.isProcessing) return;
    
    if (!file.type.startsWith('image/')) {
      this.showStatus('Please select a valid image file', 'error');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const previewContainer = document.getElementById('visual-search-preview');
      const dropzoneContent = document.querySelector('.dropzone-content');
      
      if (previewContainer && dropzoneContent) {
        // Show preview
        previewContainer.style.display = 'block';
        previewContainer.innerHTML = `<img src="${e.target.result}" alt="Uploaded image">`;
        
        // Hide dropzone text and icon
        const dropzoneIcon = document.querySelector('.dropzone-icon');
        const dropzoneText = document.querySelector('.dropzone-text');
        
        if (dropzoneIcon && dropzoneText) {
          dropzoneIcon.style.display = 'none';
          dropzoneText.style.display = 'none';
        }
        
        // Process the image
        this.processImage(e.target.result);
      }
    };
    
    reader.readAsDataURL(file);
  }
  
  async processImage(imageDataUrl) {
    this.isProcessing = true;
    this.showStatus('Analyzing image...', 'loading');
    
    try {
      // Create image element for processing
      const img = new Image();
      img.src = imageDataUrl;
      
      await new Promise(resolve => {
        img.onload = resolve;
      });
      
      // In a real implementation, encode the image using the model
      const imageFeatures = await this.imageEncoder.encode(img);
      
      // Search for similar products
      const results = await this.searchSimilarProducts(imageFeatures);
      
      // Display results
      this.displayResults(results);
      
      // Add to search history
      this.addToSearchHistory(imageDataUrl, results);
      
      this.showStatus('', '');
    } catch (error) {
      console.error('Error processing image:', error);
      this.showStatus('Error analyzing image', 'error');
    } finally {
      this.isProcessing = false;
    }
  }
  
  async searchSimilarProducts(imageFeatures) {
    // In a real implementation, this would call the API with the image features
    // For demo purposes, we'll simulate API results
    return new Promise(resolve => {
      setTimeout(() => {
        const results = this.generateSampleResults();
        resolve(results);
      }, 1500);
    });
  }
  
  generateSampleResults() {
    // Generate sample results for demonstration
    const categories = ['DSLR Camera', 'Mirrorless Camera', 'Lens', 'Tripod', 'Camera Bag', 'Flash', 'Filter'];
    const brands = ['Canon', 'Nikon', 'Sony', 'Fujifilm', 'Panasonic', 'Olympus', 'Sigma', 'Tamron'];
    
    const results = [];
    const resultCount = Math.floor(Math.random() * 8) + 5; // 5-12 results
    
    for (let i = 0; i < resultCount; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const brand = brands[Math.floor(Math.random() * brands.length)];
      const isCamera = category.includes('Camera');
      
      let name;
      if (isCamera) {
        const model = `${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.floor(Math.random() * 10)}`;
        name = `${brand} ${category.split(' ')[0]} ${model}`;
      } else if (category === 'Lens') {
        const focalLength = [16, 24, 35, 50, 85, 100, 200, '24-70', '70-200'][Math.floor(Math.random() * 9)];
        const aperture = ['f/1.4', 'f/1.8', 'f/2.8', 'f/4'][Math.floor(Math.random() * 4)];
        name = `${brand} ${focalLength}mm ${aperture}`;
      } else {
        name = `${brand} ${category} Pro`;
      }
      
      const price = Math.floor(Math.random() * 1900) + 100;
      const matchScore = Math.random() * 0.3 + 0.7; // 70-100% match
      
      results.push({
        id: `product-${i + 1}`,
        name,
        category,
        price,
        matchScore,
        imageUrl: `https://source.unsplash.com/300x300/?${encodeURIComponent(category.toLowerCase())}`,
        url: `#product-${i + 1}`
      });
    }
    
    // Sort by match score
    return results.sort((a, b) => b.matchScore - a.matchScore);
  }
  
  displayResults(results) {
    const resultsContainer = document.getElementById('visual-search-results');
    if (!resultsContainer) return;
    
    if (results.length === 0) {
      resultsContainer.innerHTML = `
        <div class="no-results">
          <p>${this.options.noResultsText}</p>
        </div>
      `;
      return;
    }
    
    let html = '';
    
    results.forEach(result => {
      const matchPercent = Math.round(result.matchScore * 100);
      html += `
        <div class="result-card">
          <a href="${result.url}">
            <img src="${result.imageUrl}" alt="${result.name}" class="result-image">
            <div class="result-content">
              <h3 class="result-title">${result.name}</h3>
              <div class="result-category">${result.category}</div>
              <div class="result-price">$${result.price.toLocaleString()}</div>
              <div class="result-match">
                <span class="result-match-icon"><i class="fas fa-check-circle"></i></span>
                <span class="result-match-text">Match:</span>
                <span class="result-match-value">${matchPercent}%</span>
              </div>
            </div>
          </a>
        </div>
      `;
    });
    
    resultsContainer.innerHTML = html;
  }
  
  showStatus(message, type = 'info') {
    const statusEl = document.getElementById('visual-search-status');
    if (!statusEl) return;
    
    if (type === 'loading') {
      statusEl.innerHTML = `<span class="vs-spinner"></span> ${message}`;
    } else {
      statusEl.textContent = message;
    }
    
    if (type === 'error') {
      statusEl.style.color = 'var(--danger-color, #dc3545)';
    } else {
      statusEl.style.color = 'var(--text-color, #333)';
    }
  }
  
  addToSearchHistory(imageDataUrl, results) {
    this.searchHistory.push({
      timestamp: new Date(),
      imageDataUrl,
      resultCount: results.length,
      topResult: results.length > 0 ? results[0].name : null
    });
    
    // Limit history size
    if (this.searchHistory.length > 10) {
      this.searchHistory.shift();
    }
  }
  
  async openCamera() {
    const cameraModal = document.getElementById('visual-search-camera-modal');
    const videoElement = document.getElementById('visual-search-camera-preview');
    
    if (!cameraModal || !videoElement) return;
    
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      
      videoElement.srcObject = this.stream;
      cameraModal.style.display = 'flex';
    } catch (error) {
      console.error('Error accessing camera:', error);
      this.showStatus('Could not access camera', 'error');
    }
  }
  
  closeCamera() {
    const cameraModal = document.getElementById('visual-search-camera-modal');
    if (!cameraModal) return;
    
    cameraModal.style.display = 'none';
    
    // Stop all tracks
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
  }
  
  capturePhoto() {
    const videoElement = document.getElementById('visual-search-camera-preview');
    const canvasElement = document.getElementById('visual-search-camera-canvas');
    
    if (!videoElement || !canvasElement) return;
    
    // Set canvas dimensions to match video
    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;
    
    // Draw video frame to canvas
    const context = canvasElement.getContext('2d');
    context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
    
    // Convert to data URL
    const imageDataUrl = canvasElement.toDataURL('image/jpeg');
    
    // Close camera
    this.closeCamera();
    
    // Show preview and process image
    const previewContainer = document.getElementById('visual-search-preview');
    const dropzoneContent = document.querySelector('.dropzone-content');
    
    if (previewContainer && dropzoneContent) {
      // Show preview
      previewContainer.style.display = 'block';
      previewContainer.innerHTML = `<img src="${imageDataUrl}" alt="Captured image">`;
      
      // Hide dropzone text and icon
      const dropzoneIcon = document.querySelector('.dropzone-icon');
      const dropzoneText = document.querySelector('.dropzone-text');
      
      if (dropzoneIcon && dropzoneText) {
        dropzoneIcon.style.display = 'none';
        dropzoneText.style.display = 'none';
      }
      
      // Process the image
      this.processImage(imageDataUrl);
    }
  }
  
  switchCamera() {
    if (!this.stream) return;
    
    // Stop current stream
    this.stream.getTracks().forEach(track => track.stop());
    
    // Toggle facing mode
    const currentFacingMode = this.currentFacingMode || 'environment';
    this.currentFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';
    
    // Get new stream
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: this.currentFacingMode },
      audio: false
    }).then(stream => {
      const videoElement = document.getElementById('visual-search-camera-preview');
      if (videoElement) {
        this.stream = stream;
        videoElement.srcObject = stream;
      }
    }).catch(error => {
      console.error('Error switching camera:', error);
    });
  }
  
  // Public methods
  resetSearch() {
    const previewContainer = document.getElementById('visual-search-preview');
    const dropzoneIcon = document.querySelector('.dropzone-icon');
    const dropzoneText = document.querySelector('.dropzone-text');
    const resultsContainer = document.getElementById('visual-search-results');
    
    if (previewContainer) {
      previewContainer.style.display = 'none';
      previewContainer.innerHTML = '';
    }
    
    if (dropzoneIcon && dropzoneText) {
      dropzoneIcon.style.display = 'block';
      dropzoneText.style.display = 'block';
    }
    
    if (resultsContainer) {
      resultsContainer.innerHTML = '';
    }
    
    this.showStatus('', '');
  }
  
  getSearchHistory() {
    return this.searchHistory;
  }
}

// Initialize visual search when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  // Check if container exists
  if (document.querySelector('#visual-search-container')) {
    new VisualSearch();
  }
  
  // Add visual search button to navigation
  const navElement = document.querySelector('nav .container') || document.querySelector('header .container');
  if (navElement) {
    const visualSearchButton = document.createElement('button');
    visualSearchButton.className = 'nav-visual-search-btn';
    visualSearchButton.innerHTML = '<i class="fas fa-camera"></i> Visual Search';
    visualSearchButton.addEventListener('click', () => {
      // Scroll to visual search section or open modal
      const visualSearchContainer = document.querySelector('#visual-search-container');
      if (visualSearchContainer) {
        visualSearchContainer.scrollIntoView({ behavior: 'smooth' });
      } else {
        // Create modal if container doesn't exist
        createVisualSearchModal();
      }
    });
    
    navElement.appendChild(visualSearchButton);
    
    // Add styles for the button
    const style = document.createElement('style');
    style.textContent = `
      .nav-visual-search-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        background-color: var(--primary-color, #3a86ff);
        color: white;
        border: none;
        border-radius: 4px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s ease;
      }
      
      .nav-visual-search-btn:hover {
        background-color: var(--primary-dark, #2970d9);
      }
      
      @media (max-width: 768px) {
        .nav-visual-search-btn {
          padding: 6px 12px;
          font-size: 0.85rem;
        }
      }
    `;
    document.head.appendChild(style);
  }
});

// Function to create visual search modal if container doesn't exist
function createVisualSearchModal() {
  // Check if modal already exists
  if (document.querySelector('#visual-search-modal')) return;
  
  const modal = document.createElement('div');
  modal.id = 'visual-search-modal';
  modal.className = 'visual-search-modal';
  modal.innerHTML = `
    <div class="visual-search-modal-content">
      <div class="visual-search-modal-header">
        <h2>Visual Search</h2>
        <button class="visual-search-modal-close">&times;</button>
      </div>
      <div class="visual-search-modal-body">
        <div id="visual-search-container"></div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Add styles for modal
  const style = document.createElement('style');
  style.textContent = `
    .visual-search-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.7);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .visual-search-modal-content {
      background-color: white;
      border-radius: 8px;
      width: 90%;
      max-width: 800px;
      max-height: 90vh;
      overflow-y: auto;
    }
    
    .visual-search-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px 20px;
      border-bottom: 1px solid var(--border-color, #ced4da);
    }
    
    .visual-search-modal-header h2 {
      margin: 0;
      font-size: 1.5rem;
    }
    
    .visual-search-modal-close {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-muted, #6c757d);
    }
    
    .visual-search-modal-body {
      padding: 20px;
    }
  `;
  document.head.appendChild(style);
  
  // Initialize visual search
  new VisualSearch();
  
  // Add event listener to close button
  const closeButton = modal.querySelector('.visual-search-modal-close');
  closeButton.addEventListener('click', () => {
    document.body.removeChild(modal);
  });
  
  // Close modal when clicking outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      document.body.removeChild(modal);
    }
  });
}