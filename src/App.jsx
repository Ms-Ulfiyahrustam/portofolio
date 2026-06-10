import React, { useState, useEffect, useRef } from 'react';
import { Navbar, Nav, Container, Row, Col, Form } from 'react-bootstrap';

export default function App() {
  // Navigation states
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState('home');
  const [expanded, setExpanded] = useState(false); // Mobile collapse toggle

  // Contact Form States
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState({ show: false, type: '', message: '' });

  // Refs for canvas and scroll reveal
  const canvasRef = useRef(null);

  // 1. Galaxy Canvas Particle System
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    const numberOfParticles = window.innerWidth < 768 ? 60 : 120;

    const mouse = {
      x: null,
      y: null,
      radius: 120
    };

    const handleMouseMove = (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleResize = () => {
      setCanvasSize();
      initParticles();
    };

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2.5 + 0.5;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * 0.4 - 0.2;
        
        const colors = ['#7C3AED', '#00D4FF', '#FACC15', '#EC4899', '#F8FAFC'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.alpha = Math.random() * 0.5 + 0.3;
        this.alphaDirection = Math.random() > 0.5 ? 0.005 : -0.005;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.alpha;
        ctx.fill();
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        this.alpha += this.alphaDirection;
        if (this.alpha >= 0.8 || this.alpha <= 0.2) {
          this.alphaDirection = -this.alphaDirection;
        }

        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        if (mouse.x !== null && mouse.y !== null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            const directionX = dx / distance;
            const directionY = dy / distance;
            
            this.x -= directionX * force * 1.5;
            this.y -= directionY * force * 1.5;
          }
        }
      }
    }

    const initParticles = () => {
      particlesArray = [];
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
      }
    };

    const drawNetworkLines = () => {
      let maxDistance = 100;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            let alpha = (1 - (distance / maxDistance)) * 0.12;
            ctx.strokeStyle = '#00D4FF';
            ctx.lineWidth = 0.5;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    };

    let animationFrameId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      drawNetworkLines();
      animationFrameId = requestAnimationFrame(animate);
    };

    setCanvasSize();
    initParticles();
    animate();

    // Cleanup events on unmount
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // 2. Scrollspy & Sticky Navbar
  useEffect(() => {
    const handleScroll = () => {
      // Navbar scroll backdrop
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Scrollspy active tab detection
      const sections = document.querySelectorAll('section');
      let currentSectionId = '';
      
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= (sectionTop - 150)) {
          currentSectionId = section.getAttribute('id');
        }
      });

      if (currentSectionId) {
        setActiveLink(currentSectionId);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 3. Scroll Reveal Animation
  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

    return () => {
      revealElements.forEach(element => revealObserver.unobserve(element));
    };
  }, []);

  // 4. Contact Form Handler
  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    // Trigger loading state
    setFormStatus({
      show: true,
      type: 'pending',
      message: 'Establishing communications tunnel...'
    });

    setTimeout(() => {
      if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
        setFormStatus({
          show: true,
          type: 'error',
          message: 'Transmission failed: All fields must be populated.'
        });
        return;
      }

      // Simulating success
      setFormStatus({
        show: true,
        type: 'success',
        message: 'Communication established! Message successfully transmitted.'
      });
      
      setFormData({ name: '', email: '', message: '' });
    }, 1800);
  };

  return (
    <>
      {/* Background Canvas */}
      <canvas id="galaxy-canvas" ref={canvasRef}></canvas>
      <div class="cosmic-overlay"></div>
      <div class="grid-overlay"></div>

      {/* ==========================================
           NAVIGATION BAR
           ========================================== */}
      <Navbar 
        expand="md" 
        fixed="top" 
        className={isScrolled ? 'navbar scrolled' : 'navbar'}
        expanded={expanded}
      >
        <Container>
          <Navbar.Brand 
            href="#home" 
            className="nav-logo d-flex align-items-center"
            onClick={() => { setActiveLink('home'); setExpanded(false); }}
          >
            <div class="nav-logo-icon">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <polygon points="50,15 85,35 85,75 50,95 15,75 15,35" stroke="url(#logo-grad)" stroke-width="6" fill="none"/>
                <polygon points="50,15 50,95" stroke="url(#logo-grad)" stroke-width="2"/>
                <polygon points="15,35 85,75" stroke="url(#logo-grad)" stroke-width="2"/>
                <polygon points="85,35 15,75" stroke="url(#logo-grad)" stroke-width="2"/>
                <circle cx="50" cy="55" r="14" fill="url(#gold-grad)" />
                <circle cx="50" cy="55" r="22" stroke="var(--neon-cyan)" stroke-width="1.5" stroke-dasharray="4 4"/>
                <defs>
                  <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="var(--neon-purple)" />
                    <stop offset="100%" stop-color="var(--neon-cyan)" />
                  </linearGradient>
                  <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="var(--leo-gold)" />
                    <stop offset="100%" stop-color="#EAB308" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span>ASTRO.AI</span>
          </Navbar.Brand>

          <Navbar.Toggle 
            aria-controls="cosmic-navbar-nav" 
            onClick={() => setExpanded(prev => !prev)}
          />

          <Navbar.Collapse id="cosmic-navbar-nav" className="justify-content-end">
            <Nav onClick={() => setExpanded(false)}>
              <Nav.Link href="#home" className={activeLink === 'home' ? 'active' : ''}>Home</Nav.Link>
              <Nav.Link href="#about" className={activeLink === 'about' ? 'active' : ''}>About</Nav.Link>
              <Nav.Link href="#skills" className={activeLink === 'skills' ? 'active' : ''}>Skills</Nav.Link>
              <Nav.Link href="#projects" className={activeLink === 'projects' ? 'active' : ''}>Projects</Nav.Link>
              <Nav.Link href="#journey" className={activeLink === 'journey' ? 'active' : ''}>Journey</Nav.Link>
              <Nav.Link href="#tech" className={activeLink === 'tech' ? 'active' : ''}>Tech</Nav.Link>
              <Nav.Link href="#contact" className={activeLink === 'contact' ? 'active' : ''}>Contact</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* ==========================================
           HERO SECTION
           ========================================== */}
      <section className="hero" id="home">
        <Container>
          <Row className="align-items-center">
            <Col lg={7} className="hero-content reveal">
              <div className="hero-badge-wrap mb-3">
                <span className="badge-cosmic badge-cosmic-gold">AI Engineer • Developer • ML Explorer • Data Thinker</span>
              </div>
              <h1 className="hero-title">
                <span className="hero-title-main">AI Engineer</span>
                <span className="text-gradient">Building Intelligent Systems</span>
              </h1>
              <p className="hero-subtitle">
                Exploring AI, Machine Learning, Data Science, and Development to create useful, scalable, and human-centered technology.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <a href="#projects" className="btn-cosmic-primary text-decoration-none">
                  <span>View Projects</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </a>
                <a href="#contact" className="btn-cosmic-outline text-decoration-none">
                  <span>Contact Me</span>
                </a>
              </div>
            </Col>

            <Col lg={5} className="hero-visual reveal">
              <div className="hero-graphic-container">
                <div className="hero-glow-back"></div>
                <div className="blockchain-orbit orbit-1"></div>
                <div className="blockchain-orbit orbit-2"></div>
                
                {/* Connecting Node Graph */}
                <svg className="hero-network-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <polygon points="200,50 330,125 330,275 200,350 70,275 70,125" stroke="rgba(0, 212, 255, 0.3)" stroke-width="2" stroke-dasharray="5 5"/>
                  <polygon points="200,100 286,150 286,250 200,300 114,250 114,150" stroke="rgba(124, 58, 237, 0.2)" stroke-width="1.5"/>
                  
                  <line x1="200" y1="50" x2="200" y2="100" stroke="var(--neon-cyan)" stroke-width="1.5"/>
                  <line x1="330" y1="125" x2="286" y2="150" stroke="var(--neon-cyan)" stroke-width="1.5"/>
                  <line x1="330" y1="275" x2="286" y2="250" stroke="var(--neon-cyan)" stroke-width="1.5"/>
                  <line x1="200" y1="350" x2="200" y2="300" stroke="var(--neon-cyan)" stroke-width="1.5"/>
                  <line x1="70" y1="275" x2="114" y2="250" stroke="var(--neon-cyan)" stroke-width="1.5"/>
                  <line x1="70" y1="125" x2="114" y2="150" stroke="var(--neon-cyan)" stroke-width="1.5"/>

                  <g>
                    <circle cx="200" cy="200" r="10" fill="var(--leo-gold)" filter="drop-shadow(0 0 8px var(--leo-gold))"/>
                    <circle cx="160" cy="150" r="6" fill="var(--neon-cyan)"/>
                    <circle cx="240" cy="150" r="6" fill="var(--neon-purple)"/>
                    <circle cx="150" cy="220" r="6" fill="var(--neon-pink)"/>
                    <circle cx="250" cy="220" r="6" fill="var(--neon-cyan)"/>
                    <circle cx="200" cy="260" r="6" fill="var(--neon-purple)"/>

                    <line x1="200" y1="200" x2="160" y2="150" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
                    <line x1="200" y1="200" x2="240" y2="150" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
                    <line x1="200" y1="200" x2="150" y2="220" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
                    <line x1="200" y1="200" x2="250" y2="220" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
                    <line x1="200" y1="200" x2="200" y2="260" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
                    
                    <line x1="160" y1="150" x2="240" y2="150" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
                    <line x1="240" y1="150" x2="250" y2="220" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
                    <line x1="250" y1="220" x2="200" y2="260" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
                    <line x1="200" y1="260" x2="150" y2="220" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
                    <line x1="150" y1="220" x2="160" y2="150" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>
                  </g>
                </svg>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ==========================================
           ABOUT SECTION
           ========================================== */}
      <section className="section title-glow-gold" id="about">
        <Container>
          <div className="section-header text-center reveal">
            <h2 className="section-title">About Me</h2>
          </div>

          <Row className="align-items-center mt-5">
            <Col lg={6} className="about-visual reveal mb-4 mb-lg-0">
              <div className="constellation-wrapper">
                <svg className="constellation-svg" viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="60" y1="80" x2="130" y2="100" stroke="rgba(0, 212, 255, 0.4)" stroke-width="1"/>
                  <line x1="130" y1="100" x2="200" y2="70" stroke="rgba(0, 212, 255, 0.4)" stroke-width="1"/>
                  <line x1="200" y1="70" x2="240" y2="140" stroke="rgba(255, 250, 240, 0.3)" stroke-width="1"/>
                  <line x1="240" y1="140" x2="190" y2="210" stroke="rgba(250, 204, 21, 0.4)" stroke-width="1"/>
                  <line x1="190" y1="210" x2="120" y2="200" stroke="rgba(250, 204, 21, 0.4)" stroke-width="1"/>
                  <line x1="120" y1="200" x2="60" y2="80" stroke="rgba(124, 58, 237, 0.3)" stroke-width="1"/>
                  <line x1="130" y1="100" x2="120" y2="200" stroke="rgba(124, 58, 237, 0.3)" stroke-width="1"/>
                  
                  <circle className="constellation-star" cx="60" cy="80" r="5" fill="#fff" filter="drop-shadow(0 0 6px #fff)"/>
                  <circle className="constellation-star-delayed" cx="130" cy="100" r="4" fill="var(--neon-cyan)" filter="drop-shadow(0 0 6px var(--neon-cyan))"/>
                  <circle className="constellation-star" cx="200" cy="70" r="6" fill="var(--leo-gold)" filter="drop-shadow(0 0 8px var(--leo-gold))"/>
                  <circle className="constellation-star-delayed" cx="240" cy="140" r="3" fill="#fff" filter="drop-shadow(0 0 4px #fff)"/>
                  <circle className="constellation-star" cx="190" cy="210" r="5" fill="var(--neon-cyan)" filter="drop-shadow(0 0 6px var(--neon-cyan))"/>
                  <circle className="constellation-star-delayed" cx="120" cy="200" r="6" fill="var(--leo-gold)" filter="drop-shadow(0 0 8px var(--leo-gold))"/>
                  
                  <circle cx="150" cy="150" r="120" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
                  <line x1="150" y1="10" x2="150" y2="290" stroke="rgba(255,255,255,0.02)" stroke-width="1"/>
                  <line x1="10" y1="150" x2="290" y2="150" stroke="rgba(255,255,255,0.02)" stroke-width="1"/>
                </svg>
              </div>
            </Col>

            <Col lg={6} className="reveal">
              <div className="glass-card about-desc-card card-gold">
                <p className="about-desc-text">
                  Hello, I am an aspiring <strong>AI Engineer</strong>. I dedicate my journey to understanding foundational AI principles, programming systems, and experimenting with state-of-the-art models. I love diving deep into technical documentation to turn abstract algorithms into practical, human-centered applications.
                </p>
                <p className="about-desc-text">
                  Believing in continuous learning, I shape my work with <strong>precision</strong> (inspired by the analytical clarity of Virgo) and build solutions with <strong>courageous vision</strong> (inspired by the bold confidence of Leo). My goal is to bridge the gap between complex data and elegant software systems.
                </p>

                <Row className="mt-4 pt-2">
                  <Col sm={6} className="mb-3">
                    <span className="about-meta-label">Primary Role</span>
                    <span className="about-meta-val">AI Engineer</span>
                  </Col>
                  <Col sm={6} className="mb-3">
                    <span className="about-meta-label">Focus Area</span>
                    <span className="about-meta-val">LLM & Data Analytics</span>
                  </Col>
                  <Col sm={6} className="mb-3 mb-sm-0">
                    <span className="about-meta-label">Philosophies</span>
                    <span className="about-meta-val text-gold">Solar Light & Precision</span>
                  </Col>
                  <Col sm={6}>
                    <span className="about-meta-label">Location</span>
                    <span className="about-meta-val">Earth Node</span>
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ==========================================
           CORE SKILLS SECTION
           ========================================== */}
      <section className="section" id="skills">
        <Container>
          <div className="section-header text-center reveal">
            <h2 class="section-title">Core Skills</h2>
          </div>

          <Row className="mt-5 g-4 align-items-stretch">
            <Col lg={4} className="reveal">
              <div className="glass-card skills-intro-card">
                <div className="skills-intro-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
                    <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
                    <line x1="6" y1="6" x2="6.01" y2="6"></line>
                    <line x1="6" y1="18" x2="6.01" y2="18"></line>
                  </svg>
                </div>
                <h3 className="skills-intro-title">AI Engineering</h3>
                <p className="skills-intro-desc mb-0">
                  Constructing end-to-end intelligent pipelines, applying robust models, and optimizing algorithms for maximum efficiency and utility.
                </p>
              </div>
            </Col>

            <Col lg={8} className="reveal">
              <Row className="g-3">
                {/* Skill 1 */}
                <Col md={6}>
                  <div className="glass-card skill-card">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="16 18 22 12 16 6"></polyline>
                        <polyline points="8 6 2 12 8 18"></polyline>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Software Dev</h3>
                      <p>Designing scalable code bases, modular architectures, and clean code.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 2 */}
                <Col md={6}>
                  <div className="glass-card skill-card gold-glow">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Machine Learning</h3>
                      <p>Training models, tuning hyper-parameters, and evaluating systems.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 3 */}
                <Col md={6}>
                  <div className="glass-card skill-card">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M18 20V10M12 20V4M6 20v-6"></path>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Data Science</h3>
                      <p>Extracting insights, statistical analysis, and predictive modeling.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 4 */}
                <Col md={6}>
                  <div className="glass-card skill-card gold-glow">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="16"></line>
                        <line x1="8" y1="12" x2="16" y2="12"></line>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Python</h3>
                      <p>Core programming language for developing models and scripts.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 5 */}
                <Col md={6}>
                  <div className="glass-card skill-card">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>API Integration</h3>
                      <p>Connecting LLMs and data streams to web services seamlessly.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 6 */}
                <Col md={6}>
                  <div className="glass-card skill-card gold-glow">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Model Evaluation</h3>
                      <p>Measuring performance metrics, bias, accuracy, and reliability.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 7 */}
                <Col md={6}>
                  <div className="glass-card skill-card">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polygon points="12 2 2 22 22 22"></polygon>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Data Preprocessing</h3>
                      <p>Cleaning raw datasets, handling missing values, and scaling.</p>
                    </div>
                  </div>
                </Col>

                {/* Skill 8 */}
                <Col md={6}>
                  <div className="glass-card skill-card gold-glow">
                    <div className="skill-card-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                      </svg>
                    </div>
                    <div className="skill-card-content">
                      <h3>Research & Docs</h3>
                      <p>Synthesizing paper findings and writing clean documentation.</p>
                    </div>
                  </div>
                </Col>
              </Row>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ==========================================
           PROJECTS SECTION
           ========================================== */}
      <section className="section title-glow-gold" id="projects">
        <Container>
          <div className="section-header text-center reveal">
            <h2 className="section-title">Featured Projects</h2>
          </div>

          <Row className="mt-5 g-4">
            {/* Project 1 */}
            <Col md={6} lg={4} xl={3} className="reveal">
              <div className="glass-card project-card">
                <div className="project-visual-mock">
                  <div className="project-grid-visual"></div>
                  <div className="project-abstract-shape">
                    <div className="project-abstract-inner">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12a10 10 0 0 1 10-10z"/>
                        <path d="M12 2v20M2 12h20"/>
                        <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="project-info-wrap">
                  <h3>AI Food Research</h3>
                  <p className="project-desc">
                    A data-driven AI research project for food commodity analysis using climate and statistical datasets.
                  </p>
                  <div className="project-tags">
                    <span className="project-tag">AI</span>
                    <span className="project-tag">Data</span>
                    <span className="project-tag">ML</span>
                    <span className="project-tag">Research</span>
                  </div>
                  <div className="project-links mt-auto">
                    <a href="#code" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                      <span>Code</span>
                    </a>
                    <a href="#demo" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"></path></svg>
                      <span>Demo</span>
                    </a>
                  </div>
                </div>
              </div>
            </Col>

            {/* Project 2 */}
            <Col md={6} lg={4} xl={3} className="reveal">
              <div className="glass-card project-card card-gold">
                <div className="project-visual-mock">
                  <div className="project-grid-visual"></div>
                  <div className="project-abstract-shape" style={{ borderColor: 'var(--leo-gold)' }}>
                    <div className="project-abstract-inner">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--leo-gold)" stroke-width="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="project-info-wrap">
                  <h3>RAG AI Assistant</h3>
                  <p className="project-desc">
                    An experimental retrieval-augmented generation assistant using API integration and document-based knowledge.
                  </p>
                  <div className="project-tags">
                    <span className="project-tag">RAG</span>
                    <span className="project-tag">LLM</span>
                    <span className="project-tag">API</span>
                    <span className="project-tag">Python</span>
                  </div>
                  <div className="project-links mt-auto">
                    <a href="#code" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                      <span>Code</span>
                    </a>
                    <a href="#demo" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"></path></svg>
                      <span>Demo</span>
                    </a>
                  </div>
                </div>
              </div>
            </Col>

            {/* Project 3 */}
            <Col md={6} lg={4} xl={3} className="reveal">
              <div className="glass-card project-card">
                <div className="project-visual-mock">
                  <div className="project-grid-visual"></div>
                  <div className="project-abstract-shape">
                    <div className="project-abstract-inner">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <line x1="9" y1="3" x2="9" y2="21"/>
                        <line x1="3" y1="9" x2="21" y2="9"/>
                        <circle cx="15" cy="15" r="2" fill="none" stroke="currentColor"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="project-info-wrap">
                  <h3>Data Dashboard</h3>
                  <p className="project-desc">
                    A dashboard concept for visualizing structured data, key metric trends, and model insights.
                  </p>
                  <div className="project-tags">
                    <span className="project-tag">Data</span>
                    <span className="project-tag">Analytics</span>
                    <span className="project-tag">Visuals</span>
                  </div>
                  <div className="project-links mt-auto">
                    <a href="#code" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                      <span>Code</span>
                    </a>
                    <a href="#demo" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"></path></svg>
                      <span>Demo</span>
                    </a>
                  </div>
                </div>
              </div>
            </Col>

            {/* Project 4 */}
            <Col md={6} lg={4} xl={3} className="reveal">
              <div className="glass-card project-card card-gold">
                <div className="project-visual-mock">
                  <div className="project-grid-visual"></div>
                  <div className="project-abstract-shape" style={{ borderColor: 'var(--leo-gold)' }}>
                    <div className="project-abstract-inner">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--leo-gold)" stroke-width="1.5">
                        <rect x="2" y="3" width="20" height="18" rx="2" ry="2"/>
                        <line x1="2" y1="9" x2="22" y2="9"/>
                        <circle cx="6" cy="6" r="1" fill="var(--leo-gold)"/>
                        <circle cx="10" cy="6" r="1" fill="var(--leo-gold)"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="project-info-wrap">
                  <h3>Portfolio System</h3>
                  <p className="project-desc">
                    A clean web portfolio built to present technical skills, projects, and learning progress.
                  </p>
                  <div className="project-tags">
                    <span className="project-tag">Web Dev</span>
                    <span className="project-tag">UI</span>
                    <span className="project-tag">Frontend</span>
                  </div>
                  <div className="project-links mt-auto">
                    <a href="#code" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                      <span>Code</span>
                    </a>
                    <a href="#demo" className="project-link">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"></path></svg>
                      <span>Demo</span>
                    </a>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ==========================================
           LEARNING JOURNEY SECTION
           ========================================== */}
      <section className="section" id="journey">
        <Container>
          <div className="section-header text-center reveal">
            <h2 className="section-title">Learning Journey</h2>
          </div>

          <div className="timeline-container mt-5">
            {/* Journey 1 */}
            <div className="timeline-item reveal">
              <div className="timeline-dot"></div>
              <div className="glass-card timeline-card">
                <span className="timeline-year">Phase 01</span>
                <h3>Computer Science Fundamentals</h3>
                <p>Mastering core principles of hardware, computation, networking, operating systems, and computer architecture.</p>
              </div>
            </div>

            {/* Journey 2 */}
            <div className="timeline-item reveal">
              <div className="timeline-dot"></div>
              <div className="glass-card timeline-card">
                <span className="timeline-year">Phase 02</span>
                <h3>Programming & Software Development</h3>
                <p>Building functional programs, learning object-oriented paradigms, version control (Git), and clean coding methodologies.</p>
              </div>
            </div>

            {/* Journey 3 */}
            <div className="timeline-item reveal">
              <div className="timeline-dot"></div>
              <div className="glass-card timeline-card">
                <span className="timeline-year">Phase 03</span>
                <h3>Data Structures & Algorithms</h3>
                <p>Analyzing algorithmic complexity, structuring complex data (trees, graphs), and optimization strategies.</p>
              </div>
            </div>

            {/* Journey 4 */}
            <div className="timeline-item reveal">
              <div className="timeline-dot"></div>
              <div className="glass-card timeline-card">
                <span className="timeline-year">Phase 04</span>
                <h3>Machine Learning</h3>
                <p>Diving into supervised & unsupervised learning, statistical model training, evaluation metrics, and regression models.</p>
              </div>
            </div>

            {/* Journey 5 */}
            <div className="timeline-item reveal">
              <div className="timeline-dot"></div>
              <div className="glass-card timeline-card">
                <span className="timeline-year">Phase 05</span>
                <h3>AI Engineering</h3>
                <p>Deploying Large Language Models, integrating neural systems, utilizing prompt structures, and orchestrating RAG systems.</p>
              </div>
            </div>

            {/* Journey 6 */}
            <div className="timeline-item reveal">
              <div className="timeline-dot"></div>
              <div className="glass-card timeline-card">
                <span className="timeline-year">Phase 06</span>
                <h3>Research, Documentation & Deployment</h3>
                <p>Conducting analysis on cutting-edge models, publishing results, writing rigorous docs, and deploying scalable endpoints.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ==========================================
           TECH STACK SECTION
           ========================================== */}
      <section className="section title-glow-gold" id="tech">
        <Container>
          <div className="section-header text-center reveal">
            <h2 className="section-title">Tech Stack</h2>
          </div>

          <Row className="mt-5 g-3 row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6">
            {/* Python */}
            <Col className="reveal">
              <div className="glass-card tech-card tech-gold">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm0 16a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-4-8a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"/>
                  </svg>
                </div>
                <span className="tech-name">Python</span>
              </div>
            </Col>

            {/* JS */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M3 3h18v18H3V3zm10 12h2.5c.83 0 1.5-.67 1.5-1.5v-1c0-.83-.67-1.5-1.5-1.5H13v4zm-5-1.5v.5c0 .55.45 1 1 1h1.5c.55 0 1-.45 1-1v-.5c0-.55-.45-1-1-1H9c-.55 0-1-.45-1-1v-.5c0-.55.45-1 1-1h1.5c.55 0 1 .45 1 1v.5"/>
                  </svg>
                </div>
                <span className="tech-name">JavaScript</span>
              </div>
            </Col>

            {/* HTML */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M5 3l1.5 15L12 21l5.5-3L19 3H5zM12 17l-3-1.5V13h4v2l-1 1zm3-6H9V8h6v3z"/>
                  </svg>
                </div>
                <span class="tech-name">HTML</span>
              </div>
            </Col>

            {/* CSS */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M5 3l1.5 15L12 21l5.5-3L19 3H5zM8 7h8v2H8V7zm0 4h8v5l-4 1.5L8 16v-5z"/>
                  </svg>
                </div>
                <span class="tech-name">CSS</span>
              </div>
            </Col>

            {/* SQL */}
            <Col className="reveal">
              <div className="glass-card tech-card tech-gold">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <ellipse cx="12" cy="5" rx="9" ry="3"/>
                    <path d="M3 5v6c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                    <path d="M3 11v6c0 1.66 4 3 9 3s9-1.34 9-3v-6"/>
                  </svg>
                </div>
                <span class="tech-name">SQL</span>
              </div>
            </Col>

            {/* Colab */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="8" cy="12" r="5"/>
                    <circle cx="16" cy="12" r="5"/>
                    <path d="M12 4v16"/>
                  </svg>
                </div>
                <span class="tech-name">Google Colab</span>
              </div>
            </Col>

            {/* GitHub */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                  </svg>
                </div>
                <span class="tech-name">GitHub</span>
              </div>
            </Col>

            {/* APIs */}
            <Col className="reveal">
              <div className="glass-card tech-card tech-gold">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="2" y="2" width="20" height="20" rx="4"/>
                    <circle cx="8" cy="8" r="2"/>
                    <circle cx="16" cy="16" r="2"/>
                    <line x1="10" y1="10" x2="14" y2="14"/>
                  </svg>
                </div>
                <span class="tech-name">APIs</span>
              </div>
            </Col>

            {/* Pandas */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M12 2L2 7l10 5 10-5-10-5zm0 10v10M2 17l10 5 10-5"/>
                  </svg>
                </div>
                <span class="tech-name">Pandas</span>
              </div>
            </Col>

            {/* NumPy */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M4 4h16v16H4V4zm4 4v8m8-8v8M8 12h8"/>
                  </svg>
                </div>
                <span class="tech-name">NumPy</span>
              </div>
            </Col>

            {/* Scikit */}
            <Col className="reveal">
              <div className="glass-card tech-card tech-gold">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <polygon points="12,2 22,8.5 22,21.5 12,15 2,21.5 2,8.5"/>
                  </svg>
                </div>
                <span class="tech-name">Scikit-learn</span>
              </div>
            </Col>

            {/* LLM */}
            <Col className="reveal">
              <div className="glass-card tech-card">
                <div className="tech-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10m0-20a15.3 15.3 0 0 0-4 10 15.3 15.3 0 0 0 4 10M2 12h20"/>
                  </svg>
                </div>
                <span class="tech-name">LLM Tools</span>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ==========================================
           CONTACT SECTION
           ========================================== */}
      <section className="section" id="contact">
        <Container>
          <div className="section-header text-center reveal">
            <h2 className="section-title">Let's Build Something Intelligent</h2>
          </div>

          <Row className="mt-5 g-5">
            <Col lg={5} className="reveal">
              <div className="contact-info-wrap">
                <div className="contact-info-header">
                  <h3>Get in Touch</h3>
                  <p>Feel free to reach out for collaboration opportunities, project experiments, or just a technical discussion about AI developments.</p>
                </div>

                <div className="d-flex flex-column gap-3">
                  {/* Email */}
                  <a href="mailto:ulfiyahrustamsy@gmail.com" className="glass-card contact-social-btn social-gold text-decoration-none">
                    <div className="contact-social-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                        <polyline points="22,6 12,13 2,6"/>
                      </svg>
                    </div>
                    <div className="contact-social-text">
                      <h4>Email</h4>
                      <p>ulfiyahrustamsy@gmail.com</p>
                    </div>
                  </a>

                  {/* GitHub */}
                  <a href="https://github.com/Ms-Ulfiyahrustam" target="_blank" rel="noreferrer" className="glass-card contact-social-btn text-decoration-none">
                    <div className="contact-social-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                      </svg>
                    </div>
                    <div className="contact-social-text">
                      <h4>GitHub</h4>
                      <p>github.com/Ms-Ulfiyahrustam</p>
                    </div>
                  </a>

                  {/* LinkedIn */}
                  <a href="https://www.linkedin.com/in/ulfiyah-r-syarbin-44b997313" target="_blank" rel="noreferrer" className="glass-card contact-social-btn social-gold text-decoration-none">
                    <div className="contact-social-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                        <rect x="2" y="9" width="4" height="12"/>
                        <circle cx="4" cy="4" r="2"/>
                      </svg>
                    </div>
                    <div className="contact-social-text">
                      <h4>LinkedIn</h4>
                      <p>linkedin.com/in/ulfiyah-r-syarbin-44b997313</p>
                    </div>
                  </a>

                  {/* Instagram */}
                  <a href="https://www.instagram.com/vl.fiya?igsh=bHhoN3Fwcnc1NGx4" target="_blank" rel="noreferrer" className="glass-card contact-social-btn text-decoration-none">
                    <div className="contact-social-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                      </svg>
                    </div>
                    <div className="contact-social-text">
                      <h4>Instagram</h4>
                      <p>@vl.fiya</p>
                    </div>
                  </a>
                </div>
              </div>
            </Col>

            <Col lg={7} className="reveal">
              <div className="glass-card contact-form-card">
                <Form onSubmit={handleFormSubmit}>
                  <Form.Group className="form-group mb-4" controlId="name">
                    <Form.Label className="form-label">Name</Form.Label>
                    <Form.Control 
                      type="text" 
                      placeholder="Your celestial designation..." 
                      value={formData.name} 
                      onChange={handleInputChange}
                      required 
                    />
                  </Form.Group>

                  <Form.Group className="form-group mb-4" controlId="email">
                    <Form.Label className="form-label">Email</Form.Label>
                    <Form.Control 
                      type="email" 
                      placeholder="Your communication portal..." 
                      value={formData.email} 
                      onChange={handleInputChange}
                      required 
                    />
                  </Form.Group>

                  <Form.Group className="form-group mb-4" controlId="message">
                    <Form.Label className="form-label">Message</Form.Label>
                    <Form.Control 
                      as="textarea" 
                      placeholder="Describe the intelligent systems we shall build..." 
                      value={formData.message} 
                      onChange={handleInputChange}
                      required 
                    />
                  </Form.Group>

                  <button type="submit" className="btn-cosmic-primary w-100 justify-content-center">
                    <span>Transmit Message</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                  </button>

                  {formStatus.show && (
                    <div className={`form-status mt-3 text-${formStatus.type === 'success' ? 'success' : formStatus.type === 'error' ? 'danger' : 'warning'}`}>
                      {formStatus.type === 'pending' && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style={{ animation: 'spin 1s linear infinite' }} className="me-2">
                          <line x1="12" y1="2" x2="12" y2="6"></line>
                          <line x1="12" y1="18" x2="12" y2="22"></line>
                          <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                          <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                          <line x1="2" y1="12" x2="6" y2="12"></line>
                          <line x1="18" y1="12" x2="22" y2="12"></line>
                        </svg>
                      )}
                      {formStatus.type === 'success' && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" className="me-2">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      )}
                      {formStatus.type === 'error' && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" className="me-2">
                          <circle cx="12" cy="12" r="10"></circle>
                          <line x1="12" y1="8" x2="12" y2="12"></line>
                          <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                      )}
                      <span>{formStatus.message}</span>
                    </div>
                  )}
                </Form>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ==========================================
           FOOTER
           ========================================== */}
      <footer className="footer text-center">
        <Container>
          <div className="footer-deco-line"></div>
          <div className="footer-logo mb-2">PORTFOLIO</div>
          <div className="footer-copyright">
            &copy; 2026 PORTFOLIO.
          </div>
        </Container>
      </footer>
    </>
  );
}
