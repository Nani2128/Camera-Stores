/**
 * Interactive Sample Gallery with EXIF Filtering
 * Shows real sample shots taken with specific camera gear
 * Allows filtering by EXIF data: camera model, lens, focal length, aperture, ISO
 */

class InteractiveGallery {
  constructor(options = {}) {
    this.options = {
      containerSelector: '#interactive-gallery',
      apiEndpoint: '/api/sample-photos',
      defaultFilters: {
        camera: null,
        lens: null,
        focalLength: null,
        aperture: null,
        iso: null
      },
      itemsPerPage: 12,
      lightboxEnabled: true,
      uploadEnabled: true,
      ...options
    };
    
    this.currentFilters = { ...this.options.defaultFilters };
    this.currentPage = 1;
    this.totalPages = 1;
    this.photos = [];
    this.isLoading = false;
    this.activePhotoId = null;
    
    this.init();
  }
  
  async init() {
    this.createUI();
    this.addEventListeners();
    await this.loadPhotos();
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
    
    // Create gallery interface
    container.innerHTML = `
      <div class="interactive-gallery-wrapper">
        <div class="interactive-gallery-header">
          <h2>Sample Photos Gallery</h2>
          <p>Browse real photos taken with our products</p>
        </div>
        
        <div class="interactive-gallery-filters">
          <div class="filter-group">
            <label for="camera-filter">Camera</label>
            <select id="camera-filter" class="gallery-filter">
              <option value="">All Cameras</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label for="lens-filter">Lens</label>
            <select id="lens-filter" class="gallery-filter">
              <option value="">All Lenses</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label for="focal-length-filter">Focal Length</label>
            <select id="focal-length-filter" class="gallery-filter">
              <option value="">All</option>
              <option value="wide">Wide (≤ 35mm)</option>
              <option value="standard">Standard (36-70mm)</option>
              <option value="tele">Telephoto (71-200mm)</option>
              <option value="super-tele">Super Telephoto (> 200mm)</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label for="aperture-filter">Aperture</label>
            <select id="aperture-filter" class="gallery-filter">
              <option value="">All</option>
              <option value="wide">Wide (f/1.2-f/2.8)</option>
              <option value="medium">Medium (f/2.9-f/5.6)</option>
              <option value="narrow">Narrow (f/5.7+)</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label for="iso-filter">ISO</label>
            <select id="iso-filter" class="gallery-filter">
              <option value="">All</option>
              <option value="low">Low (≤ 400)</option>
              <option value="medium">Medium (401-1600)</option>
              <option value="high">High (1601-6400)</option>
              <option value="ultra">Ultra High (> 6400)</option>
            </select>
          </div>
          
          <button id="reset-filters" class="gallery-button">Reset Filters</button>
        </div>
        
        ${this.options.uploadEnabled ? `
          <div class="interactive-gallery-upload">
            <button id="upload-photo-btn" class="gallery-button primary">
              <i class="fas fa-cloud-upload-alt"></i> Upload Your Photo
            </button>
            <p class="upload-note">Share your own photos taken with our products</p>
          </div>
        ` : ''}
        
        <div class="interactive-gallery-grid" id="gallery-grid">
          <div class="gallery-loading">
            <div class="gallery-spinner"></div>
            <p>Loading photos...</p>
          </div>
        </div>
        
        <div class="interactive-gallery-pagination">
          <button id="prev-page" class="gallery-button" disabled>Previous</button>
          <span id="pagination-info">Page 1 of 1</span>
          <button id="next-page" class="gallery-button" disabled>Next</button>
        </div>
      </div>
      
      ${this.options.lightboxEnabled ? `
        <div class="gallery-lightbox" id="gallery-lightbox">
          <div class="lightbox-overlay"></div>
          <div class="lightbox-container">
            <button class="lightbox-close">&times;</button>
            <button class="lightbox-nav prev">&#10094;</button>
            <div class="lightbox-content">
              <img src="" alt="" class="lightbox-image">
              <div class="lightbox-caption">
                <h3 class="lightbox-title"></h3>
                <div class="lightbox-exif">
                  <div class="exif-item camera">
                    <i class="fas fa-camera"></i>
                    <span></span>
                  </div>
                  <div class="exif-item lens">
                    <i class="fas fa-camera-retro"></i>
                    <span></span>
                  </div>
                  <div class="exif-item focal-length">
                    <i class="fas fa-ruler"></i>
                    <span></span>
                  </div>
                  <div class="exif-item aperture">
                    <i class="fas fa-dot-circle"></i>
                    <span></span>
                  </div>
                  <div class="exif-item iso">
                    <i class="fas fa-sliders-h"></i>
                    <span></span>
                  </div>
                  <div class="exif-item shutter-speed">
                    <i class="fas fa-stopwatch"></i>
                    <span></span>
                  </div>
                </div>
                <div class="lightbox-user">
                  <div class="user-avatar"></div>
                  <div class="user-info">
                    <span class="user-name"></span>
                    <span class="photo-date"></span>
                  </div>
                </div>
                <p class="lightbox-description"></p>
              </div>
            </div>
            <button class="lightbox-nav next">&#10095;</button>
          </div>
        </div>
      ` : ''}
      
      ${this.options.uploadEnabled ? `
        <div class="gallery-upload-modal" id="gallery-upload-modal">
          <div class="upload-overlay"></div>
          <div class="upload-container">
            <button class="upload-close">&times;</button>
            <h3>Upload Your Photo</h3>
            
            <div class="upload-form">
              <div class="upload-preview">
                <div class="upload-placeholder">
                  <i class="fas fa-image"></i>
                  <p>Preview</p>
                </div>
                <img src="" alt="" class="upload-image-preview">
              </div>
              
              <div class="upload-fields">
                <div class="upload-field">
                  <label for="upload-title">Title</label>
                  <input type="text" id="upload-title" placeholder="Give your photo a title">
                </div>
                
                <div class="upload-field">
                  <label for="upload-description">Description</label>
                  <textarea id="upload-description" placeholder="Tell us about your photo"></textarea>
                </div>
                
                <div class="upload-field">
                  <label for="upload-camera">Camera Model</label>
                  <input type="text" id="upload-camera" placeholder="e.g. Canon EOS R5">
                </div>
                
                <div class="upload-field">
                  <label for="upload-lens">Lens Model</label>
                  <input type="text" id="upload-lens" placeholder="e.g. Canon RF 24-70mm f/2.8L">
                </div>
                
                <div class="upload-exif">
                  <h4>EXIF Data</h4>
                  <p class="exif-note">We'll automatically extract EXIF data from your photo if available</p>
                  <div class="exif-preview">
                    <div class="exif-preview-item">
                      <span class="exif-label">Focal Length:</span>
                      <span class="exif-value" id="exif-focal-length">--</span>
                    </div>
                    <div class="exif-preview-item">
                      <span class="exif-label">Aperture:</span>
                      <span class="exif-value" id="exif-aperture">--</span>
                    </div>
                    <div class="exif-preview-item">
                      <span class="exif-label">ISO:</span>
                      <span class="exif-value" id="exif-iso">--</span>
                    </div>
                    <div class="exif-preview-item">
                      <span class="exif-label">Shutter Speed:</span>
                      <span class="exif-value" id="exif-shutter-speed">--</span>
                    </div>
                  </div>
                </div>
                
                <div class="upload-actions">
                  <input type="file" id="upload-file" accept="image/*" style="display: none;">
                  <button id="select-file-btn" class="gallery-button">Select Photo</button>
                  <button id="submit-upload-btn" class="gallery-button primary" disabled>Upload Photo</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }
  
  addStyles() {
    if (!document.getElementById('interactive-gallery-styles')) {
      const style = document.createElement('style');
      style.id = 'interactive-gallery-styles';
      style.textContent = `
        .interactive-gallery-wrapper {
          font-family: var(--font-primary, 'Inter', sans-serif);
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .interactive-gallery-header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .interactive-gallery-header h2 {
          font-size: 2rem;
          margin-bottom: 10px;
          color: var(--heading-color, #333);
        }
        
        .interactive-gallery-header p {
          font-size: 1rem;
          color: var(--text-muted, #6c757d);
        }
        
        .interactive-gallery-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 30px;
          padding: 20px;
          background-color: var(--light-color, #f8f9fa);
          border-radius: 8px;
        }
        
        .filter-group {
          display: flex;
          flex-direction: column;
          min-width: 150px;
          flex: 1;
        }
        
        .filter-group label {
          font-size: 0.85rem;
          margin-bottom: 5px;
          color: var(--text-color, #333);
          font-weight: 500;
        }
        
        .gallery-filter {
          padding: 8px 12px;
          border: 1px solid var(--border-color, #ced4da);
          border-radius: 4px;
          font-size: 0.9rem;
          background-color: white;
          color: var(--text-color, #333);
          transition: border-color 0.2s ease;
        }
        
        .gallery-filter:focus {
          outline: none;
          border-color: var(--primary-color, #3a86ff);
        }
        
        .gallery-button {
          padding: 8px 16px;
          border: 1px solid var(--border-color, #ced4da);
          border-radius: 4px;
          background-color: white;
          color: var(--text-color, #333);
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .gallery-button:hover {
          background-color: var(--light-color, #f8f9fa);
        }
        
        .gallery-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .gallery-button.primary {
          background-color: var(--primary-color, #3a86ff);
          color: white;
          border-color: var(--primary-color, #3a86ff);
        }
        
        .gallery-button.primary:hover {
          background-color: var(--primary-dark, #2970d9);
        }
        
        #reset-filters {
          align-self: flex-end;
          margin-top: 23px;
        }
        
        .interactive-gallery-upload {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .upload-note {
          font-size: 0.9rem;
          color: var(--text-muted, #6c757d);
        }
        
        .interactive-gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
          min-height: 400px;
          position: relative;
        }
        
        .gallery-item {
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          cursor: pointer;
          position: relative;
        }
        
        .gallery-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
        }
        
        .gallery-item-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
        }
        
        .gallery-item-info {
          padding: 15px;
          background-color: white;
        }
        
        .gallery-item-title {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 5px;
          color: var(--heading-color, #333);
        }
        
        .gallery-item-exif {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }
        
        .gallery-item-exif-tag {
          font-size: 0.75rem;
          padding: 3px 8px;
          background-color: var(--light-color, #f8f9fa);
          border-radius: 12px;
          color: var(--text-muted, #6c757d);
        }
        
        .gallery-item-user {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 10px;
        }
        
        .gallery-item-user-avatar {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: var(--light-color, #f8f9fa);
          overflow: hidden;
        }
        
        .gallery-item-user-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .gallery-item-user-name {
          font-size: 0.8rem;
          color: var(--text-muted, #6c757d);
        }
        
        .gallery-loading {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background-color: rgba(255, 255, 255, 0.8);
          z-index: 1;
        }
        
        .gallery-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-left-color: var(--primary-color, #3a86ff);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .gallery-loading p {
          margin-top: 10px;
          color: var(--text-color, #333);
        }
        
        .interactive-gallery-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
        }
        
        #pagination-info {
          font-size: 0.9rem;
          color: var(--text-muted, #6c757d);
        }
        
        .gallery-lightbox {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1000;
          display: none;
        }
        
        .gallery-lightbox.active {
          display: block;
        }
        
        .lightbox-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.9);
        }
        
        .lightbox-container {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 90%;
          max-width: 1000px;
          height: 80%;
          display: flex;
          flex-direction: column;
        }
        
        .lightbox-close {
          position: absolute;
          top: -40px;
          right: 0;
          background: none;
          border: none;
          color: white;
          font-size: 2rem;
          cursor: pointer;
          z-index: 2;
        }
        
        .lightbox-content {
          display: flex;
          flex-direction: column;
          height: 100%;
          background-color: white;
          border-radius: 8px;
          overflow: hidden;
        }
        
        .lightbox-image {
          flex: 1;
          width: 100%;
          height: 70%;
          object-fit: contain;
          background-color: black;
        }
        
        .lightbox-caption {
          padding: 20px;
          overflow-y: auto;
          max-height: 30%;
        }
        
        .lightbox-title {
          font-size: 1.5rem;
          margin-bottom: 10px;
          color: var(--heading-color, #333);
        }
        
        .lightbox-exif {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 15px;
        }
        
        .exif-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 0.9rem;
          color: var(--text-muted, #6c757d);
        }
        
        .lightbox-user {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 15px;
        }
        
        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: var(--light-color, #f8f9fa);
          overflow: hidden;
        }
        
        .user-info {
          display: flex;
          flex-direction: column;
        }
        
        .user-name {
          font-weight: 600;
          color: var(--text-color, #333);
        }
        
        .photo-date {
          font-size: 0.8rem;
          color: var(--text-muted, #6c757d);
        }
        
        .lightbox-description {
          font-size: 0.95rem;
          line-height: 1.5;
          color: var(--text-color, #333);
        }
        
        .lightbox-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: none;
          font-size: 1.5rem;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s ease;
        }
        
        .lightbox-nav:hover {
          background-color: rgba(255, 255, 255, 0.3);
        }
        
        .lightbox-nav.prev {
          left: -70px;
        }
        
        .lightbox-nav.next {
          right: -70px;
        }
        
        .gallery-upload-modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1000;
          display: none;
        }
        
        .gallery-upload-modal.active {
          display: block;
        }
        
        .upload-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
        }
        
        .upload-container {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 90%;
          max-width: 800px;
          max-height: 90%;
          background-color: white;
          border-radius: 8px;
          padding: 30px;
          overflow-y: auto;
        }
        
        .upload-close {
          position: absolute;
          top: 15px;
          right: 20px;
          background: none;
          border: none;
          color: var(--text-muted, #6c757d);
          font-size: 1.5rem;
          cursor: pointer;
        }
        
        .upload-container h3 {
          font-size: 1.5rem;
          margin-bottom: 20px;
          color: var(--heading-color, #333);
        }
        
        .upload-form {
          display: flex;
          gap: 30px;
        }
        
        .upload-preview {
          width: 300px;
          height: 300px;
          border: 2px dashed var(--border-color, #ced4da);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
        }
        
        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          color: var(--text-muted, #6c757d);
        }
        
        .upload-placeholder i {
          font-size: 3rem;
          margin-bottom: 10px;
        }
        
        .upload-image-preview {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: none;
        }
        
        .upload-fields {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .upload-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        
        .upload-field label {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-color, #333);
        }
        
        .upload-field input,
        .upload-field textarea {
          padding: 10px;
          border: 1px solid var(--border-color, #ced4da);
          border-radius: 4px;
          font-size: 0.9rem;
          color: var(--text-color, #333);
        }
        
        .upload-field textarea {
          resize: vertical;
          min-height: 80px;
        }
        
        .upload-field input:focus,
        .upload-field textarea:focus {
          outline: none;
          border-color: var(--primary-color, #3a86ff);
        }
        
        .upload-exif {
          margin-top: 10px;
        }
        
        .upload-exif h4 {
          font-size: 1rem;
          margin-bottom: 5px;
          color: var(--heading-color, #333);
        }
        
        .exif-note {
          font-size: 0.8rem;
          color: var(--text-muted, #6c757d);
          margin-bottom: 10px;
        }
        
        .exif-preview {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          background-color: var(--light-color, #f8f9fa);
          padding: 10px;
          border-radius: 4px;
        }
        
        .exif-preview-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        
        .exif-label {
          font-size: 0.75rem;
          color: var(--text-muted, #6c757d);
        }
        
        .exif-value {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-color, #333);
        }
        
        .upload-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .upload-form {
            flex-direction: column;
          }
          
          .upload-preview {
            width: 100%;
            height: 250px;
          }
          
          .lightbox-nav.prev {
            left: 10px;
          }
          
          .lightbox-nav.next {
            right: 10px;
          }
        }
        
        @media (max-width: 576px) {
          .interactive-gallery-filters {
            flex-direction: column;
            gap: 10px;
          }
          
          .filter-group {
            width: 100%;
          }
          
          #reset-filters {
            align-self: flex-start;
            margin-top: 10px;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }
  
  addEventListeners() {
    // Filter change events
    const filters = document.querySelectorAll('.gallery-filter');
    filters.forEach(filter => {
      filter.addEventListener('change', () => {
        this.updateFilters();
      });
    });
    
    // Reset filters button
    const resetButton = document.querySelector('#reset-filters');
    if (resetButton) {
      resetButton.addEventListener('click', () => {
        this.resetFilters();
      });
    }
    
    // Pagination buttons
    const prevButton = document.querySelector('#prev-page');
    const nextButton = document.querySelector('#next-page');
    
    if (prevButton) {
      prevButton.addEventListener('click', () => {
        if (this.currentPage > 1) {
          this.currentPage--;
          this.loadPhotos();
        }
      });
    }
    
    if (nextButton) {
      nextButton.addEventListener('click', () => {
        if (this.currentPage < this.totalPages) {
          this.currentPage++;
          this.loadPhotos();
        }
      });
    }
    
    // Lightbox events
    if (this.options.lightboxEnabled) {
      const lightbox = document.querySelector('#gallery-lightbox');
      const lightboxClose = document.querySelector('.lightbox-close');
      const lightboxOverlay = document.querySelector('.lightbox-overlay');
      const prevNav = document.querySelector('.lightbox-nav.prev');
      const nextNav = document.querySelector('.lightbox-nav.next');
      
      if (lightboxClose) {
        lightboxClose.addEventListener('click', () => {
          this.closeLightbox();
        });
      }
      
      if (lightboxOverlay) {
        lightboxOverlay.addEventListener('click', () => {
          this.closeLightbox();
        });
      }
      
      if (prevNav) {
        prevNav.addEventListener('click', (e) => {
          e.stopPropagation();
          this.navigateLightbox('prev');
        });
      }
      
      if (nextNav) {
        nextNav.addEventListener('click', (e) => {
          e.stopPropagation();
          this.navigateLightbox('next');
        });
      }
      
      // Keyboard navigation
      document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
          this.closeLightbox();
        } else if (e.key === 'ArrowLeft') {
          this.navigateLightbox('prev');
        } else if (e.key === 'ArrowRight') {
          this.navigateLightbox('next');
        }
      });
    }
    
    // Upload events
    if (this.options.uploadEnabled) {
      const uploadButton = document.querySelector('#upload-photo-btn');
      const uploadModal = document.querySelector('#gallery-upload-modal');
      const uploadClose = document.querySelector('.upload-close');
      const uploadOverlay = document.querySelector('.upload-overlay');
      const fileInput = document.querySelector('#upload-file');
      const selectFileBtn = document.querySelector('#select-file-btn');
      const submitUploadBtn = document.querySelector('#submit-upload-btn');
      
      if (uploadButton) {
        uploadButton.addEventListener('click', () => {
          this.openUploadModal();
        });
      }
      
      if (uploadClose) {
        uploadClose.addEventListener('click', () => {
          this.closeUploadModal();
        });
      }
      
      if (uploadOverlay) {
        uploadOverlay.addEventListener('click', () => {
          this.closeUploadModal();
        });
      }
      
      if (selectFileBtn && fileInput) {
        selectFileBtn.addEventListener('click', () => {
          fileInput.click();
        });
        
        fileInput.addEventListener('change', (e) => {
          if (e.target.files && e.target.files[0]) {
            this.handleFileSelect(e.target.files[0]);
          }
        });
      }
      
      if (submitUploadBtn) {
        submitUploadBtn.addEventListener('click', () => {
          this.submitUpload();
        });
      }
    }
  }
  
  updateFilters() {
    const cameraFilter = document.querySelector('#camera-filter');
    const lensFilter = document.querySelector('#lens-filter');
    const focalLengthFilter = document.querySelector('#focal-length-filter');
    const apertureFilter = document.querySelector('#aperture-filter');
    const isoFilter = document.querySelector('#iso-filter');
    
    this.currentFilters = {
      camera: cameraFilter ? cameraFilter.value : null,
      lens: lensFilter ? lensFilter.value : null,
      focalLength: focalLengthFilter ? focalLengthFilter.value : null,
      aperture: apertureFilter ? apertureFilter.value : null,
      iso: isoFilter ? isoFilter.value : null
    };
    
    this.currentPage = 1;
    this.loadPhotos();
  }
  
  resetFilters() {
    const filters = document.querySelectorAll('.gallery-filter');
    filters.forEach(filter => {
      filter.value = '';
    });
    
    this.currentFilters = { ...this.options.defaultFilters };
    this.currentPage = 1;
    this.loadPhotos();
  }
  
  async loadPhotos() {
    this.isLoading = true;
    this.showLoading();
    
    try {
      // In a real implementation, this would call the API with filters
      // For demo purposes, we'll simulate API response
      const response = await this.simulateApiResponse();
      
      this.photos = response.photos;
      this.totalPages = response.totalPages;
      this.updateFilterOptions(response.filterOptions);
      this.renderPhotos();
      this.updatePagination();
    } catch (error) {
      console.error('Error loading photos:', error);
      this.renderError('Failed to load photos. Please try again.');
    } finally {
      this.isLoading = false;
      this.hideLoading();
    }
  }
  
  simulateApiResponse() {
    return new Promise(resolve => {
      setTimeout(() => {
        // Generate sample photos
        const allPhotos = this.generateSamplePhotos();
        
        // Apply filters
        let filteredPhotos = [...allPhotos];
        
        if (this.currentFilters.camera) {
          filteredPhotos = filteredPhotos.filter(photo => 
            photo.exif.camera.toLowerCase().includes(this.currentFilters.camera.toLowerCase())
          );
        }
        
        if (this.currentFilters.lens) {
          filteredPhotos = filteredPhotos.filter(photo => 
            photo.exif.lens.toLowerCase().includes(this.currentFilters.lens.toLowerCase())
          );
        }
        
        if (this.currentFilters.focalLength) {
          const focalLengthRange = this.getFocalLengthRange(this.currentFilters.focalLength);
          filteredPhotos = filteredPhotos.filter(photo => {
            const focalLength = parseInt(photo.exif.focalLength);
            return focalLength >= focalLengthRange.min && focalLength <= focalLengthRange.max;
          });
        }
        
        if (this.currentFilters.aperture) {
          const apertureRange = this.getApertureRange(this.currentFilters.aperture);
          filteredPhotos = filteredPhotos.filter(photo => {
            const aperture = parseFloat(photo.exif.aperture.replace('f/', ''));
            return aperture >= apertureRange.min && aperture <= apertureRange.max;
          });
        }
        
        if (this.currentFilters.iso) {
          const isoRange = this.getIsoRange(this.currentFilters.iso);
          filteredPhotos = filteredPhotos.filter(photo => {
            const iso = parseInt(photo.exif.iso);
            return iso >= isoRange.min && iso <= isoRange.max;
          });
        }
        
        // Paginate results
        const totalPhotos = filteredPhotos.length;
        const totalPages = Math.ceil(totalPhotos / this.options.itemsPerPage);
        const startIndex = (this.currentPage - 1) * this.options.itemsPerPage;
        const endIndex = startIndex + this.options.itemsPerPage;
        const paginatedPhotos = filteredPhotos.slice(startIndex, endIndex);
        
        // Extract filter options
        const filterOptions = {
          cameras: [...new Set(allPhotos.map(photo => photo.exif.camera))],
          lenses: [...new Set(allPhotos.map(photo => photo.exif.lens))]
        };
        
        resolve({
          photos: paginatedPhotos,
          totalPhotos,
          totalPages,
          filterOptions
        });
      }, 800);
    });
  }
  
  getFocalLengthRange(focalLengthFilter) {
    switch (focalLengthFilter) {
      case 'wide':
        return { min: 0, max: 35 };
      case 'standard':
        return { min: 36, max: 70 };
      case 'tele':
        return { min: 71, max: 200 };
      case 'super-tele':
        return { min: 201, max: 10000 };
      default:
        return { min: 0, max: 10000 };
    }
  }
  
  getApertureRange(apertureFilter) {
    switch (apertureFilter) {
      case 'wide':
        return { min: 1.2, max: 2.8 };
      case 'medium':
        return { min: 2.9, max: 5.6 };
      case 'narrow':
        return { min: 5.7, max: 32 };
      default:
        return { min: 1.2, max: 32 };
    }
  }
  
  getIsoRange(isoFilter) {
    switch (isoFilter) {
      case 'low':
        return { min: 50, max: 400 };
      case 'medium':
        return { min: 401, max: 1600 };
      case 'high':
        return { min: 1601, max: 6400 };
      case 'ultra':
        return { min: 6401, max: 1000000 };
      default:
        return { min: 50, max: 1000000 };
    }
  }
  
  generateSamplePhotos() {
    // Generate sample photos for demonstration
    const categories = ['landscape', 'portrait', 'street', 'wildlife', 'macro', 'architecture', 'night', 'sports'];
    const cameras = [
      'Canon EOS R5', 'Canon EOS 5D Mark IV', 'Sony A7 IV', 'Sony A1', 
      'Nikon Z7 II', 'Nikon D850', 'Fujifilm X-T4', 'Fujifilm GFX 100S'
    ];
    const lenses = [
      'Canon RF 24-70mm f/2.8L IS USM', 'Canon EF 70-200mm f/2.8L IS III USM',
      'Sony FE 24-70mm f/2.8 GM', 'Sony FE 70-200mm f/2.8 GM OSS',
      'Nikon NIKKOR Z 24-70mm f/2.8 S', 'Nikon AF-S 70-200mm f/2.8E FL ED VR',
      'Fujifilm XF 16-55mm f/2.8 R LM WR', 'Fujifilm GF 32-64mm f/4 R LM WR'
    ];
    const focalLengths = ['16', '24', '35', '50', '70', '85', '100', '135', '200', '300', '400'];
    const apertures = ['f/1.4', 'f/1.8', 'f/2.0', 'f/2.8', 'f/4.0', 'f/5.6', 'f/8.0', 'f/11', 'f/16'];
    const isos = ['100', '200', '400', '800', '1600', '3200', '6400', '12800'];
    const shutterSpeeds = ['1/4000', '1/2000', '1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8', '1/4', '1/2', '1"', '2"', '4"'];
    const userNames = ['John D.', 'Sarah M.', 'Michael T.', 'Emma W.', 'David L.', 'Olivia P.', 'James R.', 'Sophia K.'];
    
    // Generate 50 sample photos
    return Array.from({ length: 50 }, (_, i) => {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const camera = cameras[Math.floor(Math.random() * cameras.length)];
      const lens = lenses[Math.floor(Math.random() * lenses.length)];
      const focalLength = focalLengths[Math.floor(Math.random() * focalLengths.length)];
      const aperture = apertures[Math.floor(Math.random() * apertures.length)];
      const iso = isos[Math.floor(Math.random() * isos.length)];
      const shutterSpeed = shutterSpeeds[Math.floor(Math.random() * shutterSpeeds.length)];
      const userName = userNames[Math.floor(Math.random() * userNames.length)];
      
      // Generate a date within the last year
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 365));
      
      return {
        id: `photo-${i + 1}`,
        title: `${category.charAt(0).toUpperCase() + category.slice(1)} Shot #${i + 1}`,
        description: `A beautiful ${category} photo taken with ${camera} and ${lens}.`,
        imageUrl: `https://source.unsplash.com/600x400/?${category}`,
        category,
        exif: {
          camera,
          lens,
          focalLength,
          aperture,
          iso,
          shutterSpeed
        },
        user: {
          name: userName,
          avatar: `https://i.pravatar.cc/150?u=${userName.replace(' ', '')}`,
        },
        date: date.toISOString(),
        likes: Math.floor(Math.random() * 100)
      };
    });
  }
  
  updateFilterOptions(filterOptions) {
    const cameraFilter = document.querySelector('#camera-filter');
    const lensFilter = document.querySelector('#lens-filter');
    
    if (cameraFilter && filterOptions.cameras) {
      // Save current selection
      const currentValue = cameraFilter.value;
      
      // Clear existing options (except the first one)
      while (cameraFilter.options.length > 1) {
        cameraFilter.remove(1);
      }
      
      // Add new options
      filterOptions.cameras.forEach(camera => {
        const option = document.createElement('option');
        option.value = camera;
        option.textContent = camera;
        cameraFilter.appendChild(option);
      });
      
      // Restore selection if it exists in the new options
      if (currentValue && filterOptions.cameras.includes(currentValue)) {
        cameraFilter.value = currentValue;
      }
    }
    
    if (lensFilter && filterOptions.lenses) {
      // Save current selection
      const currentValue = lensFilter.value;
      
      // Clear existing options (except the first one)
      while (lensFilter.options.length > 1) {
        lensFilter.remove(1);
      }
      
      // Add new options
      filterOptions.lenses.forEach(lens => {
        const option = document.createElement('option');
        option.value = lens;
        option.textContent = lens;
        lensFilter.appendChild(option);
      });
      
      // Restore selection if it exists in the new options
      if (currentValue && filterOptions.lenses.includes(currentValue)) {
        lensFilter.value = currentValue;
      }
    }
  }
  
  renderPhotos() {
    const galleryGrid = document.querySelector('#gallery-grid');
    if (!galleryGrid) return;
    
    if (this.photos.length === 0) {
      galleryGrid.innerHTML = `
        <div class="gallery-empty">
          <p>No photos found matching your filters.</p>
          <button id="clear-filters" class="gallery-button">Clear Filters</button>
        </div>
      `;
      
      const clearFiltersBtn = document.querySelector('#clear-filters');
      if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
          this.resetFilters();
        });
      }
      
      return;
    }
    
    let photosHtml = '';
    
    this.photos.forEach(photo => {
      photosHtml += `
        <div class="gallery-item" data-photo-id="${photo.id}">
          <img src="${photo.imageUrl}" alt="${photo.title}" class="gallery-item-image">
          <div class="gallery-item-info">
            <h3 class="gallery-item-title">${photo.title}</h3>
            <div class="gallery-item-exif">
              <span class="gallery-item-exif-tag">${photo.exif.camera.split(' ')[0]}</span>
              <span class="gallery-item-exif-tag">${photo.exif.focalLength}mm</span>
              <span class="gallery-item-exif-tag">${photo.exif.aperture}</span>
            </div>
            <div class="gallery-item-user">
              <div class="gallery-item-user-avatar">
                <img src="${photo.user.avatar}" alt="${photo.user.name}">
              </div>
              <span class="gallery-item-user-name">${photo.user.name}</span>
            </div>
          </div>
        </div>
      `;
    });
    
    galleryGrid.innerHTML = photosHtml;
    
    // Add click event to gallery items
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const photoId = item.dataset.photoId;
        this.openLightbox(photoId);
      });
    });
  }
  
  updatePagination() {
    const paginationInfo = document.querySelector('#pagination-info');
    const prevButton = document.querySelector('#prev-page');
    const nextButton = document.querySelector('#next-page');
    
    if (paginationInfo) {
      paginationInfo.textContent = `Page ${this.currentPage} of ${this.totalPages}`;
    }
    
    if (prevButton) {
      prevButton.disabled = this.currentPage <= 1;
    }
    
    if (nextButton) {
      nextButton.disabled = this.currentPage >= this.totalPages;
    }
  }
  
  showLoading() {
    const loadingEl = document.querySelector('.gallery-loading');
    if (loadingEl) {
      loadingEl.style.display = 'flex';
    }
  }
  
  hideLoading() {
    const loadingEl = document.querySelector('.gallery-loading');
    if (loadingEl) {
      loadingEl.style.display = 'none';
    }
  }
  
  renderError(message) {
    const galleryGrid = document.querySelector('#gallery-grid');
    if (!galleryGrid) return;
    
    galleryGrid.innerHTML = `
      <div class="gallery-error">
        <p>${message}</p>
        <button id="retry-button" class="gallery-button">Retry</button>
      </div>
    `;
    
    const retryButton = document.querySelector('#retry-button');
    if (retryButton) {
      retryButton.addEventListener('click', () => {
        this.loadPhotos();
      });
    }
  }
  
  openLightbox(photoId) {
    if (!this.options.lightboxEnabled) return;
    
    const photo = this.photos.find(p => p.id === photoId);
    if (!photo) return;
    
    const lightbox = document.querySelector('#gallery-lightbox');
    const lightboxImage = document.querySelector('.lightbox-image');
    const lightboxTitle = document.querySelector('.lightbox-title');
    const lightboxDescription = document.querySelector('.lightbox-description');
    const cameraEl = document.querySelector('.exif-item.camera span');
    const lensEl = document.querySelector('.exif-item.lens span');
    const focalLengthEl = document.querySelector('.exif-item.focal-length span');
    const apertureEl = document.querySelector('.exif-item.aperture span');
    const isoEl = document.querySelector('.exif-item.iso span');
    const shutterSpeedEl = document.querySelector('.exif-item.shutter-speed span');
    const userNameEl = document.querySelector('.user-name');
    const photoDateEl = document.querySelector('.photo-date');
    const userAvatarEl = document.querySelector('.user-avatar');
    
    if (lightboxImage) lightboxImage.src = photo.imageUrl;
    if (lightboxTitle) lightboxTitle.textContent = photo.title;
    if (lightboxDescription) lightboxDescription.textContent = photo.description;
    if (cameraEl) cameraEl.textContent = photo.exif.camera;
    if (lensEl) lensEl.textContent = photo.exif.lens;
    if (focalLengthEl) focalLengthEl.textContent = `${photo.exif.focalLength}mm`;
    if (apertureEl) apertureEl.textContent = photo.exif.aperture;
    if (isoEl) isoEl.textContent = `ISO ${photo.exif.iso}`;
    if (shutterSpeedEl) shutterSpeedEl.textContent = photo.exif.shutterSpeed;
    if (userNameEl) userNameEl.textContent = photo.user.name;
    if (photoDateEl) photoDateEl.textContent = new Date(photo.date).toLocaleDateString();
    if (userAvatarEl) userAvatarEl.innerHTML = `<img src="${photo.user.avatar}" alt="${photo.user.name}">`;
    
    this.activePhotoId = photoId;
    
    if (lightbox) {
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }
  
  closeLightbox() {
    const lightbox = document.querySelector('#gallery-lightbox');
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
    
    this.activePhotoId = null;
  }
  
  navigateLightbox(direction) {
    if (!this.activePhotoId) return;
    
    const currentIndex = this.photos.findIndex(p => p.id === this.activePhotoId);
    if (currentIndex === -1) return;
    
    let newIndex;
    if (direction === 'prev') {
      newIndex = currentIndex - 1;
      if (newIndex < 0) newIndex = this.photos.length - 1;
    } else {
      newIndex = currentIndex + 1;
      if (newIndex >= this.photos.length) newIndex = 0;
    }
    
    const newPhotoId = this.photos[newIndex].id;
    this.openLightbox(newPhotoId);
  }
  
  openUploadModal() {
    if (!this.options.uploadEnabled) return;
    
    const uploadModal = document.querySelector('#gallery-upload-modal');
    if (uploadModal) {
      uploadModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      
      // Reset form
      const titleInput = document.querySelector('#upload-title');
      const descriptionInput = document.querySelector('#upload-description');
      const cameraInput = document.querySelector('#upload-camera');
      const lensInput = document.querySelector('#upload-lens');
      const fileInput = document.querySelector('#upload-file');
      const imagePreview = document.querySelector('.upload-image-preview');
      const submitButton = document.querySelector('#submit-upload-btn');
      
      if (titleInput) titleInput.value = '';
      if (descriptionInput) descriptionInput.value = '';
      if (cameraInput) cameraInput.value = '';
      if (lensInput) lensInput.value = '';
      if (fileInput) fileInput.value = '';
      if (imagePreview) {
        imagePreview.src = '';
        imagePreview.style.display = 'none';
      }
      if (submitButton) submitButton.disabled = true;
      
      // Reset EXIF preview
      document.querySelector('#exif-focal-length').textContent = '--';
      document.querySelector('#exif-aperture').textContent = '--';
      document.querySelector('#exif-iso').textContent = '--';
      document.querySelector('#exif-shutter-speed').textContent = '--';
    }
  }
  
  closeUploadModal() {
    const uploadModal = document.querySelector('#gallery-upload-modal');
    if (uploadModal) {
      uploadModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
  
  handleFileSelect(file) {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const imagePreview = document.querySelector('.upload-image-preview');
      const submitButton = document.querySelector('#submit-upload-btn');
      
      if (imagePreview) {
        imagePreview.src = e.target.result;
        imagePreview.style.display = 'block';
      }
      
      if (submitButton) {
        submitButton.disabled = false;
      }
      
      // Simulate EXIF extraction
      this.simulateExifExtraction();
    };
    
    reader.readAsDataURL(file);
  }
  
  simulateExifExtraction() {
    // In a real implementation, this would extract EXIF data from the image
    // For demo purposes, we'll simulate random EXIF data
    const focalLengths = ['16', '24', '35', '50', '70', '85', '100', '135', '200'];
    const apertures = ['f/1.4', 'f/1.8', 'f/2.0', 'f/2.8', 'f/4.0', 'f/5.6', 'f/8.0'];
    const isos = ['100', '200', '400', '800', '1600', '3200'];
    const shutterSpeeds = ['1/1000', '1/500', '1/250', '1/125', '1/60', '1/30'];
    
    const focalLength = focalLengths[Math.floor(Math.random() * focalLengths.length)];
    const aperture = apertures[Math.floor(Math.random() * apertures.length)];
    const iso = isos[Math.floor(Math.random() * isos.length)];
    const shutterSpeed = shutterSpeeds[Math.floor(Math.random() * shutterSpeeds.length)];
    
    document.querySelector('#exif-focal-length').textContent = `${focalLength}mm`;
    document.querySelector('#exif-aperture').textContent = aperture;
    document.querySelector('#exif-iso').textContent = iso;
    document.querySelector('#exif-shutter-speed').textContent = shutterSpeed;
    
    // Auto-fill camera and lens fields if they're empty
    const cameraInput = document.querySelector('#upload-camera');
    const lensInput = document.querySelector('#upload-lens');
    
    if (cameraInput && !cameraInput.value) {
      const cameras = ['Canon EOS R5', 'Sony A7 IV', 'Nikon Z7 II', 'Fujifilm X-T4'];
      cameraInput.value = cameras[Math.floor(Math.random() * cameras.length)];
    }
    
    if (lensInput && !lensInput.value) {
      const lenses = [
        'Canon RF 24-70mm f/2.8L IS USM',
        'Sony FE 24-70mm f/2.8 GM',
        'Nikon NIKKOR Z 24-70mm f/2.8 S',
        'Fujifilm XF 16-55mm f/2.8 R LM WR'
      ];
      lensInput.value = lenses[Math.floor(Math.random() * lenses.length)];
    }
  }
  
  async submitUpload() {
    const titleInput = document.querySelector('#upload-title');
    const descriptionInput = document.querySelector('#upload-description');
    const cameraInput = document.querySelector('#upload-camera');
    const lensInput = document.querySelector('#upload-lens');
    const imagePreview = document.querySelector('.upload-image-preview');
    
    if (!titleInput || !titleInput.value.trim()) {
      alert('Please enter a title for your photo.');
      return;
    }
    
    if (!imagePreview || !imagePreview.src) {
      alert('Please select an image to upload.');
      return;
    }
    
    // Disable submit button and show loading state
    const submitButton = document.querySelector('#submit-upload-btn');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.innerHTML = '<span class="gallery-spinner small"></span> Uploading...';
    }
    
    try {
      // In a real implementation, this would upload the photo to the server
      // For demo purposes, we'll simulate a successful upload
      await this.simulatePhotoUpload({
        title: titleInput.value.trim(),
        description: descriptionInput ? descriptionInput.value.trim() : '',
        camera: cameraInput ? cameraInput.value.trim() : '',
        lens: lensInput ? lensInput.value.trim() : '',
        imageUrl: imagePreview.src
      });
      
      // Close modal and refresh gallery
      this.closeUploadModal();
      this.loadPhotos();
      
      // Show success message
      alert('Photo uploaded successfully!');
    } catch (error) {
      console.error('Error uploading photo:', error);
      alert('Failed to upload photo. Please try again.');
      
      // Reset submit button
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Upload Photo';
      }
    }
  }
  
  simulatePhotoUpload(photoData) {
    return new Promise(resolve => {
      // Simulate upload delay
      setTimeout(() => {
        console.log('Photo uploaded:', photoData);
        resolve({ success: true });
      }, 1500);
    });
  }
}

// Initialize gallery when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new InteractiveGallery();
});