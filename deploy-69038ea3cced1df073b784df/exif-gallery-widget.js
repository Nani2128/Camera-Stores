/**
 * EXIF-based Sample Photo Widget
 * Shows real sample shots taken with the exact gear (EXIF filters: lens, focal length, ISO)
 */

class ExifGalleryWidget {
  constructor(options = {}) {
    this.options = {
      containerSelector: '.product-exif-gallery',
      apiEndpoint: '/api/sample-photos',
      productId: null,
      filters: {
        camera: null,
        lens: null,
        focalLength: null,
        aperture: null,
        iso: null,
        shutterspeed: null
      },
      initialCount: 6,
      loadMoreStep: 6,
      ...options
    };
    
    this.container = document.querySelector(this.options.containerSelector);
    this.currentPage = 1;
    this.totalPhotos = 0;
    this.isLoading = false;
    
    if (this.container) {
      this.init();
    }
  }
  
  init() {
    // Create gallery structure
    this.createGalleryStructure();
    
    // Extract product info from page if not provided
    if (!this.options.productId) {
      this.extractProductInfo();
    }
    
    // Load initial photos
    this.loadPhotos();
    
    // Initialize filter controls
    this.initFilters();
    
    // Add scroll listener for infinite loading
    this.addScrollListener();
  }
  
  createGalleryStructure() {
    this.container.innerHTML = `
      <div class="exif-gallery-header">
        <h3>Sample Photos Taken With This Gear</h3>
        <div class="exif-gallery-filters">
          <div class="filter-group">
            <label>Focal Length</label>
            <select class="filter-focal-length">
              <option value="">All</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Aperture</label>
            <select class="filter-aperture">
              <option value="">All</option>
            </select>
          </div>
          <div class="filter-group">
            <label>ISO</label>
            <select class="filter-iso">
              <option value="">All</option>
            </select>
          </div>
        </div>
      </div>
      <div class="exif-gallery-grid"></div>
      <div class="exif-gallery-loader">
        <div class="loader-spinner"></div>
      </div>
      <div class="exif-gallery-load-more">
        <button class="load-more-btn">Load More</button>
      </div>
    `;
    
    this.galleryGrid = this.container.querySelector('.exif-gallery-grid');
    this.loader = this.container.querySelector('.exif-gallery-loader');
    this.loadMoreBtn = this.container.querySelector('.load-more-btn');
    
    // Add event listener to load more button
    this.loadMoreBtn.addEventListener('click', () => this.loadMorePhotos());
    
    // Add lightbox container if not exists
    if (!document.getElementById('exif-lightbox')) {
      const lightbox = document.createElement('div');
      lightbox.id = 'exif-lightbox';
      lightbox.className = 'exif-lightbox';
      lightbox.innerHTML = `
        <div class="lightbox-content">
          <button class="lightbox-close">&times;</button>
          <button class="lightbox-prev">&lt;</button>
          <button class="lightbox-next">&gt;</button>
          <div class="lightbox-image-container">
            <img class="lightbox-image" src="" alt="">
          </div>
          <div class="lightbox-exif-info"></div>
        </div>
      `;
      document.body.appendChild(lightbox);
      
      // Add lightbox event listeners
      document.getElementById('exif-lightbox').addEventListener('click', (e) => {
        if (e.target.id === 'exif-lightbox' || e.target.classList.contains('lightbox-close')) {
          this.closeLightbox();
        }
      });
      
      document.querySelector('.lightbox-prev').addEventListener('click', () => this.navigateLightbox(-1));
      document.querySelector('.lightbox-next').addEventListener('click', () => this.navigateLightbox(1));
    }
  }
  
  extractProductInfo() {
    // Extract product ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    this.options.productId = urlParams.get('id');
    
    // Extract product name for API fallback
    const productTitle = document.querySelector('.product-title')?.textContent;
    if (productTitle) {
      this.options.productName = productTitle.trim();
    }
  }
  
  async loadPhotos(isLoadMore = false) {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.showLoader();
    
    if (!isLoadMore) {
      this.galleryGrid.innerHTML = '';
      this.currentPage = 1;
    }
    
    try {
      // In a real implementation, this would be an actual API call
      // For demo purposes, we'll simulate results
      const photos = await this.fetchSamplePhotos();
      
      if (photos.length === 0 && !isLoadMore) {
        this.showNoResults();
        return;
      }
      
      this.renderPhotos(photos);
      this.updateFilterOptions(photos);
      
      // Update load more button visibility
      this.loadMoreBtn.style.display = this.totalPhotos > this.currentPage * this.options.initialCount ? 'block' : 'none';
    } catch (error) {
      console.error('Error loading sample photos:', error);
      this.showError();
    } finally {
      this.isLoading = false;
      this.hideLoader();
    }
  }
  
  async fetchSamplePhotos() {
    // This simulates an API response with sample photos
    // In production, replace with actual API call
    return new Promise(resolve => {
      setTimeout(() => {
        // Generate sample photos with EXIF data
        const samplePhotos = [];
        const totalToGenerate = this.currentPage === 1 ? this.options.initialCount : this.options.loadMoreStep;
        const startIndex = (this.currentPage - 1) * this.options.initialCount;
        
        // Set total for pagination
        if (this.currentPage === 1) {
          this.totalPhotos = 18; // Simulate total available photos
        }
        
        for (let i = 0; i < totalToGenerate; i++) {
          const index = startIndex + i;
          if (index >= this.totalPhotos) break;
          
          // Generate varied EXIF data
          const focalLengths = [24, 35, 50, 70, 85, 100, 135, 200];
          const apertures = [1.4, 1.8, 2.0, 2.8, 4, 5.6, 8, 11, 16];
          const isos = [100, 200, 400, 800, 1600, 3200, 6400];
          const shutterSpeeds = ['1/30', '1/60', '1/125', '1/250', '1/500', '1/1000', '1/2000'];
          
          // Apply filters if set
          let includePhoto = true;
          if (this.options.filters.focalLength && this.options.filters.focalLength !== '') {
            includePhoto = focalLengths[index % focalLengths.length] == this.options.filters.focalLength;
          }
          if (includePhoto && this.options.filters.aperture && this.options.filters.aperture !== '') {
            includePhoto = apertures[index % apertures.length] == this.options.filters.aperture;
          }
          if (includePhoto && this.options.filters.iso && this.options.filters.iso !== '') {
            includePhoto = isos[index % isos.length] == this.options.filters.iso;
          }
          
          if (includePhoto) {
            samplePhotos.push({
              id: `photo-${index + 1}`,
              url: `/images/sample-photos/sample-${(index % 12) + 1}.jpg`,
              thumbnail: `/images/sample-photos/sample-${(index % 12) + 1}-thumb.jpg`,
              title: `Sample Photo ${index + 1}`,
              photographer: `Photographer ${(index % 5) + 1}`,
              exif: {
                camera: 'Canon EOS R5',
                lens: 'Canon RF 24-70mm f/2.8L IS USM',
                focalLength: focalLengths[index % focalLengths.length],
                aperture: apertures[index % apertures.length],
                iso: isos[index % isos.length],
                shutterspeed: shutterSpeeds[index % shutterSpeeds.length],
                dateTaken: new Date(2023, index % 12, (index % 28) + 1).toISOString()
              }
            });
          }
        }
        
        resolve(samplePhotos);
      }, 600);
    });
  }
  
  renderPhotos(photos) {
    photos.forEach(photo => {
      const photoElement = document.createElement('div');
      photoElement.className = 'exif-gallery-item';
      photoElement.dataset.photoId = photo.id;
      
      photoElement.innerHTML = `
        <div class="photo-container">
          <img src="${photo.thumbnail}" alt="${photo.title}" loading="lazy">
          <div class="photo-overlay">
            <div class="photo-exif">
              <span>${photo.exif.focalLength}mm</span>
              <span>f/${photo.exif.aperture}</span>
              <span>ISO ${photo.exif.iso}</span>
            </div>
          </div>
        </div>
        <div class="photo-info">
          <div class="photo-title">${photo.title}</div>
          <div class="photo-photographer">by ${photo.photographer}</div>
        </div>
      `;
      
      photoElement.addEventListener('click', () => this.openLightbox(photo));
      
      this.galleryGrid.appendChild(photoElement);
    });
  }
  
  updateFilterOptions(photos) {
    if (this.currentPage !== 1) return;
    
    // Extract unique values for each filter
    const focalLengths = new Set();
    const apertures = new Set();
    const isos = new Set();
    
    photos.forEach(photo => {
      focalLengths.add(photo.exif.focalLength);
      apertures.add(photo.exif.aperture);
      isos.add(photo.exif.iso);
    });
    
    // Update filter dropdowns
    this.updateFilterDropdown('.filter-focal-length', Array.from(focalLengths).sort((a, b) => a - b));
    this.updateFilterDropdown('.filter-aperture', Array.from(apertures).sort((a, b) => a - b));
    this.updateFilterDropdown('.filter-iso', Array.from(isos).sort((a, b) => a - b));
  }
  
  updateFilterDropdown(selector, values) {
    const dropdown = this.container.querySelector(selector);
    if (!dropdown) return;
    
    // Keep the first "All" option
    dropdown.innerHTML = '<option value="">All</option>';
    
    values.forEach(value => {
      const option = document.createElement('option');
      option.value = value;
      
      if (selector === '.filter-focal-length') {
        option.textContent = `${value}mm`;
      } else if (selector === '.filter-aperture') {
        option.textContent = `f/${value}`;
      } else if (selector === '.filter-iso') {
        option.textContent = `ISO ${value}`;
      } else {
        option.textContent = value;
      }
      
      dropdown.appendChild(option);
    });
  }
  
  initFilters() {
    const focalLengthFilter = this.container.querySelector('.filter-focal-length');
    const apertureFilter = this.container.querySelector('.filter-aperture');
    const isoFilter = this.container.querySelector('.filter-iso');
    
    focalLengthFilter?.addEventListener('change', (e) => {
      this.options.filters.focalLength = e.target.value;
      this.loadPhotos();
    });
    
    apertureFilter?.addEventListener('change', (e) => {
      this.options.filters.aperture = e.target.value;
      this.loadPhotos();
    });
    
    isoFilter?.addEventListener('change', (e) => {
      this.options.filters.iso = e.target.value;
      this.loadPhotos();
    });
  }
  
  loadMorePhotos() {
    this.currentPage++;
    this.loadPhotos(true);
  }
  
  addScrollListener() {
    // Implement infinite scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.isLoading && this.totalPhotos > this.currentPage * this.options.initialCount) {
          this.loadMorePhotos();
        }
      });
    }, { threshold: 0.5 });
    
    observer.observe(this.loadMoreBtn);
  }
  
  openLightbox(photo) {
    const lightbox = document.getElementById('exif-lightbox');
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const lightboxInfo = lightbox.querySelector('.lightbox-exif-info');
    
    // Set current photo data
    lightbox.dataset.currentPhotoId = photo.id;
    
    // Set image source
    lightboxImage.src = photo.url;
    lightboxImage.alt = photo.title;
    
    // Format date
    const dateTaken = new Date(photo.exif.dateTaken);
    const formattedDate = dateTaken.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    // Set EXIF info
    lightboxInfo.innerHTML = `
      <h3>${photo.title}</h3>
      <p class="photographer">by ${photo.photographer}</p>
      <div class="exif-details">
        <div class="exif-detail">
          <span class="exif-label">Camera</span>
          <span class="exif-value">${photo.exif.camera}</span>
        </div>
        <div class="exif-detail">
          <span class="exif-label">Lens</span>
          <span class="exif-value">${photo.exif.lens}</span>
        </div>
        <div class="exif-detail">
          <span class="exif-label">Focal Length</span>
          <span class="exif-value">${photo.exif.focalLength}mm</span>
        </div>
        <div class="exif-detail">
          <span class="exif-label">Aperture</span>
          <span class="exif-value">f/${photo.exif.aperture}</span>
        </div>
        <div class="exif-detail">
          <span class="exif-label">ISO</span>
          <span class="exif-value">${photo.exif.iso}</span>
        </div>
        <div class="exif-detail">
          <span class="exif-label">Shutter Speed</span>
          <span class="exif-value">${photo.exif.shutterspeed}</span>
        </div>
        <div class="exif-detail">
          <span class="exif-label">Date Taken</span>
          <span class="exif-value">${formattedDate}</span>
        </div>
      </div>
    `;
    
    // Show lightbox
    lightbox.classList.add('active');
    document.body.classList.add('lightbox-open');
  }
  
  closeLightbox() {
    const lightbox = document.getElementById('exif-lightbox');
    lightbox.classList.remove('active');
    document.body.classList.remove('lightbox-open');
  }
  
  navigateLightbox(direction) {
    const currentPhotoId = document.getElementById('exif-lightbox').dataset.currentPhotoId;
    const galleryItems = Array.from(this.galleryGrid.querySelectorAll('.exif-gallery-item'));
    const currentIndex = galleryItems.findIndex(item => item.dataset.photoId === currentPhotoId);
    
    if (currentIndex === -1) return;
    
    let nextIndex = currentIndex + direction;
    
    // Handle wrapping
    if (nextIndex < 0) {
      nextIndex = galleryItems.length - 1;
    } else if (nextIndex >= galleryItems.length) {
      nextIndex = 0;
    }
    
    // Load more if needed
    if (nextIndex === galleryItems.length - 1 && this.totalPhotos > this.currentPage * this.options.initialCount) {
      this.loadMorePhotos();
    }
    
    // Trigger click on next item
    galleryItems[nextIndex]?.click();
  }
  
  showLoader() {
    this.loader.style.display = 'flex';
  }
  
  hideLoader() {
    this.loader.style.display = 'none';
  }
  
  showNoResults() {
    this.galleryGrid.innerHTML = `
      <div class="exif-gallery-no-results">
        <p>No sample photos found for this product.</p>
        <p>Be the first to share your photos taken with this gear!</p>
        <button class="upload-sample-btn">Upload Your Photo</button>
      </div>
    `;
    
    this.container.querySelector('.upload-sample-btn')?.addEventListener('click', () => {
      // Implement photo upload functionality
      console.log('Upload photo clicked');
    });
  }
  
  showError() {
    this.galleryGrid.innerHTML = `
      <div class="exif-gallery-error">
        <p>Error loading sample photos. Please try again later.</p>
        <button class="retry-btn">Retry</button>
      </div>
    `;
    
    this.container.querySelector('.retry-btn')?.addEventListener('click', () => {
      this.loadPhotos();
    });
  }
}

// Add styles
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('exif-gallery-styles')) {
    const style = document.createElement('style');
    style.id = 'exif-gallery-styles';
    style.textContent = `
      .product-exif-gallery {
        margin: 40px 0;
        font-family: var(--font-primary, 'Inter', sans-serif);
      }
      
      .exif-gallery-header {
        margin-bottom: 20px;
      }
      
      .exif-gallery-header h3 {
        font-size: 1.5rem;
        margin-bottom: 16px;
      }
      
      .exif-gallery-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 20px;
      }
      
      .filter-group {
        display: flex;
        flex-direction: column;
      }
      
      .filter-group label {
        font-size: 0.85rem;
        margin-bottom: 4px;
        color: #666;
      }
      
      .filter-group select {
        padding: 8px 12px;
        border-radius: 6px;
        border: 1px solid #ddd;
        background-color: #fff;
        min-width: 120px;
      }
      
      .exif-gallery-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 20px;
      }
      
      .exif-gallery-item {
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s, box-shadow 0.3s;
        cursor: pointer;
        background-color: #fff;
      }
      
      .exif-gallery-item:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
      }
      
      .photo-container {
        position: relative;
        aspect-ratio: 3/2;
        overflow: hidden;
      }
      
      .photo-container img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.5s;
      }
      
      .exif-gallery-item:hover .photo-container img {
        transform: scale(1.05);
      }
      
      .photo-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 12px;
        background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
        color: #fff;
        opacity: 0;
        transition: opacity 0.3s;
      }
      
      .exif-gallery-item:hover .photo-overlay {
        opacity: 1;
      }
      
      .photo-exif {
        display: flex;
        gap: 10px;
        font-size: 0.85rem;
      }
      
      .photo-info {
        padding: 12px;
      }
      
      .photo-title {
        font-weight: 600;
        margin-bottom: 4px;
      }
      
      .photo-photographer {
        font-size: 0.85rem;
        color: #666;
      }
      
      .exif-gallery-loader {
        display: none;
        justify-content: center;
        padding: 20px 0;
      }
      
      .loader-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(0, 0, 0, 0.1);
        border-radius: 50%;
        border-top-color: var(--color-primary, #3498db);
        animation: spin 1s ease-in-out infinite;
      }
      
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      
      .exif-gallery-load-more {
        text-align: center;
        margin-top: 30px;
      }
      
      .load-more-btn {
        padding: 10px 20px;
        background-color: var(--color-primary, #3498db);
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
        transition: background-color 0.2s;
      }
      
      .load-more-btn:hover {
        background-color: var(--color-primary-dark, #2980b9);
      }
      
      .exif-gallery-no-results,
      .exif-gallery-error {
        text-align: center;
        padding: 40px 20px;
        background-color: #f8f9fa;
        border-radius: 8px;
      }
      
      .upload-sample-btn,
      .retry-btn {
        margin-top: 16px;
        padding: 10px 20px;
        background-color: var(--color-primary, #3498db);
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 500;
      }
      
      /* Lightbox styles */
      .exif-lightbox {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.9);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s, visibility 0.3s;
      }
      
      .exif-lightbox.active {
        opacity: 1;
        visibility: visible;
      }
      
      .lightbox-content {
        position: relative;
        display: flex;
        flex-direction: column;
        max-width: 90%;
        max-height: 90%;
        background-color: #fff;
        border-radius: 8px;
        overflow: hidden;
      }
      
      @media (min-width: 768px) {
        .lightbox-content {
          flex-direction: row;
          max-width: 80%;
          max-height: 80%;
        }
      }
      
      .lightbox-close {
        position: absolute;
        top: 10px;
        right: 10px;
        width: 30px;
        height: 30px;
        background-color: rgba(0, 0, 0, 0.5);
        color: white;
        border: none;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        z-index: 10;
      }
      
      .lightbox-prev,
      .lightbox-next {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 40px;
        height: 40px;
        background-color: rgba(0, 0, 0, 0.5);
        color: white;
        border: none;
        border-radius: 50%;
        font-size: 20px;
        cursor: pointer;
        z-index: 10;
      }
      
      .lightbox-prev {
        left: 10px;
      }
      
      .lightbox-next {
        right: 10px;
      }
      
      .lightbox-image-container {
        flex: 2;
        background-color: #000;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      
      .lightbox-image {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
      
      .lightbox-exif-info {
        flex: 1;
        padding: 20px;
        overflow-y: auto;
        background-color: #fff;
      }
      
      .lightbox-exif-info h3 {
        margin-top: 0;
        margin-bottom: 5px;
      }
      
      .photographer {
        color: #666;
        margin-bottom: 20px;
      }
      
      .exif-details {
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
      }
      
      .exif-detail {
        display: flex;
        flex-direction: column;
      }
      
      .exif-label {
        font-size: 0.85rem;
        color: #666;
      }
      
      .exif-value {
        font-weight: 500;
      }
      
      body.lightbox-open {
        overflow: hidden;
      }
      
      /* Responsive adjustments */
      @media (max-width: 768px) {
        .exif-gallery-grid {
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 10px;
        }
        
        .exif-gallery-filters {
          flex-direction: column;
          gap: 10px;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  // Initialize gallery on product pages
  const productContainer = document.querySelector('.product-container');
  if (productContainer) {
    // Create gallery container if it doesn't exist
    if (!document.querySelector('.product-exif-gallery')) {
      const galleryContainer = document.createElement('div');
      galleryContainer.className = 'product-exif-gallery';
      productContainer.appendChild(galleryContainer);
    }
    
    // Initialize gallery
    new ExifGalleryWidget();
  }
});