// Authentication System with LocalStorage
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Check if user is already logged in
        const sessionUser = sessionStorage.getItem('currentUser');
        if (sessionUser) {
            this.currentUser = JSON.parse(sessionUser);
            this.updateUIForLoggedInUser();
        }
    }

    // Register new user
    register(userData) {
        const users = this.getAllUsers();
        
        // Check if user already exists
        if (users.find(u => u.email === userData.email)) {
            return { success: false, message: 'User already exists with this email' };
        }

        // Create new user object
        const newUser = {
            id: 'USER-' + Date.now(),
            email: userData.email,
            password: this.hashPassword(userData.password), // In production, use proper hashing
            firstName: userData.firstName || '',
            lastName: userData.lastName || '',
            phone: userData.phone || '',
            address: {
                street: userData.street || '',
                city: userData.city || '',
                state: userData.state || '',
                zipCode: userData.zipCode || '',
                country: userData.country || ''
            },
            preferences: {
                brands: userData.brands || [],
                language: userData.language || 'en',
                currency: userData.currency || 'USD',
                newsletter: userData.newsletter || false
            },
            registeredDate: new Date().toISOString(),
            isActive: true,
            orders: [],
            wishlist: [],
            cart: []
        };

        // Save to localStorage
        users.push(newUser);
        localStorage.setItem('registeredUsers', JSON.stringify(users));

        return { success: true, message: 'Registration successful!', user: newUser };
    }

    // Login user
    login(email, password, rememberMe = false) {
        const users = this.getAllUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
            return { success: false, message: 'User not found' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, message: 'Incorrect password' };
        }

        if (!user.isActive) {
            return { success: false, message: 'Account is inactive' };
        }

        // Create session
        const userSession = {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            preferences: user.preferences
        };

        sessionStorage.setItem('currentUser', JSON.stringify(userSession));
        
        if (rememberMe) {
            localStorage.setItem('rememberedUser', email);
        }

        this.currentUser = userSession;
        this.updateUIForLoggedInUser();

        return { success: true, message: 'Login successful!', user: userSession };
    }

    // Logout user
    logout() {
        sessionStorage.removeItem('currentUser');
        this.currentUser = null;
        this.updateUIForLoggedOutUser();
        window.location.href = 'index.html';
    }

    // Get all users
    getAllUsers() {
        return JSON.parse(localStorage.getItem('registeredUsers')) || [];
    }

    // Get current user full data
    getCurrentUserData() {
        if (!this.currentUser) return null;
        const users = this.getAllUsers();
        return users.find(u => u.id === this.currentUser.id);
    }

    // Update user profile
    updateProfile(updates) {
        if (!this.currentUser) {
            return { success: false, message: 'No user logged in' };
        }

        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex === -1) {
            return { success: false, message: 'User not found' };
        }

        // Update user data
        users[userIndex] = { ...users[userIndex], ...updates };
        localStorage.setItem('registeredUsers', JSON.stringify(users));

        // Update session
        const userSession = {
            id: users[userIndex].id,
            email: users[userIndex].email,
            firstName: users[userIndex].firstName,
            lastName: users[userIndex].lastName,
            preferences: users[userIndex].preferences
        };
        sessionStorage.setItem('currentUser', JSON.stringify(userSession));
        this.currentUser = userSession;

        return { success: true, message: 'Profile updated successfully!' };
    }

    // Simple password hashing (use bcrypt in production)
    hashPassword(password) {
        // This is NOT secure - use proper hashing in production
        return btoa(password);
    }

    // Update UI for logged in user
    updateUIForLoggedInUser() {
        const profileBtn = document.querySelector('.profile-btn');
        if (profileBtn && this.currentUser) {
            profileBtn.innerHTML = `
                <div class="profile-icon logged-in">
                    <span class="user-initial">${this.currentUser.firstName?.charAt(0) || this.currentUser.email.charAt(0)}</span>
                </div>
            `;
            profileBtn.title = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }

        // Show user name in header if element exists
        const userNameElement = document.getElementById('userName');
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }
    }

    // Update UI for logged out user
    updateUIForLoggedOutUser() {
        const profileBtn = document.querySelector('.profile-btn');
        if (profileBtn) {
            profileBtn.innerHTML = `
                <div class="profile-icon">
                    <i class="fas fa-user"></i>
                </div>
            `;
            profileBtn.title = 'User profile';
        }
    }

    // Check if user is logged in
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // Auto-fill checkout form
    autoFillCheckoutForm() {
        if (!this.isLoggedIn()) return;

        const userData = this.getCurrentUserData();
        if (!userData) return;

        // Fill form fields
        const fields = {
            'firstName': userData.firstName,
            'lastName': userData.lastName,
            'email': userData.email,
            'phone': userData.phone,
            'address': userData.address?.street,
            'city': userData.address?.city,
            'state': userData.address?.state,
            'zipCode': userData.address?.zipCode,
            'country': userData.address?.country
        };

        Object.keys(fields).forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (field && fields[fieldName]) {
                field.value = fields[fieldName];
            }
        });
    }

    // Save order to user history
    saveOrder(orderData) {
        if (!this.isLoggedIn()) {
            // Save as guest order
            const guestOrders = JSON.parse(localStorage.getItem('guestOrders')) || [];
            guestOrders.push({
                ...orderData,
                id: 'ORDER-' + Date.now(),
                date: new Date().toISOString(),
                isGuest: true
            });
            localStorage.setItem('guestOrders', JSON.stringify(guestOrders));
            return;
        }

        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex !== -1) {
            users[userIndex].orders = users[userIndex].orders || [];
            users[userIndex].orders.push({
                ...orderData,
                id: 'ORDER-' + Date.now(),
                date: new Date().toISOString()
            });
            localStorage.setItem('registeredUsers', JSON.stringify(users));
        }

        // Also save to global orders for admin panel
        const allOrders = JSON.parse(localStorage.getItem('userOrders')) || [];
        allOrders.push({
            ...orderData,
            id: 'ORDER-' + Date.now(),
            date: new Date().toISOString(),
            customer: {
                id: this.currentUser.id,
                email: this.currentUser.email,
                name: `${this.currentUser.firstName} ${this.currentUser.lastName}`
            }
        });
        localStorage.setItem('userOrders', JSON.stringify(allOrders));
    }

    // Get user orders
    getUserOrders() {
        if (!this.isLoggedIn()) return [];
        const userData = this.getCurrentUserData();
        return userData?.orders || [];
    }

    // Update wishlist
    updateWishlist(productId, action = 'add') {
        if (!this.isLoggedIn()) {
            // Handle guest wishlist
            const guestWishlist = JSON.parse(localStorage.getItem('guestWishlist')) || [];
            if (action === 'add' && !guestWishlist.includes(productId)) {
                guestWishlist.push(productId);
            } else if (action === 'remove') {
                const index = guestWishlist.indexOf(productId);
                if (index > -1) guestWishlist.splice(index, 1);
            }
            localStorage.setItem('guestWishlist', JSON.stringify(guestWishlist));
            return;
        }

        const users = this.getAllUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex !== -1) {
            users[userIndex].wishlist = users[userIndex].wishlist || [];
            if (action === 'add' && !users[userIndex].wishlist.includes(productId)) {
                users[userIndex].wishlist.push(productId);
            } else if (action === 'remove') {
                const index = users[userIndex].wishlist.indexOf(productId);
                if (index > -1) users[userIndex].wishlist.splice(index, 1);
            }
            localStorage.setItem('registeredUsers', JSON.stringify(users));
        }
    }
}

// Initialize auth system
const authSystem = new AuthSystem();

// Make it globally available
window.authSystem = authSystem;

