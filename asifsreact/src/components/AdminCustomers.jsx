import React, { useState, useEffect } from 'react';
import { adminAPI, ordersAPI } from '../services/api';
import AdminNav from './AdminNav';

const AdminCustomers = ({ showNotification, currentPage, setCurrentPage, handleLogout, user }) => {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('customers');
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [customersList, ordersList] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getAllOrders()
      ]);
      setCustomers(customersList);
      setOrders(ordersList);
    } catch (error) {
      console.error('Error loading data:', error);
      setCustomers([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await adminAPI.deleteUser(id);
        showNotification('User deleted successfully!');
        // Reload data to reflect changes
        loadData();
      } catch (error) {
        showNotification('Error deleting user: ' + error.message);
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      showNotification('Order status updated successfully!');
      // Reload data to reflect changes
      loadData();
    } catch (error) {
      showNotification('Error updating order status: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminNav 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
          handleLogout={handleLogout} 
          user={user} 
        />
        <div className="page-content">
          <div className="page-header">
            <h1><i className="fas fa-users"></i> Customer Management</h1>
            <p>Loading customers...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminNav 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        handleLogout={handleLogout} 
        user={user} 
      />
      
      <div className="page-content">
        <div className="customers-hero-section">
          <div className="customers-welcome">
            <h1><i className="fas fa-users"></i> Customer Management</h1>
            <p>View customer details, manage accounts, and track order history</p>
          </div>
          <div className="customers-image">
            <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=250&fit=crop" alt="Customer Management" />
          </div>
        </div>
        <div className="container">
          <div className="section-header">
            <h2><i className="fas fa-users"></i> Customer & Order Management</h2>
            <p>Comprehensive customer and order management tools</p>
          </div>
          <div className="admin-tabs">
            <button 
              className={`admin-tab ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              <i className="fas fa-users"></i> Customers
            </button>
            <button 
              className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <i className="fas fa-shopping-bag"></i> Orders
            </button>
          </div>

          {activeTab === 'customers' && (
            <>
              <div className="customers-stats">
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-users"></i>
                  </div>
                  <div className="stat-info">
                    <div className="stat-number">{customers.length}</div>
                    <div className="stat-label">Total Customers</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-user-plus"></i>
                  </div>
                  <div className="stat-info">
                    <div className="stat-number">{customers.filter(c => new Date(c.createdAt) > new Date(Date.now() - 30*24*60*60*1000)).length}</div>
                    <div className="stat-label">New This Month</div>
                  </div>
                </div>
              </div>

              <div className="users-grid">
                {customers.map(customer => (
                  <div key={customer._id} className="user-card">
                    <div className="user-header">
                      <div className="user-avatar">
                        <i className="fas fa-user"></i>
                      </div>
                      <div className="user-info">
                        <h4>{customer.name}</h4>
                        <p>{customer.email}</p>
                        <span className="join-date">
                          Joined: {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div className="user-actions">
                      <button 
                        className="btn btn-sm btn-secondary"
                        onClick={async () => {
                          setSelectedCustomer(customer);
                          try {
                            console.log('Customer:', customer);
                            console.log('All orders:', orders);
                            const customerOrdersData = orders.filter(order => {
                              console.log('Checking order:', order);
                              return order.user?._id === customer._id || 
                                     order.userId === customer._id ||
                                     order.user?.email === customer.email ||
                                     order.customerEmail === customer.email ||
                                     order.user?.name === customer.name;
                            });
                            console.log('Filtered customer orders:', customerOrdersData);
                            setCustomerOrders(customerOrdersData);
                          } catch (error) {
                            console.error('Error filtering customer orders:', error);
                            setCustomerOrders([]);
                          }
                          setShowCustomerDetails(true);
                        }}
                      >
                        <i className="fas fa-eye"></i> View Details
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteUser(customer._id)}
                      >
                        <i className="fas fa-trash"></i> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {customers.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="fas fa-users"></i>
                  </div>
                  <h3>No customers found</h3>
                  <p>Customers will appear here once they register</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'orders' && (
            <>
              <div className="orders-stats">
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-shopping-bag"></i>
                  </div>
                  <div className="stat-info">
                    <div className="stat-number">{orders.length}</div>
                    <div className="stat-label">Total Orders</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-rupee-sign"></i>
                  </div>
                  <div className="stat-info">
                    <div className="stat-number">₹{orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0)}</div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                </div>
              </div>

              <div className="orders-table-container">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order._id}>
                        <td>#{order.orderId}</td>
                        <td>{order.user?.name || 'N/A'}</td>
                        <td>₹{order.totalAmount}</td>
                        <td>
                          <span className={`status-badge ${order.status}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>
                          <select 
                            value={order.status} 
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                            className="status-select"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {orders.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">
                    <i className="fas fa-shopping-bag"></i>
                  </div>
                  <h3>No orders found</h3>
                  <p>Orders will appear here once customers place them</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Customer Details Modal */}
      {showCustomerDetails && selectedCustomer && (
        <div className="bill-modal show">
          <div className="bill-content">
            <div className="bill-header">
              <h2><i className="fas fa-user"></i> Customer Details</h2>
              <button className="close-btn" onClick={() => setShowCustomerDetails(false)}>&times;</button>
            </div>
            <div className="bill-body">
              <div className="customer-details-container">
                <div className="customer-profile-section">
                  <div className="customer-avatar-large">
                    <i className="fas fa-user-circle"></i>
                  </div>
                  <div className="customer-basic-info">
                    <h3>{selectedCustomer.name}</h3>
                    <p className="customer-email">{selectedCustomer.email}</p>
                    <span className="customer-role">{selectedCustomer.role === 'admin' ? 'Administrator' : 'Customer'}</span>
                  </div>
                </div>
                
                <div className="customer-info-grid">
                  <div className="info-item">
                    <div className="info-label">
                      <i className="fas fa-user"></i> Full Name
                    </div>
                    <div className="info-value">{selectedCustomer.name}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">
                      <i className="fas fa-envelope"></i> Email Address
                    </div>
                    <div className="info-value">{selectedCustomer.email}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">
                      <i className="fas fa-shield-alt"></i> Account Type
                    </div>
                    <div className="info-value">{selectedCustomer.role === 'admin' ? 'Administrator' : 'Customer'}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">
                      <i className="fas fa-calendar"></i> Member Since
                    </div>
                    <div className="info-value">{selectedCustomer.createdAt ? new Date(selectedCustomer.createdAt).toLocaleDateString() : 'N/A'}</div>
                  </div>
                </div>
                
                <div className="customer-stats-section">
                  <h4><i className="fas fa-chart-bar"></i> Customer Statistics</h4>
                  <div className="customer-stats-grid">
                    <div className="customer-stat-item">
                      <div className="stat-number">{customerOrders.length}</div>
                      <div className="stat-label">Total Orders</div>
                    </div>
                    <div className="customer-stat-item">
                      <div className="stat-number">₹{customerOrders.reduce((total, order) => total + (order.totalAmount || 0), 0)}</div>
                      <div className="stat-label">Total Spent</div>
                    </div>
                    <div className="customer-stat-item">
                      <div className="stat-number">{selectedCustomer.role === 'admin' ? 'Admin' : 'Gold'}</div>
                      <div className="stat-label">Status</div>
                    </div>
                  </div>
                </div>
                
                <div className="customer-orders-section">
                  <h4><i className="fas fa-shopping-bag"></i> Recent Orders</h4>
                  <div className="customer-orders-list">
                    {customerOrders.slice(0, 5).map(order => (
                      <div key={order._id} className="customer-order-item">
                        <div className="order-info">
                          <span className="order-id">#{order.orderId}</span>
                          <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="order-amount">₹{order.totalAmount}</div>
                        <div className="order-status">
                          <span className={`status-badge ${order.status}`}>{order.status}</span>
                        </div>
                      </div>
                    ))}
                    {customerOrders.length === 0 && (
                      <p className="no-orders">No orders found for this customer</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;