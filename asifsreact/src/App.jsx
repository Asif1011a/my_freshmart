import React, { useState, useEffect } from 'react';
import './App.css';
import './AboutContact.css';
import './responsive.css';
import './AdminStyles.css';
import { authAPI, productsAPI, ordersAPI, adminAPI, getStoredUser } from './services/api';
import AdminDashboard from './components/AdminDashboard';
import AdminProducts from './components/AdminProducts';
import AdminOrders from './components/AdminOrders';
import AdminCustomers from './components/AdminCustomers';
import AdminProfile from './components/AdminProfile';
import AdminFeedbacks from './components/AdminFeedbacks';
import BannerSlider from './components/BannerSlider';
import FeedbackForm from './components/FeedbackForm';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [cartItems, setCartItems] = useState([]);
  const [notification, setNotification] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showBill, setShowBill] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [user, setUser] = useState(null);
  const [authErrors, setAuthErrors] = useState({});
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [orders, setOrders] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [otpStore, setOtpStore] = useState({});
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState(1);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotPasswordErrors, setForgotPasswordErrors] = useState({});
  const [helpSearchQuery, setHelpSearchQuery] = useState('');
  const [selectedHelpCategory, setSelectedHelpCategory] = useState('all');
  const [expandedFAQ, setExpandedFAQ] = useState(null);


  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  // Handle URL hash routing for feedback
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      if (hash === 'feedback') {
        setCurrentPage('feedback');
      }
    };
    
    // Check initial hash
    handleHashChange();
    
    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // Load products from backend
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await productsAPI.getAll();
        // Map MongoDB _id to id for frontend compatibility
        const mappedProducts = data.map(product => ({
          ...product,
          id: product._id || product.id
        }));
        setProducts(mappedProducts);
        console.log('Products loaded:', mappedProducts.length);
      } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to demo products if backend fails
        setProducts([
          { id: 1, name: 'Basmati Rice', price: 120, oldPrice: 150, category: 'rice', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=200&fit=crop', rating: 4.5, discount: '20% OFF', inStock: true },
          { id: 2, name: 'Wheat Flour', price: 45, oldPrice: 55, category: 'flour', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&h=200&fit=crop', rating: 4.2, discount: '18% OFF', inStock: true },
          { id: 3, name: 'Toor Dal', price: 85, oldPrice: 100, category: 'dal', image: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=300&h=200&fit=crop', rating: 4.3, discount: '15% OFF', inStock: true },
          { id: 4, name: 'Sunflower Oil', price: 140, oldPrice: 160, category: 'oil', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&h=200&fit=crop', rating: 4.1, discount: '12% OFF', inStock: true },
          { id: 5, name: 'Turmeric Powder', price: 35, oldPrice: 45, category: 'spices', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&h=200&fit=crop', rating: 4.4, discount: '22% OFF', inStock: true },
          { id: 6, name: 'Organic Honey', price: 180, oldPrice: 220, category: 'organic', image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=300&h=200&fit=crop', rating: 4.7, discount: '18% OFF', inStock: true }
        ]);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  // Load user orders when user changes
  useEffect(() => {
    const loadUserOrders = async () => {
      if (user && user.role !== 'admin') {
        try {
          const response = await ordersAPI.getUserOrders();
          setOrders(response.orders || []);
        } catch (error) {
          console.error('Error loading orders:', error);
        }
      }
    };
    loadUserOrders();
  }, [user]);



  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showMobileMenu && !event.target.closest('.nav') && !event.target.closest('.mobile-menu-btn')) {
        setShowMobileMenu(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMobileMenu]);



  const categories = [
    { id: 'all', name: 'All Products', icon: '🛒', count: products.length, color: '#667eea', bgImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&h=200&fit=crop' },
    { id: 'flour', name: 'Flours & Grains', icon: '🌾', count: products.filter(p => p.category === 'flour').length, color: '#f093fb', bgImage: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&h=200&fit=crop' },
    { id: 'rice', name: 'Rice Varieties', icon: '🍚', count: products.filter(p => p.category === 'rice').length, color: '#4facfe', bgImage: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&h=200&fit=crop' },
    { id: 'dal', name: 'Dals & Pulses', icon: '🫘', count: products.filter(p => p.category === 'dal').length, color: '#43e97b', bgImage: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=300&h=200&fit=crop' },
    { id: 'oil', name: 'Cooking Oils', icon: '🫒', count: products.filter(p => p.category === 'oil').length, color: '#fa709a', bgImage: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=300&h=200&fit=crop' },
    { id: 'spices', name: 'Spices & Masalas', icon: '🌶️', count: products.filter(p => p.category === 'spices').length, color: '#ffecd2', bgImage: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&h=200&fit=crop' }
  ];

  const topCategories = [
    { id: 'vegetables', name: 'Vegetables & Fruits', icon: '🥬', subtitle: 'Fresh & Organic', bgImage: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400&h=250&fit=crop', color: '#38a169' },
    { id: 'dairy', name: 'Dairy & Breakfast', icon: '🥛', subtitle: 'Milk, Bread & More', bgImage: 'https://images.unsplash.com/photo-1628288501651-6f4b8b4d6e6c?w=400&h=250&fit=crop', color: '#3182ce' },
    { id: 'snacks', name: 'Snacks & Beverages', icon: '🍿', subtitle: 'Chips, Drinks & More', bgImage: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=400&h=250&fit=crop', color: '#d69e2e' },
    { id: 'personal', name: 'Personal Care', icon: '🧴', subtitle: 'Health & Beauty', bgImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=250&fit=crop', color: '#805ad5' },
    { id: 'household', name: 'Household Items', icon: '🧽', subtitle: 'Cleaning & Kitchen', bgImage: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400&h=250&fit=crop', color: '#e53e3e' },
    { id: 'baby', name: 'Baby Care', icon: '👶', subtitle: 'Diapers & Food', bgImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=250&fit=crop', color: '#ed8936' }
  ];

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  const addToCart = (product) => {
    if (!user) {
      showNotification('Please login to shop!');
      setCurrentPage('login');
      return;
    }
    
    const existingItem = cartItems.find(item => item.id === product.id);
    if (existingItem) {
      setCartItems(cartItems.map(item => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
    showNotification(`${product.name} added to cart!`);
  };

  const removeFromCart = (productId) => {
    const existingItem = cartItems.find(item => item.id === productId);
    if (existingItem.quantity === 1) {
      setCartItems(cartItems.filter(item => item.id !== productId));
    } else {
      setCartItems(cartItems.map(item => 
        item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      ));
    }
  };

  const getTotalItems = () => cartItems.reduce((total, item) => total + item.quantity, 0);
  const getTotalPrice = () => cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const validateForm = (formData) => {
    const errors = {};
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!nameRegex.test(formData.name)) {
      errors.name = 'Name must be 2-50 characters, letters only';
    }
    if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!phoneRegex.test(formData.phone)) {
      errors.phone = 'Phone must be 10 digits starting with 6-9';
    }
    if (!formData.subject) {
      errors.subject = 'Please select a subject';
    }
    if (formData.message.length < 10) {
      errors.message = 'Message must be at least 10 characters';
    }

    return errors;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const formData = {
      name: e.target.name.value,
      email: e.target.email.value,
      phone: e.target.phone.value,
      subject: e.target.subject.value,
      message: e.target.message.value
    };

    const errors = validateForm(formData);
    setFormErrors(errors);

    if (Object.keys(errors).length === 0) {
      showNotification('Message sent successfully! We\'ll get back to you soon.');
      e.target.reset();
      setFormErrors({});
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const formData = {
      email: e.target.email.value,
      password: e.target.password.value
    };
    
    const errors = {};
    if (!formData.email) errors.email = 'Email is required';
    if (!formData.password) errors.password = 'Password is required';
    
    setAuthErrors(errors);
    
    if (Object.keys(errors).length === 0) {
      try {
        const data = await authAPI.login(formData);
        setUser(data.user);
        
        if (data.user.role === 'admin') {
          setCurrentPage('admin-dashboard');
        } else {
          setCurrentPage('home');
        }
        
        showNotification(`Welcome back, ${data.user.name}!`);
        setAuthErrors({});
      } catch (error) {
        setAuthErrors({ general: error.message });
      }
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const formData = {
      name: e.target.name.value,
      email: e.target.email.value,
      password: e.target.password.value,
      confirmPassword: e.target.confirmPassword.value
    };
    
    const errors = {};
    if (!formData.name) errors.name = 'Name is required';
    if (!formData.email) errors.email = 'Email is required';
    if (!formData.password) errors.password = 'Password is required';
    if (formData.password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) errors.confirmPassword = 'Passwords do not match';
    
    setAuthErrors(errors);
    
    if (Object.keys(errors).length === 0) {
      try {
        await authAPI.signup({
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        showNotification('Account created successfully! Please login.');
        setCurrentPage('login');
        setAuthErrors({});
      } catch (error) {
        setAuthErrors({ email: error.message });
      }
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    setUser(null);
    setCurrentPage('home');
    showNotification('Logged out successfully!');
  };

  const handleForgotPasswordStep1 = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    
    if (!email) {
      setForgotPasswordErrors({ email: 'Email is required' });
      return;
    }
    
    try {
      await authAPI.forgotPassword(email);
      setForgotPasswordEmail(email);
      setForgotPasswordStep(2);
      showNotification('OTP sent to your email!');
      setForgotPasswordErrors({});
    } catch (error) {
      setForgotPasswordErrors({ email: error.message });
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length <= 1) {
      const newOtpValues = [...otpValues];
      newOtpValues[index] = value;
      setOtpValues(newOtpValues);
      
      // Auto focus next input
      if (value && index < 5) {
        const nextInput = document.querySelector(`input[name="otp-${index + 1}"]`);
        if (nextInput) nextInput.focus();
      }
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otp = otpValues.join('');
    
    if (otp.length !== 6) {
      setForgotPasswordErrors({ otp: 'Please enter complete OTP' });
      return;
    }
    
    try {
      await authAPI.verifyOtp(forgotPasswordEmail, otp);
      setForgotPasswordStep(3);
      showNotification('OTP verified successfully!');
      setForgotPasswordErrors({});
    } catch (error) {
      setForgotPasswordErrors({ otp: error.message });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;
    
    const errors = {};
    if (!password) errors.password = 'Password is required';
    if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    
    setForgotPasswordErrors(errors);
    
    if (Object.keys(errors).length === 0) {
      try {
        await authAPI.resetPassword(forgotPasswordEmail, password);
        showNotification('Password reset successfully!');
        setCurrentPage('login');
        setForgotPasswordStep(1);
        setForgotPasswordEmail('');
        setOtpValues(['', '', '', '', '', '']);
        setForgotPasswordErrors({});
      } catch (error) {
        setForgotPasswordErrors({ password: error.message });
      }
    }
  };

  const handleResendOtp = async () => {
    try {
      await authAPI.forgotPassword(forgotPasswordEmail);
      showNotification('OTP resent successfully!');
      setOtpValues(['', '', '', '', '', '']);
    } catch (error) {
      showNotification('Failed to resend OTP');
    }
  };





  const HomePage = () => (
    <div className="page-content">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Fresh Groceries in 10 Minutes</h1>
              <p>Get your daily essentials delivered super fast to your doorstep</p>
              <div className="hero-buttons">
                <button className="btn btn-primary" onClick={() => setCurrentPage('products')}>
                  <i className="fas fa-shopping-bag"></i> Shop Now
                </button>
                <button className="btn btn-secondary" onClick={() => setCurrentPage('about')}>
                  <i className="fas fa-info-circle"></i> Learn More
                </button>
              </div>
            </div>
            <div className="hero-image">
              <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop" alt="Fresh Groceries" />
            </div>
          </div>
        </div>
      </section>

      {/* Banner Slider */}
      <BannerSlider setCurrentPage={setCurrentPage} />

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2><i className="fas fa-fire"></i> Today's Special Offers</h2>
            <p>Limited time deals on your favorite products</p>

          </div>
          <div className="special-offers-grid">
          {products.slice(0, 4).map(product => (
            <div key={product.id} className="product-card">
              <div className="product-badge">{product.discount}</div>
              <div className="product-image">
                <img src={product.image} alt={product.name} />
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <div className="product-rating">
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <i key={i} className={`fas fa-star ${i < Math.floor(product.rating) ? 'active' : ''}`}></i>
                    ))}
                  </div>
                  <span>({product.rating})</span>
                </div>
                <div className="product-price">
                  <span className="old-price">₹{product.oldPrice}</span>
                  <span className="new-price">₹{product.price}</span>
                </div>
              </div>
              <div className="product-actions">
                {cartItems.find(item => item.id === product.id) ? (
                  <div className="quantity-controls">
                    <button className="qty-btn" onClick={() => removeFromCart(product.id)}>
                      <i className="fas fa-minus"></i>
                    </button>
                    <span className="quantity">{cartItems.find(item => item.id === product.id)?.quantity || 0}</span>
                    <button className="qty-btn" onClick={() => addToCart(product)}>
                      <i className="fas fa-plus"></i>
                    </button>
                  </div>
                ) : (
                  <button className="add-to-cart-btn" onClick={() => addToCart(product)}>
                    <i className="fas fa-plus"></i> Add to Cart
                  </button>
                )}
              </div>
            </div>
          ))}
          </div>
        </div>
      </section>

      <section className="section top-categories-section">
        <div className="container">
          <div className="section-header">
            <h2><i className="fas fa-fire"></i> Top Categories</h2>
            <p>Most popular categories this week</p>
          </div>
          <div className="top-categories-grid">
          {topCategories.map(category => (
            <div key={category.id} className="top-category-card">
              <div className="category-bg" style={{backgroundImage: `url(${category.bgImage})`}}></div>
              <div className="category-overlay"></div>
              <div className="category-content">
                <div className="category-icon-large">{category.icon}</div>
                <h3>{category.name}</h3>
                <p>{category.subtitle}</p>
                <div className="category-cta" onClick={() => {
                  setSelectedCategory('all');
                  setCurrentPage('products');
                }}>
                  <span>Shop Now</span>
                  <i className="fas fa-arrow-right"></i>
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>
      </section>

      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <h2><i className="fas fa-th-large"></i> Shop by Categories</h2>
            <p>Browse through our wide range of product categories</p>
          </div>
          <div className="categories-grid">
          {categories.slice(1).map(category => (
            <div key={category.id} className="category-card modern" onClick={() => {
              setSelectedCategory(category.id);
              setCurrentPage('products');
            }}>
              <div className="category-image">
                <img src={category.bgImage} alt={category.name} />
                <div className="category-overlay-small"></div>
              </div>
              <div className="category-info">
                <div className="category-icon-small">{category.icon}</div>
                <h3>{category.name}</h3>
                <p>{category.count} items</p>
                <div className="category-arrow">
                  <i className="fas fa-chevron-right"></i>
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>
      </section>

      <section className="section features-section">
        <div className="container">
          <div className="section-header">
            <h2><i className="fas fa-star"></i> Why Choose FreshMart?</h2>
            <p>We're committed to providing the best grocery shopping experience</p>
          </div>
          <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-shipping-fast"></i>
            </div>
            <h3>10-Minute Delivery</h3>
            <p>Lightning fast delivery to your doorstep in just 10 minutes</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-leaf"></i>
            </div>
            <h3>Farm Fresh Quality</h3>
            <p>Directly sourced from trusted farmers and suppliers</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-tags"></i>
            </div>
            <h3>Best Prices</h3>
            <p>Guaranteed lowest prices with amazing daily deals</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <h3>Quality Assured</h3>
            <p>100% quality guarantee with easy returns</p>
          </div>
          </div>
        </div>
      </section>
    </div>
  );

  const ProductsPage = () => {
    if (loading) {
      return (
        <div className="page-content">
          <div className="page-header">
            <h1><i className="fas fa-shopping-bag"></i> All Products</h1>
            <p>Loading products...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="page-content">
        <div className="page-header">
          <h1><i className="fas fa-shopping-bag"></i> All Products</h1>
          <p>Discover our wide range of fresh groceries and daily essentials</p>
        </div>

        <div className="container">
          <div className="filters-section">
            <div className="category-filters">
            {categories.map(category => (
              <button 
                key={category.id}
                className={`filter-btn ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span className="filter-icon">{category.icon}</span>
                <span className="filter-text">{category.name}</span>
                <span className="filter-count">({category.count})</span>
              </button>
            ))}
          </div>
        </div>

          <div className="products-container">
            <div className="products-grid">
              {filteredProducts.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-badge">{product.discount}</div>
                  {!product.inStock && <div className="out-of-stock-badge">Out of Stock</div>}
                  <div className="product-image">
                    <img src={product.image} alt={product.name} />
                  </div>
                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <div className="product-rating">
                      <div className="stars">
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className={`fas fa-star ${i < Math.floor(product.rating) ? 'active' : ''}`}></i>
                        ))}
                      </div>
                      <span>({product.rating})</span>
                    </div>
                    <div className="product-price">
                      <span className="old-price">₹{product.oldPrice}</span>
                      <span className="new-price">₹{product.price}</span>
                    </div>
                  </div>
                  <div className="product-actions">
                    {cartItems.find(item => item.id === product.id) ? (
                      <div className="quantity-controls">
                        <button className="qty-btn" onClick={() => removeFromCart(product.id)}>
                          <i className="fas fa-minus"></i>
                        </button>
                        <span className="quantity">{cartItems.find(item => item.id === product.id)?.quantity || 0}</span>
                        <button className="qty-btn" onClick={() => addToCart(product)}>
                          <i className="fas fa-plus"></i>
                        </button>
                      </div>
                    ) : (
                      <button 
                        className="add-to-cart-btn" 
                        onClick={() => addToCart(product)}
                        disabled={!product.inStock}
                      >
                        <i className="fas fa-plus"></i> {product.inStock ? 'Add to Cart' : 'Unavailable'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const CartPage = () => (
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fas fa-shopping-cart"></i> Your Cart ({getTotalItems()} items)</h1>
        <p>Review your items and proceed to checkout</p>
      </div>

      <div className="container">
        {cartItems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="fas fa-shopping-cart"></i>
          </div>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started</p>
          <button className="btn btn-primary" onClick={() => setCurrentPage('products')}>
            <i className="fas fa-shopping-bag"></i> Start Shopping
          </button>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                <div className="item-image">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="item-details">
                  <h3>{item.name}</h3>
                  <p>₹{item.price} per unit</p>
                  <div className="item-rating">
                    <div className="stars">
                      {[...Array(5)].map((_, i) => (
                        <i key={i} className={`fas fa-star ${i < Math.floor(item.rating) ? 'active' : ''}`}></i>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="quantity-controls">
                  <button className="qty-btn" onClick={() => removeFromCart(item.id)}>
                    <i className="fas fa-minus"></i>
                  </button>
                  <span className="quantity">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => addToCart(item)}>
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
                <div className="item-total">₹{item.price * item.quantity}</div>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <div className="summary-card">
              <h3><i className="fas fa-receipt"></i> Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal ({getTotalItems()} items)</span>
                <span>₹{getTotalPrice()}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee</span>
                <span className="free">FREE</span>
              </div>
              <div className="summary-row">
                <span>Discount</span>
                <span className="discount">-₹{Math.floor(getTotalPrice() * 0.1)}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row total">
                <span>Total Amount</span>
                <span>₹{getTotalPrice() - Math.floor(getTotalPrice() * 0.1)}</span>
              </div>
              <button className="btn btn-primary btn-block" onClick={() => setShowBill(true)}>
                <i className="fas fa-credit-card"></i> Proceed to Checkout
              </button>
              <div className="delivery-info">
                <i className="fas fa-truck"></i>
                <span>Delivery in 10 minutes</span>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );

  const AboutPage = () => (
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fas fa-info-circle"></i> About FreshMart</h1>
        <p>Your trusted partner for fresh groceries and daily essentials</p>
      </div>

      <div className="about-container">
        <div className="about-hero">
          <div className="about-text">
            <h2>Revolutionizing Grocery Shopping</h2>
            <p>FreshMart is India's leading instant grocery delivery service, committed to delivering fresh groceries and daily essentials to your doorstep in just 10 minutes. We partner with local stores and farmers to ensure you get the freshest products at the best prices.</p>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-number">10M+</div>
                <div className="stat-label">Happy Customers</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">500+</div>
                <div className="stat-label">Cities Served</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">10</div>
                <div className="stat-label">Minutes Delivery</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">24/7</div>
                <div className="stat-label">Service Available</div>
              </div>
            </div>
          </div>
          <div className="about-image">
            <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop" alt="About Us" />
          </div>
        </div>

        <div className="values-section">
          <h2><i className="fas fa-heart"></i> Our Values</h2>
          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon">
                <i className="fas fa-clock"></i>
              </div>
              <h3>Speed & Efficiency</h3>
              <p>We believe your time is precious. That's why we deliver in just 10 minutes.</p>
            </div>
            <div className="value-card">
              <div className="value-icon">
                <i className="fas fa-seedling"></i>
              </div>
              <h3>Quality & Freshness</h3>
              <p>Every product is carefully selected to ensure maximum freshness and quality.</p>
            </div>
            <div className="value-card">
              <div className="value-icon">
                <i className="fas fa-handshake"></i>
              </div>
              <h3>Trust & Reliability</h3>
              <p>Building lasting relationships with our customers through consistent service.</p>
            </div>
            <div className="value-card">
              <div className="value-icon">
                <i className="fas fa-globe"></i>
              </div>
              <h3>Sustainability</h3>
              <p>Committed to eco-friendly practices and supporting local communities.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const ContactPage = () => (
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fas fa-phone"></i> Contact Us</h1>
        <p>Get in touch with us for any queries or support</p>
      </div>
      
      <div className="contact-container">
        <div className="contact-info">
          <div className="contact-card">
            <div className="contact-icon"><i className="fas fa-phone-alt"></i></div>
            <h3>Phone Support</h3>
            <p>+91 1800-123-4567</p>
            <span>Available 24/7</span>
          </div>
          <div className="contact-card">
            <div className="contact-icon"><i className="fas fa-envelope"></i></div>
            <h3>Email Support</h3>
            <p>support@freshmart.com</p>
            <span>Response within 2 hours</span>
          </div>
          <div className="contact-card">
            <div className="contact-icon"><i className="fas fa-map-marker-alt"></i></div>
            <h3>Head Office</h3>
            <p>123 Fresh Street, Mumbai, India</p>
            <span>Mon-Fri 9AM-6PM</span>
          </div>
          <div className="contact-card">
            <div className="contact-icon"><i className="fas fa-comments"></i></div>
            <h3>Live Chat</h3>
            <p>Chat with our support team</p>
            <span>Available 24/7</span>
          </div>
        </div>

        <div className="contact-form-container">
          <div className="contact-form">
            <h3><i className="fas fa-paper-plane"></i> Send us a Message</h3>
            <form onSubmit={handleFormSubmit}>
              <div className={`form-group ${formErrors.name ? 'error' : ''}`}>
                <label><i className="fas fa-user"></i> Full Name</label>
                <input type="text" name="name" placeholder="Enter your full name" />
                {formErrors.name && <span className="error-message">{formErrors.name}</span>}
              </div>
              <div className={`form-group ${formErrors.email ? 'error' : ''}`}>
                <label><i className="fas fa-envelope"></i> Email Address</label>
                <input type="email" name="email" placeholder="Enter your email" />
                {formErrors.email && <span className="error-message">{formErrors.email}</span>}
              </div>
              <div className={`form-group ${formErrors.phone ? 'error' : ''}`}>
                <label><i className="fas fa-phone"></i> Phone Number</label>
                <input type="tel" name="phone" placeholder="Enter your phone number" />
                {formErrors.phone && <span className="error-message">{formErrors.phone}</span>}
              </div>
              <div className={`form-group ${formErrors.subject ? 'error' : ''}`}>
                <label><i className="fas fa-tag"></i> Subject</label>
                <select name="subject">
                  <option value="">Select a subject</option>
                  <option value="order">Order Related</option>
                  <option value="delivery">Delivery Issue</option>
                  <option value="refund">Refund Request</option>
                  <option value="product">Product Quality</option>
                  <option value="technical">Technical Support</option>
                  <option value="other">Other</option>
                </select>
                {formErrors.subject && <span className="error-message">{formErrors.subject}</span>}
              </div>
              <div className={`form-group ${formErrors.message ? 'error' : ''}`}>
                <label><i className="fas fa-comment"></i> Message</label>
                <textarea name="message" rows="5" placeholder="Tell us how we can help you..."></textarea>
                {formErrors.message && <span className="error-message">{formErrors.message}</span>}
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                <i className="fas fa-paper-plane"></i> Send Message
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="locations-section">
        <h2><i className="fas fa-map-marked-alt"></i> Our Locations</h2>
        <div className="locations-grid">
          <div className="location-card">
            <h4>Mumbai Head Office</h4>
            <p><i className="fas fa-map-marker-alt"></i> 123 Fresh Street, Andheri West, Mumbai - 400058</p>
            <p><i className="fas fa-phone"></i> +91 1800-123-4567</p>
            <p><i className="fas fa-clock"></i> Mon-Fri: 9AM-6PM</p>
          </div>
          <div className="location-card">
            <h4>Delhi Branch</h4>
            <p><i className="fas fa-map-marker-alt"></i> 456 Market Plaza, Connaught Place, Delhi - 110001</p>
            <p><i className="fas fa-phone"></i> +91 1800-123-4568</p>
            <p><i className="fas fa-clock"></i> Mon-Fri: 9AM-6PM</p>
          </div>
          <div className="location-card">
            <h4>Bangalore Office</h4>
            <p><i className="fas fa-map-marker-alt"></i> 789 Tech Park, Whitefield, Bangalore - 560066</p>
            <p><i className="fas fa-phone"></i> +91 1800-123-4569</p>
            <p><i className="fas fa-clock"></i> Mon-Fri: 9AM-6PM</p>
          </div>
        </div>
      </div>
    </div>
  );

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [profileTab, setProfileTab] = useState('profile');

  const ProfilePage = () => (
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fas fa-user-circle"></i> My Account</h1>
        <p>Manage your profile and view your orders</p>
      </div>
      
      <div className="profile-tabs">
        <button 
          className={`profile-tab ${profileTab === 'profile' ? 'active' : ''}`}
          onClick={() => setProfileTab('profile')}
        >
          <i className="fas fa-user"></i> My Profile
        </button>
        <button 
          className={`profile-tab ${profileTab === 'orders' ? 'active' : ''}`}
          onClick={() => setProfileTab('orders')}
        >
          <i className="fas fa-shopping-bag"></i> My Orders
        </button>
      </div>

      {profileTab === 'profile' ? (
        <div className="profile-container">
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                <i className="fas fa-user-circle"></i>
              </div>
              <div className="profile-info">
                <h2>{user?.name || 'Guest User'}</h2>
                <p className="profile-email">{user?.email || 'No email provided'}</p>
                <span className="profile-role">{user?.role === 'admin' ? 'Administrator' : 'Customer'}</span>
              </div>
            </div>
            
            <div className="profile-details">
              <div className="detail-row">
                <div className="detail-label">
                  <i className="fas fa-user"></i> Full Name
                </div>
                <div className="detail-value">{user?.name || 'Not provided'}</div>
              </div>
              <div className="detail-row">
                <div className="detail-label">
                  <i className="fas fa-envelope"></i> Email Address
                </div>
                <div className="detail-value">{user?.email || 'Not provided'}</div>
              </div>
              <div className="detail-row">
                <div className="detail-label">
                  <i className="fas fa-shield-alt"></i> Account Type
                </div>
                <div className="detail-value">{user?.role === 'admin' ? 'Administrator' : 'Customer'}</div>
              </div>
              <div className="detail-row">
                <div className="detail-label">
                  <i className="fas fa-calendar"></i> Member Since
                </div>
                <div className="detail-value">January 2024</div>
              </div>
            </div>
            
            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-number">{orders.length}</div>
                <div className="stat-label">Total Orders</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">₹{orders.reduce((total, order) => total + (order.totalAmount || 0), 0)}</div>
                <div className="stat-label">Total Spent</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">{user?.role === 'admin' ? 'Admin' : 'Gold'}</div>
                <div className="stat-label">Status</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="orders-container">
          {orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="fas fa-shopping-bag"></i>
              </div>
              <h3>No orders yet</h3>
              <p>Start shopping to see your orders here</p>
              <button className="btn btn-primary" onClick={() => setCurrentPage('products')}>
                <i className="fas fa-shopping-bag"></i> Start Shopping
              </button>
            </div>
          ) : (
            <div className="orders-grid">
              {orders.map(order => (
                <div key={order._id || order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-id">
                      <i className="fas fa-receipt"></i>
                      <span>#{order.orderId}</span>
                    </div>
                    <div className="order-status">
                      <span className={`status-badge ${order.status}`}>{order.status}</span>
                    </div>
                  </div>
                  
                  <div className="order-details">
                    <div className="order-date">
                      <i className="fas fa-calendar"></i>
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="order-items">
                      <i className="fas fa-box"></i>
                      <span>{order.items?.length || 0} items</span>
                    </div>
                  </div>
                  
                  <div className="order-total">
                    <span className="total-label">Total Amount</span>
                    <span className="total-amount">₹{order.totalAmount}</span>
                  </div>
                  
                  <div className="order-actions">
                    <button 
                      className="btn btn-sm btn-secondary"
                      onClick={() => {
                        setSelectedOrder(order);
                        setShowOrderDetails(true);
                      }}
                    >
                      <i className="fas fa-eye"></i> View Details
                    </button>
                    {order.status === 'confirmed' && (
                      <button className="btn btn-sm btn-primary">
                        <i className="fas fa-truck"></i> Track Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const OrdersPage = () => (
    <div className="page-content">
      <div className="page-header">
        <h1><i className="fas fa-shopping-bag"></i> My Orders</h1>
        <p>Track your order history</p>
      </div>
      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No orders yet</h3>
          <p>Start shopping to see your orders here</p>
          <button className="btn btn-primary" onClick={() => setCurrentPage('products')}>Start Shopping</button>
        </div>
      ) : (
        <div className="orders-container">
          {orders.map(order => (
            <div key={order._id || order.id} className="order-card">
              <div className="order-header">
                <h3>Order #{order.orderId}</h3>
                <span className="status-badge">{order.status}</span>
              </div>
              <div className="order-total">Total: ₹{order.totalAmount}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const TermsPage = () => (
    <div className="page-content legal-page">
      <div className="legal-hero">
        <div className="legal-hero-bg"></div>
        <div className="container">
          <div className="legal-hero-content">
            <div className="legal-icon-wrapper">
              <i className="fas fa-file-contract"></i>
            </div>
            <h1>Terms & Conditions</h1>
            <p>Please read these terms carefully before using our services</p>
            <div className="legal-breadcrumb">
              <span onClick={() => setCurrentPage('home')}>Home</span>
              <i className="fas fa-chevron-right"></i>
              <span>Terms & Conditions</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container">
        <div className="legal-content-wrapper">
          <div className="legal-sidebar">
            <div className="legal-nav">
              <h3><i className="fas fa-list"></i> Quick Navigation</h3>
              <ul>
                <li><a href="#acceptance">Acceptance of Terms</a></li>
                <li><a href="#service">Service Description</a></li>
                <li><a href="#responsibilities">User Responsibilities</a></li>
                <li><a href="#payment">Payment Terms</a></li>
                <li><a href="#cancellation">Cancellation Policy</a></li>
                <li><a href="#liability">Liability</a></li>
                <li><a href="#privacy">Privacy</a></li>
                <li><a href="#modifications">Modifications</a></li>
              </ul>
            </div>
            <div className="legal-contact-card">
              <h4><i className="fas fa-question-circle"></i> Need Help?</h4>
              <p>Have questions about our terms?</p>
              <button className="btn btn-primary btn-sm" onClick={() => setCurrentPage('contact')}>
                <i className="fas fa-phone"></i> Contact Us
              </button>
            </div>
          </div>
          
          <div className="legal-main-content">
            <div className="legal-last-updated">
              <i className="fas fa-calendar-alt"></i>
              <span>Last updated: January 15, 2024</span>
            </div>
            
            <section id="acceptance" className="legal-section">
              <div className="section-header">
                <div className="section-number">01</div>
                <h2>Acceptance of Terms</h2>
              </div>
              <div className="section-content">
                <p>By accessing and using FreshMart's services, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our services.</p>
                <div className="highlight-box">
                  <i className="fas fa-info-circle"></i>
                  <p>These terms constitute a legally binding agreement between you and FreshMart.</p>
                </div>
              </div>
            </section>
            
            <section id="service" className="legal-section">
              <div className="section-header">
                <div className="section-number">02</div>
                <h2>Service Description</h2>
              </div>
              <div className="section-content">
                <p>FreshMart provides online grocery ordering and delivery services through our platform. We strive to deliver fresh groceries within 10 minutes, though delivery times may vary based on:</p>
                <ul className="feature-list">
                  <li><i className="fas fa-map-marker-alt"></i> Your location and distance from our stores</li>
                  <li><i className="fas fa-box"></i> Product availability and stock levels</li>
                  <li><i className="fas fa-cloud-rain"></i> Weather conditions and traffic</li>
                  <li><i className="fas fa-clock"></i> Peak hours and demand</li>
                </ul>
              </div>
            </section>
            
            <section id="responsibilities" className="legal-section">
              <div className="section-header">
                <div className="section-number">03</div>
                <h2>User Responsibilities</h2>
              </div>
              <div className="section-content">
                <p>As a user of our services, you agree to:</p>
                <div className="responsibility-grid">
                  <div className="responsibility-card">
                    <i className="fas fa-user-check"></i>
                    <h4>Accurate Information</h4>
                    <p>Provide truthful and accurate personal and delivery information</p>
                  </div>
                  <div className="responsibility-card">
                    <i className="fas fa-shield-alt"></i>
                    <h4>Account Security</h4>
                    <p>Maintain the confidentiality of your account credentials</p>
                  </div>
                  <div className="responsibility-card">
                    <i className="fas fa-gavel"></i>
                    <h4>Lawful Use</h4>
                    <p>Use our services in compliance with applicable laws</p>
                  </div>
                  <div className="responsibility-card">
                    <i className="fas fa-handshake"></i>
                    <h4>Respectful Conduct</h4>
                    <p>Treat our delivery personnel and support staff with respect</p>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="payment" className="legal-section">
              <div className="section-header">
                <div className="section-number">04</div>
                <h2>Payment Terms</h2>
              </div>
              <div className="section-content">
                <p>All payments must be completed at the time of order placement. We accept the following payment methods:</p>
                <div className="payment-methods">
                  <div className="payment-method">
                    <i className="fas fa-credit-card"></i>
                    <span>Credit/Debit Cards</span>
                  </div>
                  <div className="payment-method">
                    <i className="fas fa-mobile-alt"></i>
                    <span>UPI Payments</span>
                  </div>
                  <div className="payment-method">
                    <i className="fas fa-wallet"></i>
                    <span>Digital Wallets</span>
                  </div>
                  <div className="payment-method">
                    <i className="fas fa-money-bill-wave"></i>
                    <span>Cash on Delivery</span>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="cancellation" className="legal-section">
              <div className="section-header">
                <div className="section-number">05</div>
                <h2>Cancellation Policy</h2>
              </div>
              <div className="section-content">
                <div className="cancellation-timeline">
                  <div className="timeline-item">
                    <div className="timeline-icon success">
                      <i className="fas fa-check"></i>
                    </div>
                    <div className="timeline-content">
                      <h4>Within 2 Minutes</h4>
                      <p>Full cancellation allowed with immediate refund</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-icon warning">
                      <i className="fas fa-exclamation"></i>
                    </div>
                    <div className="timeline-content">
                      <h4>After 2 Minutes</h4>
                      <p>Cancellation subject to preparation status</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-icon danger">
                      <i className="fas fa-times"></i>
                    </div>
                    <div className="timeline-content">
                      <h4>Out for Delivery</h4>
                      <p>Cancellation not possible once dispatched</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="liability" className="legal-section">
              <div className="section-header">
                <div className="section-number">06</div>
                <h2>Limitation of Liability</h2>
              </div>
              <div className="section-content">
                <p>FreshMart's liability is limited to the value of your order. We are not responsible for indirect, incidental, or consequential damages.</p>
              </div>
            </section>
            
            <section id="privacy" className="legal-section">
              <div className="section-header">
                <div className="section-number">07</div>
                <h2>Privacy and Data Protection</h2>
              </div>
              <div className="section-content">
                <p>Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your information.</p>
                <button className="btn btn-outline" onClick={() => setCurrentPage('privacy')}>
                  <i className="fas fa-shield-alt"></i> View Privacy Policy
                </button>
              </div>
            </section>
            
            <section id="modifications" className="legal-section">
              <div className="section-header">
                <div className="section-number">08</div>
                <h2>Modifications to Terms</h2>
              </div>
              <div className="section-content">
                <p>We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting. Continued use of our services constitutes acceptance of modified terms.</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );

  const PrivacyPage = () => (
    <div className="page-content legal-page">
      <div className="legal-hero privacy-hero">
        <div className="legal-hero-bg"></div>
        <div className="container">
          <div className="legal-hero-content">
            <div className="legal-icon-wrapper">
              <i className="fas fa-shield-alt"></i>
            </div>
            <h1>Privacy Policy</h1>
            <p>Your privacy is our priority. Learn how we protect your data.</p>
            <div className="legal-breadcrumb">
              <span onClick={() => setCurrentPage('home')}>Home</span>
              <i className="fas fa-chevron-right"></i>
              <span>Privacy Policy</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container">
        <div className="privacy-stats">
          <div className="privacy-stat">
            <div className="stat-icon">
              <i className="fas fa-lock"></i>
            </div>
            <div className="stat-info">
              <h3>256-bit</h3>
              <p>SSL Encryption</p>
            </div>
          </div>
          <div className="privacy-stat">
            <div className="stat-icon">
              <i className="fas fa-user-shield"></i>
            </div>
            <div className="stat-info">
              <h3>GDPR</h3>
              <p>Compliant</p>
            </div>
          </div>
          <div className="privacy-stat">
            <div className="stat-icon">
              <i className="fas fa-database"></i>
            </div>
            <div className="stat-info">
              <h3>Secure</h3>
              <p>Data Storage</p>
            </div>
          </div>
          <div className="privacy-stat">
            <div className="stat-icon">
              <i className="fas fa-eye-slash"></i>
            </div>
            <div className="stat-info">
              <h3>No</h3>
              <p>Data Selling</p>
            </div>
          </div>
        </div>
        
        <div className="legal-content-wrapper">
          <div className="legal-sidebar">
            <div className="legal-nav">
              <h3><i className="fas fa-list"></i> Privacy Topics</h3>
              <ul>
                <li><a href="#collection">Information Collection</a></li>
                <li><a href="#usage">How We Use Data</a></li>
                <li><a href="#security">Data Security</a></li>
                <li><a href="#sharing">Information Sharing</a></li>
                <li><a href="#rights">Your Rights</a></li>
                <li><a href="#cookies">Cookies Policy</a></li>
                <li><a href="#contact">Contact Us</a></li>
              </ul>
            </div>
            <div className="privacy-promise">
              <i className="fas fa-heart"></i>
              <h4>Our Promise</h4>
              <p>We never sell your personal data to third parties.</p>
            </div>
          </div>
          
          <div className="legal-main-content">
            <div className="legal-last-updated">
              <i className="fas fa-calendar-alt"></i>
              <span>Last updated: January 15, 2024</span>
            </div>
            
            <section id="collection" className="legal-section">
              <div className="section-header">
                <div className="section-number">01</div>
                <h2>Information We Collect</h2>
              </div>
              <div className="section-content">
                <p>We collect information to provide better services to our users. Here's what we collect:</p>
                <div className="data-types">
                  <div className="data-type-card">
                    <i className="fas fa-user"></i>
                    <h4>Personal Information</h4>
                    <ul>
                      <li>Name and contact details</li>
                      <li>Email address</li>
                      <li>Phone number</li>
                      <li>Delivery address</li>
                    </ul>
                  </div>
                  <div className="data-type-card">
                    <i className="fas fa-shopping-cart"></i>
                    <h4>Order Information</h4>
                    <ul>
                      <li>Purchase history</li>
                      <li>Product preferences</li>
                      <li>Payment information</li>
                      <li>Delivery preferences</li>
                    </ul>
                  </div>
                  <div className="data-type-card">
                    <i className="fas fa-chart-line"></i>
                    <h4>Usage Data</h4>
                    <ul>
                      <li>App usage patterns</li>
                      <li>Device information</li>
                      <li>Location data</li>
                      <li>Performance metrics</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="usage" className="legal-section">
              <div className="section-header">
                <div className="section-number">02</div>
                <h2>How We Use Your Information</h2>
              </div>
              <div className="section-content">
                <div className="usage-purposes">
                  <div className="purpose-item">
                    <div className="purpose-icon">
                      <i className="fas fa-truck"></i>
                    </div>
                    <div className="purpose-content">
                      <h4>Order Processing & Delivery</h4>
                      <p>To process your orders and ensure timely delivery to your location</p>
                    </div>
                  </div>
                  <div className="purpose-item">
                    <div className="purpose-icon">
                      <i className="fas fa-bell"></i>
                    </div>
                    <div className="purpose-content">
                      <h4>Communication</h4>
                      <p>To send order updates, promotional offers, and important notifications</p>
                    </div>
                  </div>
                  <div className="purpose-item">
                    <div className="purpose-icon">
                      <i className="fas fa-cogs"></i>
                    </div>
                    <div className="purpose-content">
                      <h4>Service Improvement</h4>
                      <p>To analyze usage patterns and improve our platform and services</p>
                    </div>
                  </div>
                  <div className="purpose-item">
                    <div className="purpose-icon">
                      <i className="fas fa-shield-alt"></i>
                    </div>
                    <div className="purpose-content">
                      <h4>Security & Fraud Prevention</h4>
                      <p>To protect against fraudulent activities and ensure platform security</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="security" className="legal-section">
              <div className="section-header">
                <div className="section-number">03</div>
                <h2>Data Security</h2>
              </div>
              <div className="section-content">
                <p>We implement comprehensive security measures to protect your personal information:</p>
                <div className="security-measures">
                  <div className="security-measure">
                    <i className="fas fa-lock"></i>
                    <h4>Encryption</h4>
                    <p>All data is encrypted using industry-standard 256-bit SSL encryption</p>
                  </div>
                  <div className="security-measure">
                    <i className="fas fa-server"></i>
                    <h4>Secure Servers</h4>
                    <p>Data stored on secure servers with restricted access and monitoring</p>
                  </div>
                  <div className="security-measure">
                    <i className="fas fa-user-check"></i>
                    <h4>Access Control</h4>
                    <p>Strict access controls and authentication for all personnel</p>
                  </div>
                  <div className="security-measure">
                    <i className="fas fa-sync-alt"></i>
                    <h4>Regular Updates</h4>
                    <p>Continuous security updates and vulnerability assessments</p>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="sharing" className="legal-section">
              <div className="section-header">
                <div className="section-number">04</div>
                <h2>Information Sharing</h2>
              </div>
              <div className="section-content">
                <div className="sharing-policy">
                  <div className="policy-item no-share">
                    <i className="fas fa-times-circle"></i>
                    <h4>We Never Share</h4>
                    <ul>
                      <li>Personal data with advertisers</li>
                      <li>Contact information for marketing</li>
                      <li>Purchase history with third parties</li>
                      <li>Location data unnecessarily</li>
                    </ul>
                  </div>
                  <div className="policy-item limited-share">
                    <i className="fas fa-check-circle"></i>
                    <h4>Limited Sharing Only For</h4>
                    <ul>
                      <li>Order fulfillment and delivery</li>
                      <li>Payment processing</li>
                      <li>Legal compliance requirements</li>
                      <li>Service providers under strict agreements</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="rights" className="legal-section">
              <div className="section-header">
                <div className="section-number">05</div>
                <h2>Your Privacy Rights</h2>
              </div>
              <div className="section-content">
                <div className="rights-grid">
                  <div className="right-card">
                    <i className="fas fa-eye"></i>
                    <h4>Access</h4>
                    <p>View all personal data we have about you</p>
                    <button className="btn btn-sm btn-outline">Request Access</button>
                  </div>
                  <div className="right-card">
                    <i className="fas fa-edit"></i>
                    <h4>Correction</h4>
                    <p>Update or correct your personal information</p>
                    <button className="btn btn-sm btn-outline">Update Info</button>
                  </div>
                  <div className="right-card">
                    <i className="fas fa-trash"></i>
                    <h4>Deletion</h4>
                    <p>Request deletion of your personal data</p>
                    <button className="btn btn-sm btn-outline">Delete Data</button>
                  </div>
                  <div className="right-card">
                    <i className="fas fa-download"></i>
                    <h4>Portability</h4>
                    <p>Download your data in a portable format</p>
                    <button className="btn btn-sm btn-outline">Export Data</button>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="cookies" className="legal-section">
              <div className="section-header">
                <div className="section-number">06</div>
                <h2>Cookies Policy</h2>
              </div>
              <div className="section-content">
                <p>We use cookies to enhance your experience. You can control cookie preferences in your browser settings.</p>
                <div className="cookie-types">
                  <div className="cookie-type">
                    <i className="fas fa-cog"></i>
                    <span>Essential Cookies</span>
                    <small>Required for basic functionality</small>
                  </div>
                  <div className="cookie-type">
                    <i className="fas fa-chart-bar"></i>
                    <span>Analytics Cookies</span>
                    <small>Help us improve our services</small>
                  </div>
                  <div className="cookie-type">
                    <i className="fas fa-bullseye"></i>
                    <span>Marketing Cookies</span>
                    <small>Personalize your experience</small>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="contact" className="legal-section">
              <div className="section-header">
                <div className="section-number">07</div>
                <h2>Contact Our Privacy Team</h2>
              </div>
              <div className="section-content">
                <div className="privacy-contact">
                  <div className="contact-method">
                    <i className="fas fa-envelope"></i>
                    <div>
                      <h4>Email</h4>
                      <p>privacy@freshmart.com</p>
                    </div>
                  </div>
                  <div className="contact-method">
                    <i className="fas fa-phone"></i>
                    <div>
                      <h4>Phone</h4>
                      <p>+91 1800-123-PRIVACY</p>
                    </div>
                  </div>
                  <div className="contact-method">
                    <i className="fas fa-map-marker-alt"></i>
                    <div>
                      <h4>Address</h4>
                      <p>Privacy Officer, FreshMart<br/>123 Fresh Street, Mumbai</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );

  const HelpCenterPage = () => {
    const [helpSearchQuery, setHelpSearchQuery] = useState('');
    const [selectedHelpCategory, setSelectedHelpCategory] = useState('all');
    const [expandedFAQ, setExpandedFAQ] = useState(null);
    
    const helpCategories = [
      { id: 'all', name: 'All Topics', icon: 'fas fa-th-large', count: 24 },
      { id: 'orders', name: 'Orders & Delivery', icon: 'fas fa-truck', count: 8 },
      { id: 'payments', name: 'Payments & Refunds', icon: 'fas fa-credit-card', count: 6 },
      { id: 'account', name: 'Account & Profile', icon: 'fas fa-user', count: 5 },
      { id: 'products', name: 'Products & Quality', icon: 'fas fa-box', count: 5 }
    ];
    
    const faqs = [
      {
        id: 1,
        category: 'orders',
        question: 'How fast is your delivery?',
        answer: 'We deliver fresh groceries in just 10 minutes! Our delivery time may vary based on your location, weather conditions, and order volume during peak hours.'
      },
      {
        id: 2,
        category: 'orders',
        question: 'What are your delivery hours?',
        answer: 'We deliver 24/7! Our service is available round the clock to ensure you get your groceries whenever you need them.'
      },
      {
        id: 3,
        category: 'orders',
        question: 'Can I track my order?',
        answer: 'Yes! You can track your order in real-time through our app. You\'ll receive notifications at each step: order confirmed, being prepared, out for delivery, and delivered.'
      },
      {
        id: 4,
        category: 'payments',
        question: 'What payment methods do you accept?',
        answer: 'We accept all major payment methods including Credit/Debit cards, UPI, Digital wallets (Paytm, PhonePe, Google Pay), and Cash on Delivery.'
      },
      {
        id: 5,
        category: 'payments',
        question: 'How do refunds work?',
        answer: 'Refunds are processed within 3-5 business days to your original payment method. For cash payments, refunds are credited to your FreshMart wallet instantly.'
      },
      {
        id: 6,
        category: 'account',
        question: 'How do I create an account?',
        answer: 'Click on the Login button, then select "Sign Up". Enter your name, email, and create a password. You\'ll receive a confirmation email to verify your account.'
      },
      {
        id: 7,
        category: 'products',
        question: 'How do you ensure product quality?',
        answer: 'We source directly from trusted farmers and suppliers. All products go through quality checks before delivery. We guarantee freshness and offer 100% refund for any quality issues.'
      },
      {
        id: 8,
        category: 'orders',
        question: 'Can I modify my order after placing it?',
        answer: 'You can modify your order within 2 minutes of placement. After that, our team starts preparing your order and modifications may not be possible.'
      }
    ];
    
    const filteredFAQs = faqs.filter(faq => {
      const matchesSearch = faq.question.toLowerCase().includes(helpSearchQuery.toLowerCase()) || 
                           faq.answer.toLowerCase().includes(helpSearchQuery.toLowerCase());
      const matchesCategory = selectedHelpCategory === 'all' || faq.category === selectedHelpCategory;
      return matchesSearch && matchesCategory;
    });
    
    return (
      <div className="page-content help-center-page">
        <div className="help-hero">
          <div className="help-hero-bg"></div>
          <div className="container">
            <div className="help-hero-content">
              <div className="help-icon-wrapper">
                <i className="fas fa-question-circle"></i>
              </div>
              <h1>Help Center</h1>
              <p>Find answers to your questions and get the help you need</p>
              
              <div className="help-search-bar">
                <div className="search-input-wrapper">
                  <i className="fas fa-search"></i>
                  <input 
                    type="text" 
                    placeholder="Search for help articles, FAQs, guides..."
                    value={helpSearchQuery}
                    onChange={(e) => setHelpSearchQuery(e.target.value)}
                  />
                  <button className="search-btn">
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
              
              <div className="help-quick-stats">
                <div className="help-stat">
                  <i className="fas fa-clock"></i>
                  <span>24/7 Support</span>
                </div>
                <div className="help-stat">
                  <i className="fas fa-comments"></i>
                  <span>Live Chat</span>
                </div>
                <div className="help-stat">
                  <i className="fas fa-phone"></i>
                  <span>Phone Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="container">
          <div className="help-categories-section">
            <h2><i className="fas fa-th-large"></i> Browse by Category</h2>
            <div className="help-categories-grid">
              {helpCategories.map(category => (
                <div 
                  key={category.id} 
                  className={`help-category-card ${selectedHelpCategory === category.id ? 'active' : ''}`}
                  onClick={() => setSelectedHelpCategory(category.id)}
                >
                  <div className="category-icon">
                    <i className={category.icon}></i>
                  </div>
                  <h3>{category.name}</h3>
                  <p>{category.count} articles</p>
                  <div className="category-arrow">
                    <i className="fas fa-arrow-right"></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="help-content-section">
            <div className="help-main-content">
              <div className="help-section-header">
                <h2><i className="fas fa-question-circle"></i> Frequently Asked Questions</h2>
                <p>Find quick answers to the most common questions</p>
              </div>
              
              <div className="faq-list">
                {filteredFAQs.map(faq => (
                  <div key={faq.id} className={`faq-item ${expandedFAQ === faq.id ? 'expanded' : ''}`}>
                    <div 
                      className="faq-question"
                      onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                    >
                      <h4>{faq.question}</h4>
                      <div className="faq-toggle">
                        <i className={`fas ${expandedFAQ === faq.id ? 'fa-minus' : 'fa-plus'}`}></i>
                      </div>
                    </div>
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              {filteredFAQs.length === 0 && (
                <div className="no-results">
                  <i className="fas fa-search"></i>
                  <h3>No results found</h3>
                  <p>Try adjusting your search terms or browse different categories</p>
                </div>
              )}
            </div>
            
            <div className="help-sidebar">
              <div className="help-contact-card">
                <h3><i className="fas fa-headset"></i> Still Need Help?</h3>
                <p>Can't find what you're looking for? Our support team is here to help!</p>
                
                <div className="contact-options">
                  <button className="contact-option" onClick={() => setCurrentPage('contact')}>
                    <i className="fas fa-comments"></i>
                    <div>
                      <h4>Live Chat</h4>
                      <p>Chat with our support team</p>
                    </div>
                  </button>
                  
                  <button className="contact-option">
                    <i className="fas fa-phone"></i>
                    <div>
                      <h4>Call Us</h4>
                      <p>+91 1800-123-4567</p>
                    </div>
                  </button>
                  
                  <button className="contact-option" onClick={() => setCurrentPage('contact')}>
                    <i className="fas fa-envelope"></i>
                    <div>
                      <h4>Email Support</h4>
                      <p>support@freshmart.com</p>
                    </div>
                  </button>
                </div>
              </div>
              
              <div className="help-resources-card">
                <h3><i className="fas fa-book"></i> Helpful Resources</h3>
                <ul>
                  <li>
                    <a href="#" onClick={() => setCurrentPage('terms')}>
                      <i className="fas fa-file-contract"></i>
                      Terms & Conditions
                    </a>
                  </li>
                  <li>
                    <a href="#" onClick={() => setCurrentPage('privacy')}>
                      <i className="fas fa-shield-alt"></i>
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a href="#" onClick={() => setCurrentPage('refund')}>
                      <i className="fas fa-undo"></i>
                      Refund Policy
                    </a>
                  </li>
                  <li>
                    <a href="#" onClick={() => setCurrentPage('about')}>
                      <i className="fas fa-info-circle"></i>
                      About FreshMart
                    </a>
                  </li>
                </ul>
              </div>
              
              <div className="help-feedback-card">
                <h3><i className="fas fa-star"></i> Rate Our Help</h3>
                <p>Was this helpful?</p>
                <div className="feedback-buttons">
                  <button className="feedback-btn positive">
                    <i className="fas fa-thumbs-up"></i>
                    Yes
                  </button>
                  <button className="feedback-btn negative">
                    <i className="fas fa-thumbs-down"></i>
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="help-bottom-section">
            <div className="help-guides">
              <h2><i className="fas fa-book-open"></i> Step-by-Step Guides</h2>
              <div className="guides-grid">
                <div className="guide-card">
                  <div className="guide-icon">
                    <i className="fas fa-user-plus"></i>
                  </div>
                  <h3>Getting Started</h3>
                  <p>Learn how to create an account and place your first order</p>
                  <button className="btn btn-outline btn-sm">Read Guide</button>
                </div>
                
                <div className="guide-card">
                  <div className="guide-icon">
                    <i className="fas fa-shopping-cart"></i>
                  </div>
                  <h3>How to Order</h3>
                  <p>Step-by-step guide to placing and managing your orders</p>
                  <button className="btn btn-outline btn-sm">Read Guide</button>
                </div>
                
                <div className="guide-card">
                  <div className="guide-icon">
                    <i className="fas fa-credit-card"></i>
                  </div>
                  <h3>Payment Methods</h3>
                  <p>Learn about different payment options and how to use them</p>
                  <button className="btn btn-outline btn-sm">Read Guide</button>
                </div>
                
                <div className="guide-card">
                  <div className="guide-icon">
                    <i className="fas fa-truck"></i>
                  </div>
                  <h3>Delivery Process</h3>
                  <p>Understand our delivery process and tracking system</p>
                  <button className="btn btn-outline btn-sm">Read Guide</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const RefundPage = () => (
    <div className="page-content legal-page">
      <div className="legal-hero refund-hero">
        <div className="legal-hero-bg"></div>
        <div className="container">
          <div className="legal-hero-content">
            <div className="legal-icon-wrapper">
              <i className="fas fa-undo"></i>
            </div>
            <h1>Refund Policy</h1>
            <p>Your satisfaction is guaranteed. Easy returns and quick refunds.</p>
            <div className="legal-breadcrumb">
              <span onClick={() => setCurrentPage('home')}>Home</span>
              <i className="fas fa-chevron-right"></i>
              <span>Refund Policy</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="container">
        <div className="refund-guarantee">
          <div className="guarantee-card">
            <i className="fas fa-medal"></i>
            <h3>100% Satisfaction Guarantee</h3>
            <p>Not happy with your order? We'll make it right!</p>
          </div>
          <div className="guarantee-card">
            <i className="fas fa-clock"></i>
            <h3>24-Hour Return Window</h3>
            <p>Report issues within 24 hours of delivery</p>
          </div>
          <div className="guarantee-card">
            <i className="fas fa-money-bill-wave"></i>
            <h3>Quick Refunds</h3>
            <p>Refunds processed within 3-5 business days</p>
          </div>
        </div>
        
        <div className="legal-content-wrapper">
          <div className="legal-sidebar">
            <div className="legal-nav">
              <h3><i className="fas fa-list"></i> Refund Guide</h3>
              <ul>
                <li><a href="#eligibility">Refund Eligibility</a></li>
                <li><a href="#process">Refund Process</a></li>
                <li><a href="#timeline">Refund Timeline</a></li>
                <li><a href="#methods">Refund Methods</a></li>
                <li><a href="#non-refundable">Non-Refundable Items</a></li>
                <li><a href="#quality">Quality Guarantee</a></li>
              </ul>
            </div>
            <div className="quick-refund-card">
              <h4><i className="fas fa-headset"></i> Need a Refund?</h4>
              <p>Contact our support team for immediate assistance</p>
              <button className="btn btn-primary btn-sm" onClick={() => setCurrentPage('contact')}>
                <i className="fas fa-phone"></i> Get Help Now
              </button>
            </div>
          </div>
          
          <div className="legal-main-content">
            <div className="legal-last-updated">
              <i className="fas fa-calendar-alt"></i>
              <span>Last updated: January 15, 2024</span>
            </div>
            
            <section id="eligibility" className="legal-section">
              <div className="section-header">
                <div className="section-number">01</div>
                <h2>Refund Eligibility</h2>
              </div>
              <div className="section-content">
                <p>We offer refunds for the following situations:</p>
                <div className="eligibility-grid">
                  <div className="eligibility-card eligible">
                    <i className="fas fa-check-circle"></i>
                    <h4>Eligible for Refund</h4>
                    <ul>
                      <li>Damaged or spoiled items</li>
                      <li>Expired products</li>
                      <li>Incorrect items delivered</li>
                      <li>Missing items from order</li>
                      <li>Quality issues upon delivery</li>
                      <li>Late delivery (beyond promised time)</li>
                    </ul>
                  </div>
                  <div className="eligibility-card conditions">
                    <i className="fas fa-info-circle"></i>
                    <h4>Refund Conditions</h4>
                    <ul>
                      <li>Report within 24 hours of delivery</li>
                      <li>Provide photos of damaged items</li>
                      <li>Items must be in original packaging</li>
                      <li>Valid order receipt required</li>
                      <li>Delivery person confirmation</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="process" className="legal-section">
              <div className="section-header">
                <div className="section-number">02</div>
                <h2>Refund Process</h2>
              </div>
              <div className="section-content">
                <div className="process-steps">
                  <div className="process-step">
                    <div className="step-number">1</div>
                    <div className="step-content">
                      <h4>Report Issue</h4>
                      <p>Contact our support team within 24 hours via app, phone, or email</p>
                      <div className="step-actions">
                        <button className="btn btn-sm btn-outline">Call Support</button>
                        <button className="btn btn-sm btn-outline">Chat Now</button>
                      </div>
                    </div>
                  </div>
                  <div className="process-step">
                    <div className="step-number">2</div>
                    <div className="step-content">
                      <h4>Provide Details</h4>
                      <p>Share order details, photos of issues, and describe the problem</p>
                      <div className="required-info">
                        <span><i className="fas fa-receipt"></i> Order ID</span>
                        <span><i className="fas fa-camera"></i> Photos</span>
                        <span><i className="fas fa-comment"></i> Description</span>
                      </div>
                    </div>
                  </div>
                  <div className="process-step">
                    <div className="step-number">3</div>
                    <div className="step-content">
                      <h4>Review & Approval</h4>
                      <p>Our team reviews your request and approves eligible refunds immediately</p>
                      <div className="review-time">
                        <i className="fas fa-clock"></i>
                        <span>Usually within 2 hours</span>
                      </div>
                    </div>
                  </div>
                  <div className="process-step">
                    <div className="step-number">4</div>
                    <div className="step-content">
                      <h4>Refund Processed</h4>
                      <p>Refund is processed to your original payment method or wallet</p>
                      <div className="processing-time">
                        <i className="fas fa-money-bill-wave"></i>
                        <span>3-5 business days</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="timeline" className="legal-section">
              <div className="section-header">
                <div className="section-number">03</div>
                <h2>Refund Timeline</h2>
              </div>
              <div className="section-content">
                <div className="timeline-chart">
                  <div className="timeline-item">
                    <div className="timeline-time">0-24 Hours</div>
                    <div className="timeline-desc">Report issue window</div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-time">2-4 Hours</div>
                    <div className="timeline-desc">Review and approval</div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-time">3-5 Days</div>
                    <div className="timeline-desc">Refund processing</div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-time">5-7 Days</div>
                    <div className="timeline-desc">Amount credited</div>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="methods" className="legal-section">
              <div className="section-header">
                <div className="section-number">04</div>
                <h2>Refund Methods</h2>
              </div>
              <div className="section-content">
                <div className="refund-methods">
                  <div className="refund-method">
                    <i className="fas fa-credit-card"></i>
                    <h4>Card Payments</h4>
                    <p>Refunded to original card</p>
                    <span className="method-time">3-5 business days</span>
                  </div>
                  <div className="refund-method">
                    <i className="fas fa-mobile-alt"></i>
                    <h4>UPI/Digital Wallets</h4>
                    <p>Instant refund to source</p>
                    <span className="method-time">Immediate</span>
                  </div>
                  <div className="refund-method">
                    <i className="fas fa-money-bill-wave"></i>
                    <h4>Cash on Delivery</h4>
                    <p>Credited to FreshMart wallet</p>
                    <span className="method-time">Within 24 hours</span>
                  </div>
                  <div className="refund-method">
                    <i className="fas fa-wallet"></i>
                    <h4>FreshMart Wallet</h4>
                    <p>Instant wallet credit</p>
                    <span className="method-time">Immediate</span>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="non-refundable" className="legal-section">
              <div className="section-header">
                <div className="section-number">05</div>
                <h2>Non-Refundable Items</h2>
              </div>
              <div className="section-content">
                <div className="non-refundable-info">
                  <div className="info-card warning">
                    <i className="fas fa-exclamation-triangle"></i>
                    <h4>Generally Non-Refundable</h4>
                    <ul>
                      <li>Perishable items consumed or used</li>
                      <li>Items reported after 24 hours</li>
                      <li>Products without original packaging</li>
                      <li>Custom or personalized orders</li>
                    </ul>
                  </div>
                  <div className="info-card success">
                    <i className="fas fa-shield-alt"></i>
                    <h4>Exception: Quality Issues</h4>
                    <p>Even consumed perishables are refundable if they were defective, spoiled, or contaminated upon delivery. Your health and satisfaction are our priority.</p>
                  </div>
                </div>
              </div>
            </section>
            
            <section id="quality" className="legal-section">
              <div className="section-header">
                <div className="section-number">06</div>
                <h2>Quality Guarantee</h2>
              </div>
              <div className="section-content">
                <div className="quality-promise">
                  <div className="promise-header">
                    <i className="fas fa-award"></i>
                    <h3>Our Quality Promise</h3>
                  </div>
                  <div className="promise-content">
                    <p>We guarantee the quality of all products. If you're not completely satisfied with your purchase, we'll make it right with:</p>
                    <div className="promise-options">
                      <div className="promise-option">
                        <i className="fas fa-undo"></i>
                        <span>Full Refund</span>
                      </div>
                      <div className="promise-option">
                        <i className="fas fa-exchange-alt"></i>
                        <span>Product Replacement</span>
                      </div>
                      <div className="promise-option">
                        <i className="fas fa-gift"></i>
                        <span>Store Credit</span>
                      </div>
                      <div className="promise-option">
                        <i className="fas fa-truck"></i>
                        <span>Free Redelivery</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="satisfaction-stats">
                  <div className="satisfaction-stat">
                    <div className="stat-number">99.8%</div>
                    <div className="stat-label">Customer Satisfaction</div>
                  </div>
                  <div className="satisfaction-stat">
                    <div className="stat-number"> 2 Hours</div>
                    <div className="stat-label">Average Response Time</div>
                  </div>
                  <div className="satisfaction-stat">
                    <div className="stat-number">24/7</div>
                    <div className="stat-label">Support Available</div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPage = () => {
    switch(currentPage) {
      case 'home': return <HomePage />;
      case 'products': return <ProductsPage />;
      case 'cart': return <CartPage />;
      case 'about': return <AboutPage />;
      case 'contact': return <ContactPage />;
      case 'terms': return <TermsPage />;
      case 'privacy': return <PrivacyPage />;
      case 'refund': return <RefundPage />;
      case 'help': return <HelpCenterPage />;
      case 'profile': return <ProfilePage />;
      case 'orders': return <OrdersPage />;
      case 'admin-dashboard': return <AdminDashboard showNotification={showNotification} currentPage={currentPage} setCurrentPage={setCurrentPage} handleLogout={handleLogout} user={user} />;
      case 'admin-products': return <AdminProducts showNotification={showNotification} currentPage={currentPage} setCurrentPage={setCurrentPage} handleLogout={handleLogout} user={user} />;
      case 'admin-orders': return <AdminOrders showNotification={showNotification} currentPage={currentPage} setCurrentPage={setCurrentPage} handleLogout={handleLogout} user={user} />;
      case 'admin-customers': return <AdminCustomers showNotification={showNotification} currentPage={currentPage} setCurrentPage={setCurrentPage} handleLogout={handleLogout} user={user} />;
      case 'admin-feedbacks': return <AdminFeedbacks showNotification={showNotification} currentPage={currentPage} setCurrentPage={setCurrentPage} handleLogout={handleLogout} user={user} />;
      case 'admin-profile': return <AdminProfile showNotification={showNotification} user={user} currentPage={currentPage} setCurrentPage={setCurrentPage} handleLogout={handleLogout} />;
      case 'feedback': return <FeedbackForm setCurrentPage={setCurrentPage} showNotification={showNotification} />;
      case 'login': 
        return (
          <div className="auth-page">
            <div className="auth-split-container">
              <div className="auth-image-side">
                <div className="auth-image-content">
                  <div className="auth-brand">
                    <i className="fas fa-leaf"></i>
                    <h1>FreshMart</h1>
                  </div>
                  <h2>Welcome Back!</h2>
                  <p>Sign in to your account and continue enjoying fresh groceries delivered to your doorstep in just 10 minutes.</p>
                  <div className="auth-features">
                    <div className="auth-feature-item">
                      <i className="fas fa-shipping-fast"></i>
                      <h4>10-Min Delivery</h4>
                      <p>Lightning fast delivery</p>
                    </div>
                    <div className="auth-feature-item">
                      <i className="fas fa-leaf"></i>
                      <h4>Farm Fresh</h4>
                      <p>Quality guaranteed</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="auth-form-side">
                <div className="auth-form-container">
                  <div className="auth-header">
                    <i className="fas fa-sign-in-alt"></i>
                    <h2>Sign In</h2>
                    <p>Enter your credentials to access your account</p>
                  </div>
                  <form onSubmit={handleLogin}>
                    {authErrors.general && <div className="error-text" style={{marginBottom: '1rem', textAlign: 'center', color: '#e53e3e'}}>{authErrors.general}</div>}
                    <div className="form-group">
                      <label><i className="fas fa-envelope"></i> Email Address</label>
                      <input type="email" name="email" placeholder="Enter your email" className={authErrors.email ? 'error' : ''} />
                      {authErrors.email && <span className="error-text">{authErrors.email}</span>}
                    </div>
                    <div className="form-group">
                      <label><i className="fas fa-lock"></i> Password</label>
                      <input type="password" name="password" placeholder="Enter your password" className={authErrors.password ? 'error' : ''} />
                      {authErrors.password && <span className="error-text">{authErrors.password}</span>}
                    </div>
                    <button type="submit" className="auth-btn">
                      <i className="fas fa-sign-in-alt"></i> Sign In to Account
                    </button>
                    <div className="auth-links">
                      <a href="#" onClick={() => setCurrentPage('forgot-password')}><i className="fas fa-key"></i> Forgot Password?</a>
                      <a href="#" onClick={() => setCurrentPage('signup')}><i className="fas fa-user-plus"></i> Don't have an account? Sign Up</a>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );
      case 'signup':
        return (
          <div className="auth-page">
            <div className="auth-split-container">
              <div className="auth-image-side">
                <div className="auth-image-content">
                  <div className="auth-brand">
                    <i className="fas fa-leaf"></i>
                    <h1>FreshMart</h1>
                  </div>
                  <h2>Join Our Family!</h2>
                  <p>Create your account and start enjoying fresh groceries delivered to your doorstep in just 10 minutes.</p>
                  <div className="auth-features">
                    <div className="auth-feature-item">
                      <i className="fas fa-tags"></i>
                      <h4>Best Prices</h4>
                      <p>Guaranteed lowest prices</p>
                    </div>
                    <div className="auth-feature-item">
                      <i className="fas fa-shield-alt"></i>
                      <h4>Quality Assured</h4>
                      <p>100% quality guarantee</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="auth-form-side">
                <div className="auth-form-container">
                  <div className="auth-header">
                    <i className="fas fa-user-plus"></i>
                    <h2>Create Account</h2>
                    <p>Fill in your details to get started</p>
                  </div>
                  <form onSubmit={handleSignup}>
                    <div className="form-group">
                      <label><i className="fas fa-user"></i> Full Name</label>
                      <input type="text" name="name" placeholder="Enter your full name" className={authErrors.name ? 'error' : ''} />
                      {authErrors.name && <span className="error-text">{authErrors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label><i className="fas fa-envelope"></i> Email Address</label>
                      <input type="email" name="email" placeholder="Enter your email" className={authErrors.email ? 'error' : ''} />
                      {authErrors.email && <span className="error-text">{authErrors.email}</span>}
                    </div>
                    <div className="form-group">
                      <label><i className="fas fa-lock"></i> Password</label>
                      <input type="password" name="password" placeholder="Create a password" className={authErrors.password ? 'error' : ''} />
                      {authErrors.password && <span className="error-text">{authErrors.password}</span>}
                    </div>
                    <div className="form-group">
                      <label><i className="fas fa-lock"></i> Confirm Password</label>
                      <input type="password" name="confirmPassword" placeholder="Confirm your password" className={authErrors.confirmPassword ? 'error' : ''} />
                      {authErrors.confirmPassword && <span className="error-text">{authErrors.confirmPassword}</span>}
                    </div>
                    <button type="submit" className="auth-btn">
                      <i className="fas fa-user-plus"></i> Create Account
                    </button>
                    <div className="auth-links">
                      <a href="#" onClick={() => setCurrentPage('login')}><i className="fas fa-sign-in-alt"></i> Already have an account? Login</a>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );

      case 'forgot-password':
        return (
          <div className="forgot-password-page">
            <div className="forgot-password-split-container">
              <div className="forgot-password-image-side">
                <div className="forgot-password-image-content">
                  <div className="forgot-password-brand">
                    <i className="fas fa-leaf"></i>
                    <h1>FreshMart</h1>
                  </div>
                  <h2>Reset Your Password</h2>
                  <p>Don't worry! It happens to the best of us. Follow the steps to reset your password and get back to shopping.</p>
                </div>
              </div>
              <div className="forgot-password-form-side">
                <div className="forgot-password-form-container">
                  <div className="step-indicator">
                    <div className={`step ${forgotPasswordStep >= 1 ? 'active' : ''}`}>1</div>
                    <div className={`step ${forgotPasswordStep >= 2 ? 'active' : ''}`}>2</div>
                    <div className={`step ${forgotPasswordStep >= 3 ? 'active' : ''}`}>3</div>
                  </div>
                  
                  {forgotPasswordStep === 1 && (
                    <>
                      <div className="forgot-password-header">
                        <i className="fas fa-envelope"></i>
                        <h2>Enter Email</h2>
                        <p>Enter your email address to receive OTP</p>
                      </div>
                      <form onSubmit={handleForgotPasswordStep1}>
                        <div className="form-group">
                          <label><i className="fas fa-envelope"></i> Email Address</label>
                          <input type="email" name="email" placeholder="Enter your email" className={forgotPasswordErrors.email ? 'error' : ''} />
                          {forgotPasswordErrors.email && <span className="error-text">{forgotPasswordErrors.email}</span>}
                        </div>
                        <button type="submit" className="auth-btn">
                          <i className="fas fa-paper-plane"></i> Send OTP
                        </button>
                        <div className="auth-links">
                          <a href="#" onClick={() => setCurrentPage('login')}><i className="fas fa-arrow-left"></i> Back to Login</a>
                        </div>
                      </form>
                    </>
                  )}
                  
                  {forgotPasswordStep === 2 && (
                    <>
                      <div className="forgot-password-header">
                        <i className="fas fa-shield-alt"></i>
                        <h2>Verify OTP</h2>
                        <p>Enter the 6-digit code sent to {forgotPasswordEmail}</p>
                      </div>
                      <form onSubmit={handleVerifyOtp}>
                        <div className="otp-input">
                          {otpValues.map((value, index) => (
                            <input
                              key={index}
                              type="text"
                              name={`otp-${index}`}
                              value={value}
                              onChange={(e) => handleOtpChange(index, e.target.value)}
                              maxLength="1"
                              className={forgotPasswordErrors.otp ? 'error' : ''}
                            />
                          ))}
                        </div>
                        {forgotPasswordErrors.otp && <span className="error-text" style={{textAlign: 'center', display: 'block'}}>{forgotPasswordErrors.otp}</span>}
                        <button type="submit" className="auth-btn">
                          <i className="fas fa-check"></i> Verify OTP
                        </button>
                        <div className="auth-links">
                          <a href="#" onClick={() => setForgotPasswordStep(1)}><i className="fas fa-arrow-left"></i> Change Email</a>
                          <a href="#" onClick={handleResendOtp}><i className="fas fa-redo"></i> Resend OTP</a>
                        </div>
                      </form>
                    </>
                  )}
                  
                  {forgotPasswordStep === 3 && (
                    <>
                      <div className="forgot-password-header">
                        <i className="fas fa-lock"></i>
                        <h2>New Password</h2>
                        <p>Create a strong new password for your account</p>
                      </div>
                      <form onSubmit={handleResetPassword}>
                        <div className="form-group">
                          <label><i className="fas fa-lock"></i> New Password</label>
                          <input type="password" name="password" placeholder="Enter new password" className={forgotPasswordErrors.password ? 'error' : ''} />
                          {forgotPasswordErrors.password && <span className="error-text">{forgotPasswordErrors.password}</span>}
                        </div>
                        <div className="form-group">
                          <label><i className="fas fa-lock"></i> Confirm Password</label>
                          <input type="password" name="confirmPassword" placeholder="Confirm new password" className={forgotPasswordErrors.confirmPassword ? 'error' : ''} />
                          {forgotPasswordErrors.confirmPassword && <span className="error-text">{forgotPasswordErrors.confirmPassword}</span>}
                        </div>
                        <button type="submit" className="auth-btn">
                          <i className="fas fa-check"></i> Reset Password
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      default: 
        return (
          <div className="page-content">
            <h1>Welcome to FreshMart</h1>
            <p>Fresh groceries delivered in 10 minutes!</p>
          </div>
        );
    }
  };

  const hideAuthElements = currentPage === 'login' || currentPage === 'signup' || currentPage === 'forgot-password' || currentPage.startsWith('admin-');
  const isAdminPage = currentPage.startsWith('admin-');

  return (
    <div className="app">
      {notification && (
        <div className={`notification ${notification ? 'show' : ''}`}>
          <i className="fas fa-check-circle"></i>
          {notification}
        </div>
      )}

      {!hideAuthElements && (
        <header className="header">
          <div className="container">
            <div className="header-left">
              <div className="logo" onClick={() => setCurrentPage('home')}>
                <i className="fas fa-leaf"></i>
                <span>FreshMart</span>
              </div>
            </div>

            <div className="header-center">
              <nav className={`nav ${showMobileMenu ? 'nav-open' : ''}`}>
                <div className="mobile-search-section">
                  <div className="mobile-only search-bar">
                    <input 
                      type="text" 
                      placeholder="Search products..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          setCurrentPage('products');
                          setShowMobileMenu(false);
                        }
                      }}
                    />
                    <button onClick={() => {
                      setCurrentPage('products');
                      setShowMobileMenu(false);
                    }}>
                      <i className="fas fa-search"></i>
                    </button>
                  </div>
                </div>
                <a href="#" className={currentPage === 'home' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setShowMobileMenu(false); }}>
                  <i className="fas fa-home"></i> Home
                </a>
                <a href="#" className={currentPage === 'products' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('products'); setShowMobileMenu(false); }}>
                  <i className="fas fa-shopping-bag"></i> Products
                </a>
                <a href="#" className={currentPage === 'about' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('about'); setShowMobileMenu(false); }}>
                  <i className="fas fa-info-circle"></i> About
                </a>
                <a href="#" className={currentPage === 'contact' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setCurrentPage('contact'); setShowMobileMenu(false); }}>
                  <i className="fas fa-phone"></i> Contact
                </a>
                
                <div className="mobile-cart-profile">
                  <button className="mobile-cart-btn" onClick={() => { setCurrentPage('cart'); setShowMobileMenu(false); }}>
                    <i className="fas fa-shopping-cart"></i> Cart ({getTotalItems()})
                    {getTotalItems() > 0 && <span className="cart-badge">{getTotalItems()}</span>}
                  </button>
                  
                  <div className="mobile-profile-section">
                    {user ? (
                      <>
                        <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('profile'); setShowMobileMenu(false); }}>
                          <i className="fas fa-user-circle"></i> My Profile
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('orders'); setShowMobileMenu(false); }}>
                          <i className="fas fa-shopping-bag"></i> My Orders
                        </a>
                        <a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); setShowMobileMenu(false); }} style={{color: '#e53e3e'}}>
                          <i className="fas fa-sign-out-alt"></i> Logout
                        </a>
                      </>
                    ) : (
                      <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('login'); setShowMobileMenu(false); }}>
                        <i className="fas fa-user"></i> Login
                      </a>
                    )}
                  </div>
                </div>
              </nav>
              
              <div className="search-bar">
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && setCurrentPage('products')}
                />
                <button onClick={() => setCurrentPage('products')}>
                  <i className="fas fa-search"></i>
                </button>
              </div>
            </div>

            <div className="header-right">
              <button className="cart-btn" onClick={() => setCurrentPage('cart')}>
                <i className="fas fa-shopping-cart"></i> Cart
                {getTotalItems() > 0 && <span className="cart-badge">{getTotalItems()}</span>}
              </button>
              {user ? (
                <div className="profile-dropdown">
                  <button className="profile-btn" onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
                    <i className="fas fa-user-circle"></i>
                    <span>{user.name.split(' ')[0]}</span>
                    <i className="fas fa-chevron-down"></i>
                  </button>
                  {showProfileDropdown && (
                    <div className="dropdown-menu">
                      <div className="dropdown-header">
                        <i className="fas fa-user"></i>
                        <div>
                          <div className="user-name">{user.name}</div>
                          <div className="user-email">{user.email}</div>
                        </div>
                      </div>
                      <div className="dropdown-divider"></div>
                      <button className="dropdown-item" onClick={() => { setCurrentPage('profile'); setShowProfileDropdown(false); }}>
                        <i className="fas fa-user-edit"></i> My Profile
                      </button>
                      <button className="dropdown-item" onClick={() => { setCurrentPage('orders'); setShowProfileDropdown(false); }}>
                        <i className="fas fa-shopping-bag"></i> My Orders
                      </button>
                      <div className="dropdown-divider"></div>
                      <button className="dropdown-item logout" onClick={() => { handleLogout(); setShowProfileDropdown(false); }}>
                        <i className="fas fa-sign-out-alt"></i> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button className="btn btn-primary" onClick={() => setCurrentPage('login')}>
                  <i className="fas fa-user"></i> Login
                </button>
              )}
              

            </div>
          </div>
        </header>
      )}

      {!isAdminPage && (
        <div className="offers-banner">
          <div className="offer-text">
            <span>🔥 MEGA SALE: Up to 50% OFF</span>
            <span>🚚 Free Delivery on All Orders</span>
            <span>⚡ 10-Minute Delivery Available</span>
            <span>🌱 Fresh & Organic Products</span>
            <span>💰 Best Prices Guaranteed</span>
            <span>🛒 Shop Now & Save Big</span>
            <span>🎉 Special Weekend Offers</span>
            <span>🏆 Premium Quality Assured</span>
            <span>⭐ 5-Star Customer Service</span>
            <span>🎯 Daily Flash Deals</span>
            <span>🔥 MEGA SALE: Up to 50% OFF</span>
            <span>🚚 Free Delivery on All Orders</span>
            <span>⚡ 10-Minute Delivery Available</span>
            <span>🌱 Fresh & Organic Products</span>
            <span>💰 Best Prices Guaranteed</span>
            <span>🛒 Shop Now & Save Big</span>
            <span>🎉 Special Weekend Offers</span>
            <span>🏆 Premium Quality Assured</span>
            <span>⭐ 5-Star Customer Service</span>
            <span>🎯 Daily Flash Deals</span>
          </div>
        </div>
      )}

      {!isAdminPage && (
        <div className="bottom-nav">
          <button className={`bottom-nav-item ${currentPage === 'home' ? 'active' : ''}`} onClick={() => setCurrentPage('home')}>
            <i className="fas fa-home"></i>
            <span>Home</span>
          </button>
          <button className={`bottom-nav-item ${currentPage === 'products' ? 'active' : ''}`} onClick={() => setCurrentPage('products')}>
            <i className="fas fa-shopping-bag"></i>
            <span>Products</span>
          </button>
          <button className={`bottom-nav-item ${currentPage === 'cart' ? 'active' : ''}`} onClick={() => setCurrentPage('cart')}>
            <i className="fas fa-shopping-cart"></i>
            <span>Cart</span>
            {getTotalItems() > 0 && <span className="bottom-nav-badge">{getTotalItems()}</span>}
          </button>
          <button className={`bottom-nav-item ${currentPage === 'about' ? 'active' : ''}`} onClick={() => setCurrentPage('about')}>
            <i className="fas fa-info-circle"></i>
            <span>About</span>
          </button>
          <button className={`bottom-nav-item ${currentPage === 'contact' ? 'active' : ''}`} onClick={() => setCurrentPage('contact')}>
            <i className="fas fa-phone"></i>
            <span>Contact</span>
          </button>
          <button className={`bottom-nav-item ${user ? (currentPage === 'profile' || currentPage === 'orders' ? 'active' : '') : (currentPage === 'login' ? 'active' : '')}`} onClick={() => setCurrentPage(user ? 'profile' : 'login')}>
            <i className={`fas ${user ? 'fa-user-circle' : 'fa-user'}`}></i>
            <span>{user ? 'Profile' : 'Login'}</span>
          </button>
        </div>
      )}

      {!hideAuthElements && !isAdminPage && (
        <div className="floating-cart" onClick={() => setCurrentPage('cart')}>
          <i className="fas fa-shopping-cart"></i>
          {getTotalItems() > 0 && <span className="cart-count">{getTotalItems()}</span>}
        </div>
      )}

      <main className="main">
        {renderPage()}
      </main>

      {!isAdminPage && (
        <footer className="footer">
          <div className="container">
            <div className="footer-stats">
              <div className="footer-stat">
                <span className="footer-stat-number">10M+</span>
                <span className="footer-stat-label">Happy Customers</span>
              </div>
              <div className="footer-stat">
                <span className="footer-stat-number">500+</span>
                <span className="footer-stat-label">Cities Served</span>
              </div>
              <div className="footer-stat">
                <span className="footer-stat-number">10</span>
                <span className="footer-stat-label">Min Delivery</span>
              </div>
              <div className="footer-stat">
                <span className="footer-stat-number">24/7</span>
                <span className="footer-stat-label">Support</span>
              </div>
            </div>
            
            <div className="footer-content">
              <div className="footer-section">
                <div className="footer-logo">
                  <i className="fas fa-leaf"></i>
                  <span>FreshMart</span>
                </div>
                <p>Your trusted partner for fresh groceries delivered in 10 minutes. Quality products, unbeatable prices, lightning-fast delivery to your doorstep.</p>
                <div className="social-links">
                  <a href="#" title="Facebook"><i className="fab fa-facebook-f"></i></a>
                  <a href="#" title="Twitter"><i className="fab fa-twitter"></i></a>
                  <a href="#" title="Instagram"><i className="fab fa-instagram"></i></a>
                  <a href="#" title="YouTube"><i className="fab fa-youtube"></i></a>
                  <a href="#" title="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
                </div>
                
                <div className="footer-newsletter">
                  <h4><i className="fas fa-envelope"></i> Stay Updated</h4>
                  <p>Get the latest offers and updates delivered to your inbox</p>
                  <div className="newsletter-form">
                    <input type="email" placeholder="Enter your email address" />
                    <button type="button">
                      <i className="fas fa-paper-plane"></i> Subscribe
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="footer-section">
                <h4><i className="fas fa-link"></i> Quick Links</h4>
                <ul>
                  <li><a href="#" onClick={() => setCurrentPage('home')}><i className="fas fa-home"></i> Home</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('products')}><i className="fas fa-shopping-bag"></i> Products</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('about')}><i className="fas fa-info-circle"></i> About Us</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('contact')}><i className="fas fa-phone"></i> Contact</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('help')}><i className="fas fa-question-circle"></i> Help Center</a></li>
                </ul>
              </div>
              
              <div className="footer-section">
                <h4><i className="fas fa-th-large"></i> Categories</h4>
                <ul>
                  <li><a href="#" onClick={() => { setSelectedCategory('flour'); setCurrentPage('products'); }}><i className="fas fa-seedling"></i> Flours & Grains</a></li>
                  <li><a href="#" onClick={() => { setSelectedCategory('rice'); setCurrentPage('products'); }}><i className="fas fa-leaf"></i> Rice Varieties</a></li>
                  <li><a href="#" onClick={() => { setSelectedCategory('dal'); setCurrentPage('products'); }}><i className="fas fa-circle"></i> Dals & Pulses</a></li>
                  <li><a href="#" onClick={() => { setSelectedCategory('oil'); setCurrentPage('products'); }}><i className="fas fa-tint"></i> Cooking Oils</a></li>
                  <li><a href="#" onClick={() => { setSelectedCategory('spices'); setCurrentPage('products'); }}><i className="fas fa-pepper-hot"></i> Spices</a></li>
                </ul>
              </div>
              
              <div className="footer-section">
                <h4><i className="fas fa-shield-alt"></i> Support & Legal</h4>
                <ul>
                  <li><a href="#" onClick={() => setCurrentPage('terms')}><i className="fas fa-file-contract"></i> Terms & Conditions</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('privacy')}><i className="fas fa-user-shield"></i> Privacy Policy</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('refund')}><i className="fas fa-undo"></i> Refund Policy</a></li>
                  <li><a href="#" onClick={() => setCurrentPage('contact')}><i className="fas fa-headset"></i> Customer Support</a></li>
                  <li><a href="#"><i className="fas fa-truck"></i> Track Your Order</a></li>
                </ul>
              </div>
            </div>
            
            <div className="footer-bottom">
              <p>&copy; 2024 FreshMart. All rights reserved. | Made with ❤️ for fresh grocery delivery | Delivering happiness in 10 minutes</p>
            </div>
          </div>
        </footer>
      )}

      {showBill && (
        <div className={`bill-modal ${showBill ? 'show' : ''}`}>
          <div className="invoice-content">
            <div className="invoice-header">
              <div className="invoice-company">
                <div className="company-logo">
                  <i className="fas fa-leaf"></i>
                  <span>FreshMart</span>
                </div>
                <div className="company-details">
                  <p>Fresh Groceries in 10 Minutes</p>
                  <p>📍 123 Fresh Street, Mumbai, India</p>
                  <p>📞 +91 1800-123-4567 | 📧 support@freshmart.com</p>
                </div>
              </div>
              <button className="close-btn" onClick={() => setShowBill(false)}>&times;</button>
            </div>
            
            <div className="invoice-title">
              <h2>INVOICE</h2>
              <div className="invoice-number">#FM{Date.now().toString().slice(-6)}</div>
            </div>
            
            <div className="invoice-details">
              <div className="invoice-left">
                <h4>Bill To:</h4>
                <div className="customer-info">
                  <p><strong>{user ? user.name : 'Guest User'}</strong></p>
                  <p>{user ? user.email : 'guest@example.com'}</p>
                  <p>Delivery Address: Your Location</p>
                </div>
              </div>
              <div className="invoice-right">
                <div className="invoice-meta">
                  <p><strong>Invoice Date:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Due Date:</strong> Immediate</p>
                  <p><strong>Payment Method:</strong> Online</p>
                  <p><strong>Delivery Time:</strong> 10 Minutes</p>
                </div>
              </div>
            </div>
            
            <div className="invoice-table">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map(item => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.price}</td>
                      <td>₹{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="invoice-summary">
              <div className="summary-left">
                <div className="qr-section">
                  <h4>Feedback QR Code</h4>
                  <div className="qr-code">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://docs.google.com/forms/d/e/1FAIpQLSfLN0O3pnzJcUNt93LZva3FhApzYGQwSG_JeqEAsvvXnPoc7g/viewform?usp=publish-editor')}`}
                      alt="Feedback QR Code"
                      style={{width: '120px', height: '120px', border: '2px solid #667eea', borderRadius: '8px'}}
                    />
                  </div>
                  <p>Scan to rate your experience</p>
                </div>
              </div>
              <div className="summary-right">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>₹{getTotalPrice()}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery Fee:</span>
                  <span className="free">FREE</span>
                </div>
                <div className="summary-row">
                  <span>Discount (10%):</span>
                  <span className="discount">-₹{Math.floor(getTotalPrice() * 0.1)}</span>
                </div>
                <div className="summary-row total">
                  <span><strong>Total Amount:</strong></span>
                  <span><strong>₹{getTotalPrice() - Math.floor(getTotalPrice() * 0.1)}</strong></span>
                </div>
              </div>
            </div>
            
            <div className="invoice-footer">
              <div className="footer-note">
                <p><strong>Thank you for choosing FreshMart!</strong></p>
                <p>🚚 Your order will be delivered within 10 minutes</p>
                <p>💚 Fresh quality guaranteed or 100% refund</p>
                <p>📞 Need help? Call us at +91 1800-123-4567</p>
              </div>
              <div className="invoice-actions">
                <button className="btn btn-secondary" onClick={() => window.print()}>🖨️ Print Invoice</button>
                <button className="btn btn-primary" onClick={async () => {
                  if (!user) {
                    showNotification('Please login to place order');
                    setCurrentPage('login');
                    return;
                  }
                  
                  try {
                    const orderData = {
                      items: cartItems.map(item => ({
                        productId: item._id || item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        image: item.image
                      })),
                      totalAmount: getTotalPrice() - Math.floor(getTotalPrice() * 0.1)
                    };
                    
                    const response = await ordersAPI.create(orderData);
                    setOrders([response.order, ...orders]);
                    showNotification('Order confirmed! Delivery in 10 minutes 🚚');
                    setShowBill(false);
                    setCartItems([]);
                  } catch (error) {
                    showNotification('Error placing order: ' + error.message);
                  }
                }}>✅ Confirm Order</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showOrderDetails && selectedOrder && (
        <div className={`bill-modal ${showOrderDetails ? 'show' : ''}`}>
          <div className="bill-content">
            <div className="bill-header">
              <h2><i className="fas fa-receipt"></i> Order Details</h2>
              <button className="close-btn" onClick={() => setShowOrderDetails(false)}>&times;</button>
            </div>
            <div className="bill-body">
              <div className="bill-info">
                <p><strong>Order ID:</strong> #{selectedOrder.orderId}</p>
                <p><strong>Date:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                <p><strong>Status:</strong> <span className={`status-badge ${selectedOrder.status}`}>{selectedOrder.status}</span></p>
              </div>
              <div className="bill-items">
                <h4>Items Ordered:</h4>
                {selectedOrder.items?.map((item, index) => (
                  <div key={index} className="bill-item">
                    <span>{item.name} (x{item.quantity})</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                )) || <p>No items found</p>}
              </div>
              <div className="bill-summary">
                <div className="bill-row total">
                  <span>Total Amount:</span>
                  <span>₹{selectedOrder.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}



    </div>
  );
}

export default App;