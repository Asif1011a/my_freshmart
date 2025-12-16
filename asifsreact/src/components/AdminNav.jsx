import React from 'react';

const AdminNav = ({ currentPage, setCurrentPage, handleLogout, user }) => {
  return (
    <>
      <div className="admin-header">
        <div className="admin-brand" onClick={() => setCurrentPage('admin-dashboard')} style={{cursor: 'pointer'}}>
          <i className="fas fa-leaf"></i>
          <span>FreshMart Admin</span>
        </div>
        <div className="admin-user">
          <div className="admin-user-avatar">
            <i className="fas fa-user-shield"></i>
          </div>
          <div className="admin-user-info">
            <span className="admin-user-name">{user?.name || 'Administrator'}</span>
            <span className="admin-user-role">Administrator</span>
          </div>
        </div>
      </div>
      
      <div className="admin-nav">
        <div className="admin-nav-container">
          <button 
            className={`admin-nav-item ${currentPage === 'admin-dashboard' ? 'active' : ''}`} 
            onClick={() => setCurrentPage('admin-dashboard')}
          >
            <i className="fas fa-tachometer-alt"></i>
            <span>Dashboard</span>
          </button>
          <button 
            className={`admin-nav-item ${currentPage === 'admin-products' ? 'active' : ''}`} 
            onClick={() => setCurrentPage('admin-products')}
          >
            <i className="fas fa-box"></i>
            <span>Products</span>
          </button>
          <button 
            className={`admin-nav-item ${currentPage === 'admin-orders' ? 'active' : ''}`} 
            onClick={() => setCurrentPage('admin-orders')}
          >
            <i className="fas fa-shopping-cart"></i>
            <span>Orders</span>
          </button>
          <button 
            className={`admin-nav-item ${currentPage === 'admin-customers' ? 'active' : ''}`} 
            onClick={() => setCurrentPage('admin-customers')}
          >
            <i className="fas fa-users"></i>
            <span>Customers</span>
          </button>
          <button 
            className={`admin-nav-item ${currentPage === 'admin-feedbacks' ? 'active' : ''}`} 
            onClick={() => setCurrentPage('admin-feedbacks')}
          >
            <i className="fas fa-comments"></i>
            <span>Feedbacks</span>
          </button>
          <button 
            className={`admin-nav-item ${currentPage === 'admin-profile' ? 'active' : ''}`} 
            onClick={() => setCurrentPage('admin-profile')}
          >
            <i className="fas fa-user-shield"></i>
            <span>Profile</span>
          </button>
          <button className="admin-nav-item logout" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            <span>Logout</span>
          </button>
        </div>
      </div>
      
      {/* Admin Hero Section */}
      <div className="admin-hero">
        <div className="admin-hero-bg"></div>
        <div className="admin-hero-content">
          <div className="admin-hero-text">
            <h1>FreshMart Admin Panel</h1>
            <p>Manage your grocery store with powerful admin tools</p>
          </div>
          <div className="admin-hero-image">
            <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop" alt="Admin Dashboard" />
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminNav;