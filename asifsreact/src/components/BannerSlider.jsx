import React, { useState, useEffect } from 'react';

const BannerSlider = ({ setCurrentPage }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Banner slide data
  const slides = [
    {
      id: 1,
      image: '/images/banner.jpg',
      heading: 'Fresh Groceries in 10 Minutes',
      subtext: 'Get your daily essentials delivered super fast to your doorstep',
      cta: 'Shop Now'
    },
    {
      id: 2,
      image: '/images/banner2.jpg',
      heading: 'Premium Quality Products',
      subtext: 'Farm fresh vegetables and organic products at best prices',
      cta: 'Explore'
    },
    {
      id: 3,
      image: '/images/banner3.jpg',
      heading: 'Special Weekend Offers',
      subtext: 'Up to 50% off on selected items. Limited time deals',
      cta: 'View Offers'
    },
    {
      id: 4,
      image: '/images/banner4.jpg',
      heading: 'Free Delivery Available',
      subtext: 'No delivery charges on orders above ₹299. Order now!',
      cta: 'Order Now'
    }
  ];

  // Auto-slide functionality
  useEffect(() => {
    if (!isHovered) {
      const interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isHovered, slides.length]);

  // Navigation functions
  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div 
      className="banner-slider"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides Container */}
      <div className="slides-container">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`slide ${index === currentSlide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="slide-overlay"></div>
            <div className="slide-content">
              <h2>{slide.heading}</h2>
              <p>{slide.subtext}</p>
              <button 
                className="cta-button"
                onClick={() => setCurrentPage('products')}
              >
                {slide.cta}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button className="nav-arrow prev" onClick={prevSlide}>
        <i className="fas fa-chevron-left"></i>
      </button>
      <button className="nav-arrow next" onClick={nextSlide}>
        <i className="fas fa-chevron-right"></i>
      </button>

      {/* Indicator Dots */}
      <div className="indicators">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`indicator ${index === currentSlide ? 'active' : ''}`}
            onClick={() => goToSlide(index)}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default BannerSlider;