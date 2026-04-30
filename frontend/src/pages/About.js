import React from 'react';
import { Link } from 'react-router-dom';
import builderPhoto from '../mtpicture.jpeg';

const About = () => {
  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <div className="about-hero-content">
          <h1>About Reading Habit</h1>
          <p>Empowering readers to organize, track, and grow</p>
        </div>
      </section>

      {/* Mission */}
      <section className="about-section">
        <div className="about-container">
          <div className="about-card mission-card">
            <div className="about-icon">🎯</div>
            <h2>Our Mission</h2>
            <p>
              Reading Habit was created with a simple mission: 
              help readers organize their reading activities, track progress, and capture 
              important notes or quotes. We believe that everyone can become a better reader 
              with the right tools and habits.
            </p>
            <p>
              Our system encourages consistent reading habits, helps users retain knowledge, 
              and creates a personal archive of their reading journey.
            </p>
          </div>
        </div>
      </section>

      {/* Builder */}
      <section className="about-section builder-section">
        <div className="builder-profile">
          <div className="builder-photo-wrap">
            <img
              src={builderPhoto}
              alt="Asiya Ibrahim Ismail"
              className="builder-photo"
            />
          </div>
          <div className="builder-content">
            <span className="builder-label">System Builder</span>
            <h2>Asiya Ibrahim Ismail</h2>
            <p>
              I am the developer who built Reading Habit, a system designed to help readers
              organize books, track progress, and build stronger reading habits.
            </p>
            <p>
              I am a student at Jazeera University, and this project reflects my interest in
              creating useful digital tools for learning and personal growth.
            </p>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="about-section features-section">
        <h2>What We Offer</h2>
        <div className="about-features-grid">
          <div className="about-feature">
            <span className="feature-emoji">📚</span>
            <h3>Book Management</h3>
            <p>Organize your entire library with ease. Add, edit, search, and filter books by status, genre, or rating.</p>
          </div>
          <div className="about-feature">
            <span className="feature-emoji">📊</span>
            <h3>Progress Tracking</h3>
            <p>Track your reading progress automatically. Visual progress bars show how far you've come in each book.</p>
          </div>
          <div className="about-feature">
            <span className="feature-emoji">📝</span>
            <h3>Notes & Quotes</h3>
            <p>Capture insights, favorite quotes, summaries, and ideas. Organize them by book for easy reference.</p>
          </div>
          <div className="about-feature">
            <span className="feature-emoji">⏱️</span>
            <h3>Reading Sessions</h3>
            <p>Log your reading time and pages. Understand exactly how much time you spend reading.</p>
          </div>
          <div className="about-feature">
            <span className="feature-emoji">📈</span>
            <h3>Analytics</h3>
            <p>Beautiful charts show your reading patterns. Track monthly and yearly progress.</p>
          </div>
          <div className="about-feature">
            <span className="feature-emoji">🔐</span>
            <h3>Secure & Private</h3>
            <p>Your data is yours alone. JWT authentication keeps your reading journey private.</p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="about-section tech-section">
        <h2>Built With Modern Technology</h2>
        <div className="tech-grid">
          <div className="tech-item">
            <div className="tech-logo">⚛️</div>
            <h3>React.js</h3>
            <p>Fast, interactive frontend</p>
          </div>
          <div className="tech-item">
            <div className="tech-logo">🟢</div>
            <h3>Node.js</h3>
            <p>Powerful backend server</p>
          </div>
          <div className="tech-item">
            <div className="tech-logo">🗄️</div>
            <h3>MySQL</h3>
            <p>Reliable database</p>
          </div>
          <div className="tech-item">
            <div className="tech-logo">🔑</div>
            <h3>JWT Auth</h3>
            <p>Secure authentication</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="about-cta">
        <h2>Ready to Start Your Reading Journey?</h2>
        <p>Join thousands of readers who are already using Reading Habit.</p>
        <div className="cta-buttons">
          <Link to="/register" className="btn btn-primary">Create Free Account</Link>
          <Link to="/login" className="btn btn-secondary">Sign In</Link>
        </div>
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

export default About;
