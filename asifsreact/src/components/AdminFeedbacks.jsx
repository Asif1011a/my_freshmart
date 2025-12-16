import React, { useState, useEffect } from 'react';
import AdminNav from './AdminNav';
import { feedbackAPI } from '../services/api';

const AdminFeedbacks = ({ showNotification, currentPage, setCurrentPage, handleLogout, user }) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [filterRating, setFilterRating] = useState('all');
  const [loading, setLoading] = useState(true);

  // Load real feedback data
  useEffect(() => {
    const loadFeedbacks = async () => {
      try {
        setLoading(true);
        const data = await feedbackAPI.getAll();
        console.log('Raw feedback data:', data);
        
        const mappedFeedbacks = data.map(feedback => ({
          ...feedback,
          id: feedback._id || feedback.id,
          date: new Date(feedback.createdAt || feedback.date || Date.now())
        }));
        
        console.log('Mapped feedbacks:', mappedFeedbacks);
        setFeedbacks(mappedFeedbacks);
      } catch (error) {
        console.error('Error loading feedbacks:', error);
        showNotification('Failed to load feedbacks');
      } finally {
        setLoading(false);
      }
    };
    loadFeedbacks();
  }, []);

  // Manual refresh function
  const refreshFeedbacks = async () => {
    try {
      const data = await feedbackAPI.getAll();
      const mappedFeedbacks = data.map(feedback => ({
        ...feedback,
        id: feedback._id || feedback.id,
        date: new Date(feedback.createdAt || feedback.date || Date.now())
      }));
      setFeedbacks(mappedFeedbacks);
      return mappedFeedbacks.length;
    } catch (error) {
      console.error('Error refreshing feedbacks:', error);
      throw error;
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => 
    filterRating === 'all' || feedback.rating.toString() === filterRating
  );

  const getAverageRating = () => {
    if (feedbacks.length === 0) return 0;
    const total = feedbacks.reduce((sum, feedback) => sum + feedback.rating, 0);
    return (total / feedbacks.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    feedbacks.forEach(feedback => {
      distribution[feedback.rating]++;
    });
    return distribution;
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <i key={i} className={`fas fa-star ${i < rating ? 'active' : ''}`}></i>
    ));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'new': return '#e53e3e';
      case 'reviewed': return '#d69e2e';
      case 'resolved': return '#38a169';
      default: return '#718096';
    }
  };

  return (
    <div className="admin-page">
      <AdminNav 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        handleLogout={handleLogout} 
        user={user} 
      />
      
      <div className="admin-content">
        <div className="admin-header">
          <h1><i className="fas fa-comments"></i> Customer Feedbacks</h1>
          <p>Monitor customer satisfaction and feedback</p>
        </div>

        <div className="feedback-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-star"></i>
            </div>
            <div className="stat-info">
              <h3>{getAverageRating()}</h3>
              <p>Average Rating</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-comments"></i>
            </div>
            <div className="stat-info">
              <h3>{feedbacks.length}</h3>
              <p>Total Feedbacks</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-thumbs-up"></i>
            </div>
            <div className="stat-info">
              <h3>{feedbacks.filter(f => f.rating >= 4).length}</h3>
              <p>Positive Reviews</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-exclamation-circle"></i>
            </div>
            <div className="stat-info">
              <h3>{feedbacks.filter(f => f.status === 'new').length}</h3>
              <p>New Feedbacks</p>
            </div>
          </div>
        </div>

        <div className="feedback-filters">
          <div className="filter-group">
            <label>Filter by Rating:</label>
            <select value={filterRating} onChange={(e) => setFilterRating(e.target.value)}>
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
          <button 
            className="btn btn-primary"
            onClick={async () => {
              try {
                setLoading(true);
                const count = await refreshFeedbacks();
                showNotification(`Loaded ${count} feedbacks`);
              } catch (error) {
                showNotification('Failed to refresh feedbacks');
              } finally {
                setLoading(false);
              }
            }}
          >
            <i className="fas fa-sync-alt"></i> Refresh
          </button>
          <button 
            className="btn btn-success"
            onClick={async () => {
              try {
                setLoading(true);
                const googleFeedbacks = await feedbackAPI.getGoogleFormResponses();
                console.log('Google Forms responses:', googleFeedbacks);
                
                if (googleFeedbacks.length === 0) {
                  showNotification('No Google Form responses found yet.');
                  return;
                }
                
                // Merge with existing feedbacks
                const existingFeedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
                const allFeedbacks = [...googleFeedbacks, ...existingFeedbacks];
                
                // Remove duplicates based on email and timestamp
                const uniqueFeedbacks = allFeedbacks.filter((feedback, index, self) => 
                  index === self.findIndex(f => f.email === feedback.email && f.createdAt === feedback.createdAt)
                );
                
                localStorage.setItem('feedbacks', JSON.stringify(uniqueFeedbacks));
                setFeedbacks(uniqueFeedbacks);
                
                showNotification(`Synced ${googleFeedbacks.length} Google Forms responses!`);
              } catch (error) {
                console.error('Sync error:', error);
                showNotification(`Error: ${error.message}`);
              } finally {
                setLoading(false);
              }
            }}
          >
            <i className="fas fa-cloud-download-alt"></i> Sync Google Forms
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              const feedbackData = prompt('Enter feedback data (format: Name,Email,Rating,Feedback):\nExample: John Doe,john@email.com,5,Great service!');
              
              if (feedbackData) {
                const parts = feedbackData.split(',');
                if (parts.length >= 4) {
                  const newFeedback = {
                    _id: Date.now().toString(),
                    id: Date.now().toString(),
                    customerName: parts[0].trim(),
                    email: parts[1].trim(),
                    rating: parseInt(parts[2].trim()) || 5,
                    feedback: parts.slice(3).join(',').trim(),
                    category: 'manual',
                    date: new Date(),
                    createdAt: new Date().toISOString(),
                    orderId: 'MAN' + Date.now().toString().slice(-6),
                    status: 'new',
                    source: 'manual_entry'
                  };
                  
                  const existingFeedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
                  existingFeedbacks.unshift(newFeedback);
                  localStorage.setItem('feedbacks', JSON.stringify(existingFeedbacks));
                  setFeedbacks(existingFeedbacks);
                  
                  showNotification('Feedback added manually!');
                } else {
                  alert('Invalid format. Please use: Name,Email,Rating,Feedback');
                }
              }
            }}
          >
            <i className="fas fa-plus"></i> Add Manual Feedback
          </button>

        </div>

        {loading ? (
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Loading feedbacks...</p>
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-comments"></i>
            </div>
            <h3>No feedbacks yet</h3>
            <p>Customer feedbacks will appear here when submitted</p>
          </div>
        ) : (
          <div className="feedback-list">
            {filteredFeedbacks.map(feedback => (
            <div key={feedback.id} className="feedback-card">
              <div className="feedback-header">
                <div className="customer-info">
                  <div className="customer-avatar">
                    <i className="fas fa-user-circle"></i>
                  </div>
                  <div className="customer-details">
                    <h4>{feedback.customerName}</h4>
                    <p>{feedback.email}</p>
                    <span className="order-id">Order: #{feedback.orderId}</span>
                  </div>
                </div>
                <div className="feedback-meta">
                  <div className="rating">
                    {renderStars(feedback.rating)}
                    <span>({feedback.rating}/5)</span>
                  </div>
                  <div className="date">{feedback.date.toLocaleDateString()}</div>
                  <span 
                    className="status-badge" 
                    style={{backgroundColor: getStatusColor(feedback.status)}}
                  >
                    {feedback.status}
                  </span>
                </div>
              </div>
              
              <div className="feedback-content">
                <p>{feedback.feedback}</p>
                <div className="feedback-category">
                  <i className="fas fa-tag"></i>
                  <span>{feedback.category}</span>
                </div>
              </div>
              
              <div className="feedback-actions">
                <button 
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    setSelectedFeedback(feedback);
                    setShowDetails(true);
                  }}
                >
                  <i className="fas fa-eye"></i> View Details
                </button>
                <button className="btn btn-sm btn-secondary">
                  <i className="fas fa-reply"></i> Reply
                </button>
                {feedback.status === 'new' && (
                  <button 
                    className="btn btn-sm btn-success"
                    onClick={async () => {
                      try {
                        await feedbackAPI.updateStatus(feedback.id, 'reviewed');
                        setFeedbacks(feedbacks.map(f => 
                          f.id === feedback.id ? {...f, status: 'reviewed'} : f
                        ));
                        showNotification('Feedback marked as reviewed');
                      } catch (error) {
                        showNotification('Failed to update feedback status');
                      }
                    }}
                  >
                    <i className="fas fa-check"></i> Mark Reviewed
                  </button>
                )}
              </div>
            </div>
          ))}
          </div>
        )}
      </div>

      {showDetails && selectedFeedback && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3><i className="fas fa-comment-dots"></i> Feedback Details</h3>
              <button className="close-btn" onClick={() => setShowDetails(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="feedback-detail">
                <div className="detail-section">
                  <h4>Customer Information</h4>
                  <p><strong>Email:</strong> {selectedFeedback.email}</p>
                  <p><strong>Visit Date:</strong> {selectedFeedback.visitDate || 'Not provided'}</p>
                  <p><strong>Submission Date:</strong> {selectedFeedback.date.toLocaleDateString()}</p>
                  <p><strong>Shopping Frequency:</strong> {selectedFeedback.shoppingFrequency || 'Not provided'}</p>
                </div>
                
                <div className="detail-section">
                  <h4>Overall Satisfaction</h4>
                  <div className="rating-display">
                    {renderStars(selectedFeedback.rating)}
                    <span>({selectedFeedback.rating}/5)</span>
                  </div>
                </div>
                
                <div className="detail-section">
                  <h4>Detailed Ratings</h4>
                  <p><strong>Quality of Fresh Produce:</strong> {selectedFeedback.qualityRating || 'Not rated'}</p>
                  <p><strong>Product Availability:</strong> {selectedFeedback.availabilityRating || 'Not rated'}</p>
                  <p><strong>Cleanliness:</strong> {selectedFeedback.cleanlinessRating || 'Not rated'}</p>
                  <p><strong>Staff Friendliness:</strong> {selectedFeedback.staffRating || 'Not rated'}</p>
                  <p><strong>Checkout/Delivery Speed:</strong> {selectedFeedback.checkoutRating || 'Not rated'}</p>
                </div>
                
                <div className="detail-section">
                  <h4>Feedback & Suggestions</h4>
                  <div className="feedback-text">
                    <p>{selectedFeedback.feedback}</p>
                  </div>
                  <p><strong>Products Purchased:</strong> {selectedFeedback.productsPurchased || 'Not specified'}</p>
                  <p><strong>Would Recommend:</strong> {selectedFeedback.wouldRecommend || 'Not specified'}</p>
                  <p><strong>Status:</strong> 
                    <span 
                      className="status-badge" 
                      style={{backgroundColor: getStatusColor(selectedFeedback.status), marginLeft: '8px'}}
                    >
                      {selectedFeedback.status}
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowDetails(false)}>Close</button>
              <button className="btn btn-primary">Send Reply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFeedbacks;