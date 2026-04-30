import React from 'react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/reading-habit-hero.jpg';

const Home = () => {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-icon">📖</span>
            <span>Reading Habit</span>
          </div>
          <h1>Track Your Reading Journey</h1>
          <p>Organize your books, capture insights, and watch your progress grow. Transform the way you read forever.</p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">
              Sign In
            </Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="stat-number">📖</span>
              <span className="stat-label">Organize Books</span>
            </div>
            <div className="hero-stat">
              <span className="stat-number">📝</span>
              <span className="stat-label">Capture Notes</span>
            </div>
            <div className="hero-stat">
              <span className="stat-number">📊</span>
              <span className="stat-label">Track Progress</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-wrap">
            <img
              src={heroImage}
              alt="Open books arranged on a library table"
              className="hero-image"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <h2>Everything You Need to Become a Better Reader</h2>
        <p className="features-subtitle">Powerful features designed for book lovers</p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3>Book Library</h3>
            <p>Keep all your books in one place. Track what you're reading, want to read, and have completed.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Progress Tracking</h3>
            <p>Watch your reading progress with beautiful visualizations. Set goals and achieve them!</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Notes & Quotes</h3>
            <p>Capture your favorite quotes, insights, and ideas. Never lose a brilliant thought again.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⏱️</div>
            <h3>Reading Sessions</h3>
            <p>Log your reading time and see exactly how much you're reading each day.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Analytics</h3>
            <p>Beautiful charts and stats help you understand your reading habits.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Goals</h3>
            <p>Set reading goals and track your journey to becoming a better reader.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials">
        <h2>What Readers Say</h2>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-avatar">👩‍💼</div>
            <p>"This system transformed how I read. I finally finished all my books and remember what I learned!"</p>
            <div className="testimonial-author">- Sarah J.</div>
          </div>
          <div className="testimonial-card">
            <div className="testimonial-avatar">👨‍💻</div>
            <p>"Beautiful design and so easy to use. My reading habit has improved dramatically."</p>
            <div className="testimonial-author">- Mike T.</div>
          </div>
          <div className="testimonial-card">
            <div className="testimonial-avatar">👩‍🏫</div>
            <p>"I love the note-taking feature. It helps me remember all the key insights from books."</p>
            <div className="testimonial-author">- Emily R.</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <h2>Start Your Reading Journey Today</h2>
        <p>Join thousands of readers who are improving their reading habits.</p>
        <Link to="/register" className="btn btn-primary btn-lg">
          Create Free Account
        </Link>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>📖 Reading Habit</h3>
            <p>Your reading companion</p>
          </div>
          <div className="footer-links">
            <Link to="/about">About</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Reading Habit. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
