// EduAI Platform JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('EduAI Platform JavaScript loaded');
    
    // Mobile menu toggle functionality
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');
    
    if (mobileMenuToggle && mainNav) {
        mobileMenuToggle.addEventListener('click', function(e) {
            e.preventDefault();
            mainNav.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mainNav) {
                mainNav.classList.remove('active');
            }
            if (mobileMenuToggle) {
                mobileMenuToggle.classList.remove('active');
            }
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = 80; // Approximate header height
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Initialize modal styles immediately
    addModalStyles();

    // Login button functionality - More specific targeting
    setupLoginButtons();

    // Feature cards hover effects
    setupFeatureCardHovers();

    // Benefit items hover effects  
    setupBenefitItemHovers();

    // Scroll animations
    setupScrollAnimations();

    // Header scroll effect
    setupHeaderScroll();
});

function setupLoginButtons() {
    // Teacher Login buttons
    const teacherButtons = document.querySelectorAll('button, .btn');
    teacherButtons.forEach(button => {
        if (button.textContent.includes('Teacher Login') || button.textContent.includes('Get Started as Teacher')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Teacher login clicked');
                showLoginModal('teacher');
            });
        }
    });

    // Student Login buttons
    const studentButtons = document.querySelectorAll('button, .btn');
    studentButtons.forEach(button => {
        if (button.textContent.includes('Student Login') || button.textContent.includes('Join as Student')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Student login clicked');
                showLoginModal('student');
            });
        }
    });
}

function setupFeatureCardHovers() {
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.style.transition = 'all 0.3s ease';
        
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px)';
            this.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)';
        });
    });
}

function setupBenefitItemHovers() {
    const benefitItems = document.querySelectorAll('.benefit-item');
    benefitItems.forEach(item => {
        item.style.transition = 'all 0.3s ease';
        
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(8px)';
            this.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
            this.style.boxShadow = 'none';
        });
    });
}

function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const animateElements = document.querySelectorAll('.feature-card, .step, .benefit-item');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

function setupHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;
    
    let lastScrollTop = 0;
    header.style.transition = 'transform 0.3s ease';
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
    });
}

// Login modal functionality
function showLoginModal(userType) {
    console.log('Showing login modal for:', userType);
    
    // Remove any existing modal
    const existingModal = document.getElementById('login-modal');
    if (existingModal) {
        existingModal.remove();
    }

    // Create modal HTML
    const modalHTML = `
        <div class="modal-overlay" id="login-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${userType === 'teacher' ? 'Teacher Login' : 'Student Login'}</h3>
                    <button class="modal-close" type="button">&times;</button>
                </div>
                <div class="modal-body">
                    <form class="login-form">
                        <div class="form-group">
                            <label class="form-label" for="modal-email">Email Address</label>
                            <input type="email" id="modal-email" name="email" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="modal-password">Password</label>
                            <input type="password" id="modal-password" name="password" class="form-control" required>
                        </div>
                        <button type="submit" class="btn btn--primary btn--full-width">
                            Sign In as ${userType === 'teacher' ? 'Teacher' : 'Student'}
                        </button>
                    </form>
                    <div class="modal-footer">
                        ${userType === 'teacher' ? '<p>Don\'t have an account? <a href="#" class="signup-link">Sign up here</a></p>' : ''}
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Add event listeners for modal
        const closeBtn = modal.querySelector('.modal-close');
        const form = modal.querySelector('.login-form');
        const signupLink = modal.querySelector('.signup-link');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                closeLoginModal();
            });
        }
        
        if (form) {
            form.addEventListener('submit', function(e) {
                handleLogin(e, userType);
            });
        }
        
        if (signupLink) {
            signupLink.addEventListener('click', function(e) {
                e.preventDefault();
                showSignupModal(userType);
            });
        }
        
        // Click outside to close
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeLoginModal();
            }
        });
        
        // Focus on email input
        setTimeout(() => {
            const emailInput = document.getElementById('modal-email');
            if (emailInput) {
                emailInput.focus();
            }
        }, 100);
    }
}

function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

function handleLogin(event, userType) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');

    if (email && password) {
        // Send login request to server
        const endpoint = userType === 'teacher' ? '/api/teacher/login' : '/api/student/login';

        fetch(`http://localhost:3001${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })
        .then(response => response.json().then(data => {
            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }
            return data;
        }))
        .then(data => {
            if (data.message) {
                // Store user data in localStorage for the dashboard
                if (data.user) {
                    localStorage.setItem(userType, JSON.stringify(data.user));
                }
                alert(`Welcome back! Redirecting to the ${userType} dashboard.`);
                closeLoginModal();
                // Redirect to teacher dashboard on successful teacher login
                if (userType === 'teacher') {
                    window.location.href = 'teacher_dashboard.html';
                } else {
                    // Redirect to student dashboard on successful student login
                    window.location.href = 'studDash/studdash.html';
                }
            } else {
                alert('Login failed: ' + (data.error || 'Unknown error'));
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Login failed: ' + error.message);
        });
    } else {
        alert('Please fill in all fields.');
    }
}

function showSignupModal(userType) {
    console.log('Showing signup modal for:', userType);

    // Remove any existing modal
    const existingModal = document.getElementById('signup-modal');
    if (existingModal) {
        existingModal.remove();
    }

    // Create signup modal HTML
    const modalHTML = `
        <div class="modal-overlay" id="signup-modal">
            <div class="modal-content signup-modal-content">
                <div class="modal-header">
                    <h3>${userType === 'teacher' ? 'Teacher Registration' : 'Student Registration'}</h3>
                    <button class="modal-close" type="button">&times;</button>
                </div>
                <div class="modal-body">
                    <form class="signup-form">
                        <div class="form-group">
                            <label class="form-label" for="signup-fullname">Full Name</label>
                            <input type="text" id="signup-fullname" name="fullname" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="signup-email">Email Address</label>
                            <input type="email" id="signup-email" name="email" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="signup-password">Password</label>
                            <input type="password" id="signup-password" name="password" class="form-control" required>
                        </div>
                        ${userType === 'teacher' ? `
                        <div class="form-group">
                            <label class="form-label" for="signup-subject">Subject Specialization</label>
                            <input type="text" id="signup-subject" name="subject" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="signup-experience">Years of Experience</label>
                            <input type="number" id="signup-experience" name="experience" class="form-control" min="0" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="signup-qualification">Qualification</label>
                            <select id="signup-qualification" name="qualification" class="form-control" required>
                                <option value="">Select Qualification</option>
                                <option value="B.Ed">B.Ed</option>
                                <option value="M.Ed">M.Ed</option>
                                <option value="PhD">Ph.D</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        ` : `
                        <div class="form-group">
                            <label class="form-label" for="signup-confirm-password">Confirm Password</label>
                            <input type="password" id="signup-confirm-password" name="confirmPassword" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="signup-mobile">Mobile Number</label>
                            <input type="tel" id="signup-mobile" name="mobile" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="signup-class">Class</label>
                            <input type="text" id="signup-class" name="class" class="form-control" required>
                        </div>
                        `}
                        <button type="submit" class="btn btn--primary btn--full-width">
                            Register as ${userType === 'teacher' ? 'Teacher' : 'Student'}
                        </button>
                    </form>
                    <div class="modal-footer">
                        <p>Already have an account? <a href="#" class="login-link">Sign in here</a></p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Show modal
    const modal = document.getElementById('signup-modal');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        // Add event listeners for modal
        const closeBtn = modal.querySelector('.modal-close');
        const form = modal.querySelector('.signup-form');
        const loginLink = modal.querySelector('.login-link');

        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                closeSignupModal();
            });
        }

        if (form) {
            form.addEventListener('submit', function(e) {
                handleSignup(e, userType);
            });
        }

        if (loginLink) {
            loginLink.addEventListener('click', function(e) {
                e.preventDefault();
                closeSignupModal();
                showLoginModal(userType);
            });
        }

        // Click outside to close
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeSignupModal();
            }
        });

        // Focus on fullname input
        setTimeout(() => {
            const fullnameInput = document.getElementById('signup-fullname');
            if (fullnameInput) {
                fullnameInput.focus();
            }
        }, 100);
    }
}

function closeSignupModal() {
    const modal = document.getElementById('signup-modal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

function handleSignup(event, userType) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const fullname = formData.get('fullname');
    const email = formData.get('email');
    const password = formData.get('password');

    if (userType === 'teacher') {
        const subject = formData.get('subject');
        const experience = formData.get('experience');
        const qualification = formData.get('qualification');

        if (fullname && email && password && subject && experience && qualification) {
            // Send data to server
            fetch('http://localhost:3001/api/teacher/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName: fullname,
                    email: email,
                    password: password,
                    subject: subject,
                    experience: parseInt(experience),
                    qualification: qualification
                })
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.message) {
                    alert('Teacher registered successfully!');
                    closeSignupModal();
                } else {
                    alert('Registration failed: ' + data.error);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('An error occurred during registration.');
            });
        } else {
            alert('Please fill in all fields.');
        }
    } else {
        const confirmPassword = formData.get('confirmPassword');
        const mobile = formData.get('mobile');
        const className = formData.get('class');

        if (fullname && email && password && confirmPassword && mobile && className) {
            if (password !== confirmPassword) {
                alert('Passwords do not match. Please try again.');
                return;
            }
            // Send data to server
            fetch('http://localhost:3001/api/student/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName: fullname,
                    email: email,
                    password: password,
                    mobile: mobile,
                    class: className
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.message) {
                    alert('Student registered successfully!');
                    closeSignupModal();
                } else {
                    alert('Registration failed: ' + data.error);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                alert('An error occurred during registration.');
            });
        } else {
            alert('Please fill in all fields.');
        }
    }
}

function addModalStyles() {
    if (!document.getElementById('modal-styles')) {
        const styles = `
            <style id="modal-styles">
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    padding: 16px;
                    backdrop-filter: blur(4px);
                }
                
                .modal-content {
                    background-color: var(--color-surface);
                    border-radius: 12px;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                    width: 100%;
                    max-width: 400px;
                    max-height: 90vh;
                    overflow-y: auto;
                    animation: modalFadeIn 0.3s ease;
                }

                .signup-modal-content {
                    max-width: 500px;
                }
                
                @keyframes modalFadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(-20px) scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
                
                .modal-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 20px;
                    border-bottom: 1px solid var(--color-border);
                }
                
                .modal-header h3 {
                    margin: 0;
                    color: var(--color-text);
                    font-size: 18px;
                }
                
                .modal-close {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: var(--color-text-secondary);
                    padding: 0;
                    width: 32px;
                    height: 32px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px;
                    transition: all 0.15s ease;
                }
                
                .modal-close:hover {
                    background-color: var(--color-secondary);
                    color: var(--color-text);
                }
                
                .modal-body {
                    padding: 20px;
                }
                
                .login-form .form-group {
                    margin-bottom: 16px;
                }
                
                .modal-footer {
                    text-align: center;
                    margin-top: 20px;
                    padding-top: 20px;
                    border-top: 1px solid var(--color-border);
                }
                
                .modal-footer p {
                    margin: 0;
                    color: var(--color-text-secondary);
                    font-size: 12px;
                }

                .modal-footer a {
                    color: var(--color-primary);
                    text-decoration: none;
                }

                .modal-footer a:hover {
                    color: var(--color-primary-hover);
                }
                
                @media (max-width: 480px) {
                    .modal-overlay {
                        padding: 8px;
                    }
                    
                    .modal-content {
                        max-width: none;
                        width: 100%;
                    }
                }
            </style>
        `;
        document.head.insertAdjacentHTML('beforeend', styles);
    }
}

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLoginModal();
        closeSignupModal();
    }
});

// Make functions globally available
window.showLoginModal = showLoginModal;
window.closeLoginModal = closeLoginModal;