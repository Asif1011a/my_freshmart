import React, { useState } from 'react';
import { feedbackAPI, getStoredUser } from '../services/api';

const FeedbackForm = ({ setCurrentPage, showNotification }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      alert('Please provide a rating');
      return;
    }
    
    try {
      const user = getStoredUser();
      const feedbackData = {
        customerName: user?.name || 'Anonymous',
        email: user?.email || 'anonymous@example.com',
        rating,
        feedback,
        category: 'general',
        orderId: 'FM' + Date.now().toString().slice(-6)
      };
      
      console.log('Submitting feedback:', feedbackData);
      const result = await feedbackAPI.create(feedbackData);
      console.log('Feedback submitted successfully:', result);
      setSubmitted(true);
      
      setTimeout(() => {
        setCurrentPage('home');
      }, 2000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="feedback-page">
        <div className="feedback-container">
          <div className="feedback-success">
            <div className="success-icon">
              <i className="fas fa-check-circle"></i>
            </div>
            <h2>Thank You!</h2>
            <p>Your feedback has been submitted successfully.</p>
            <div className="success-animation">
              <div className="confetti"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-page">
      <div className="feedback-container">
        <div className="feedback-header">
          <div className="feedback-logo">
            <i className="fas fa-leaf"></i>
            <span>FreshMart</span>
          </div>
          <h1>Rate Your Experience</h1>
          <p>Help us improve our service by sharing your feedback</p>
        </div>

        <form onSubmit={handleSubmit} className="feedback-form">
          <div className="rating-section">
            <h3>How was your experience?</h3>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star ${rating >= star ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                >
                  <i className="fas fa-star"></i>
                </button>
              ))}
            </div>
            <div className="rating-text">
              {rating === 0 && <span>Please rate your experience</span>}
              {rating === 1 && <span>😞 Poor</span>}
              {rating === 2 && <span>😐 Fair</span>}
              {rating === 3 && <span>🙂 Good</span>}
              {rating === 4 && <span>😊 Very Good</span>}
              {rating === 5 && <span>🤩 Excellent</span>}
            </div>
          </div>

          <div className="feedback-section">
            <h3>Tell us more (Optional)</h3>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Share your thoughts about our service, delivery, product quality, or anything else..."
              rows="4"
            />
          </div>

          <div className="quick-feedback">
            <h3>Quick Feedback</h3>
            <div className="quick-options">
              <button type="button" className="quick-btn">Fast Delivery 🚚</button>
              <button type="button" className="quick-btn">Fresh Products 🥬</button>
              <button type="button" className="quick-btn">Great Service 👍</button>
              <button type="button" className="quick-btn">Good Packaging 📦</button>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-btn" disabled={rating === 0}>
              <i className="fas fa-paper-plane"></i>
              Submit Feedback
            </button>
            <button type="button" className="skip-btn" onClick={() => setCurrentPage('home')}>
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;