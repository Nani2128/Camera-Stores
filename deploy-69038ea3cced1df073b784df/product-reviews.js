// Product Reviews JavaScript

// Sample reviews data
const sampleReviews = [
    {
        id: 1,
        productId: '1',
        reviewer: 'Sarah Mitchell',
        avatar: 'SM',
        rating: 5,
        date: '2024-01-15',
        verified: true,
        content: 'Absolutely amazing camera! The image quality is outstanding and the autofocus is incredibly fast. Perfect for both photography and videography. Highly recommend!',
        images: [
            'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=200&h=200&fit=crop',
            'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200&h=200&fit=crop'
        ],
        helpful: 24,
        userHelpful: false
    },
    {
        id: 2,
        productId: '1',
        reviewer: 'John Davis',
        avatar: 'JD',
        rating: 5,
        date: '2024-01-10',
        verified: true,
        content: 'Best camera I\'ve ever owned. The 8K video is mind-blowing and the low-light performance is exceptional. Worth every penny!',
        images: [
            'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&h=200&fit=crop'
        ],
        helpful: 18,
        userHelpful: false
    },
    {
        id: 3,
        productId: '1',
        reviewer: 'Emily Chen',
        avatar: 'EC',
        rating: 4,
        date: '2024-01-05',
        verified: true,
        content: 'Great camera with excellent features. The only downside is the battery life could be better when shooting 8K video. Otherwise, it\'s perfect!',
        images: [],
        helpful: 12,
        userHelpful: false
    },
    {
        id: 4,
        productId: '1',
        reviewer: 'Michael Brown',
        avatar: 'MB',
        rating: 5,
        date: '2023-12-28',
        verified: true,
        content: 'Professional-grade camera that delivers stunning results. The image stabilization is top-notch. Couldn\'t be happier with this purchase!',
        images: [
            'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=200&h=200&fit=crop',
            'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=200&h=200&fit=crop',
            'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&h=200&fit=crop'
        ],
        helpful: 31,
        userHelpful: false
    },
    {
        id: 5,
        productId: '1',
        reviewer: 'Lisa Anderson',
        avatar: 'LA',
        rating: 5,
        date: '2023-12-20',
        verified: true,
        content: 'Upgraded from my old DSLR and the difference is night and day. The mirrorless technology is incredible. Fast shipping too!',
        images: [],
        helpful: 9,
        userHelpful: false
    }
];

// Get reviews for a product
function getProductReviews(productId) {
    return sampleReviews.filter(review => review.productId === productId);
}

// Calculate rating statistics
function calculateRatingStats(reviews) {
    const total = reviews.length;
    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalRating = 0;
    
    reviews.forEach(review => {
        ratingCounts[review.rating]++;
        totalRating += review.rating;
    });
    
    const average = total > 0 ? (totalRating / total).toFixed(1) : 0;
    
    const percentages = {};
    for (let i = 1; i <= 5; i++) {
        percentages[i] = total > 0 ? Math.round((ratingCounts[i] / total) * 100) : 0;
    }
    
    return {
        average,
        total,
        counts: ratingCounts,
        percentages
    };
}

// Generate star rating HTML
function generateStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i - 0.5 <= rating) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

// Format date
function formatReviewDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Render reviews section
function renderReviewsSection(productId) {
    const reviews = getProductReviews(productId);
    const stats = calculateRatingStats(reviews);
    
    return `
        <div class="product-reviews-section">
            <div class="reviews-header">
                <h3><i class="fas fa-star"></i> Customer Reviews</h3>
                <button class="write-review-btn" onclick="openWriteReviewModal()">
                    <i class="fas fa-pen"></i> Write a Review
                </button>
            </div>
            
            <div class="reviews-summary">
                <div class="overall-rating-box">
                    <div class="rating-score">${stats.average}</div>
                    <div class="rating-stars-large">
                        ${generateStarRating(parseFloat(stats.average))}
                    </div>
                    <div class="rating-count">Based on ${stats.total} reviews</div>
                </div>
                
                <div class="rating-breakdown">
                    ${[5, 4, 3, 2, 1].map(rating => `
                        <div class="rating-bar-row">
                            <div class="rating-label">
                                ${rating} <i class="fas fa-star"></i>
                            </div>
                            <div class="rating-bar">
                                <div class="rating-bar-fill" style="width: ${stats.percentages[rating]}%"></div>
                            </div>
                            <div class="rating-percentage">${stats.percentages[rating]}%</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="review-filters">
                <button class="filter-btn active" data-filter="all">All Reviews</button>
                <button class="filter-btn" data-filter="5">5 Stars</button>
                <button class="filter-btn" data-filter="4">4 Stars</button>
                <button class="filter-btn" data-filter="with-photos">With Photos</button>
                <button class="filter-btn" data-filter="verified">Verified Only</button>
            </div>
            
            <div class="reviews-list">
                ${reviews.map(review => renderReviewCard(review)).join('')}
            </div>
            
            <button class="load-more-reviews">
                <i class="fas fa-chevron-down"></i> Load More Reviews
            </button>
        </div>
    `;
}

// Render individual review card
function renderReviewCard(review) {
    return `
        <div class="review-card" data-review-id="${review.id}">
            <div class="review-header">
                <div class="reviewer-info">
                    <div class="reviewer-avatar">${review.avatar}</div>
                    <div class="reviewer-details">
                        <h4>${review.reviewer}</h4>
                        ${review.verified ? '<span class="verified-badge"><i class="fas fa-check-circle"></i> Verified Purchase</span>' : ''}
                    </div>
                </div>
                <div class="review-date">${formatReviewDate(review.date)}</div>
            </div>
            
            <div class="review-rating">
                ${generateStarRating(review.rating)}
            </div>
            
            <div class="review-content">
                ${review.content}
            </div>
            
            ${review.images.length > 0 ? `
                <div class="review-images">
                    ${review.images.map(img => `
                        <img src="${img}" alt="Review photo" class="review-image" onclick="openImageModal('${img}')">
                    `).join('')}
                </div>
            ` : ''}
            
            <div class="review-actions">
                <button class="review-action-btn helpful ${review.userHelpful ? 'active' : ''}" onclick="markHelpful(${review.id})">
                    <i class="fas fa-thumbs-up"></i>
                    <span>Helpful (${review.helpful})</span>
                </button>
                <button class="review-action-btn" onclick="reportReview(${review.id})">
                    <i class="fas fa-flag"></i>
                    <span>Report</span>
                </button>
            </div>
        </div>
    `;
}

// Mark review as helpful
function markHelpful(reviewId) {
    const review = sampleReviews.find(r => r.id === reviewId);
    if (!review) return;
    
    review.userHelpful = !review.userHelpful;
    review.helpful += review.userHelpful ? 1 : -1;
    
    // Update UI
    const reviewCard = document.querySelector(`[data-review-id="${reviewId}"]`);
    const helpfulBtn = reviewCard.querySelector('.helpful');
    helpfulBtn.classList.toggle('active');
    helpfulBtn.querySelector('span').textContent = `Helpful (${review.helpful})`;
}

// Report review
function reportReview(reviewId) {
    alert('Thank you for reporting. Our team will review this shortly.');
}

// Open write review modal
function openWriteReviewModal() {
    alert('Write review modal would open here. In a full implementation, this would show a form to submit a review.');
}

// Open image modal
function openImageModal(imageUrl) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            <img src="${imageUrl}" alt="Review photo" style="width: 100%; border-radius: 8px;">
        </div>
    `;
    document.body.appendChild(modal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Initialize review filters
function initReviewFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filterReviews(filter);
        });
    });
}

// Filter reviews
function filterReviews(filter) {
    const reviewCards = document.querySelectorAll('.review-card');
    
    reviewCards.forEach(card => {
        const reviewId = parseInt(card.dataset.reviewId);
        const review = sampleReviews.find(r => r.id === reviewId);
        
        let show = true;
        
        if (filter === 'all') {
            show = true;
        } else if (filter === '5' || filter === '4') {
            show = review.rating === parseInt(filter);
        } else if (filter === 'with-photos') {
            show = review.images.length > 0;
        } else if (filter === 'verified') {
            show = review.verified;
        }
        
        card.style.display = show ? 'block' : 'none';
    });
}

