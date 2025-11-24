// Mock Data
const mockData = {
  student: {
    name: "Shivraj Iranatti",
    academicPeriod: "Oct 2025 - Jan 2026",
    learningCategory: "Medium Learner",
    learningDescription: "You learn at a steady pace and benefit from structured approaches with some flexibility."
  },
  assignments: [
    { id: 1, title: "Algebra Homework 1", status: "Pending", deadline: "2025-10-31", subject: "Mathematics" },
    { id: 2, title: "English Essay", status: "Submitted", deadline: "2025-10-28", subject: "English" },
    { id: 3, title: "Science Project", status: "Overdue", deadline: "2025-10-25", subject: "Science" },
    { id: 4, title: "History Reading", status: "Pending", deadline: "2025-11-01", subject: "History" }
  ],
  quizzes: [
    { id: 1, title: "Algebra Quiz 1", status: "Completed", score: 80, date: "2025-10-15", subject: "Mathematics" },
    { id: 2, title: "English Vocab Quiz", status: "Pending", score: null, date: "2025-11-03", subject: "English" }
  ],
  materials: [
    { id: 1, title: "Algebra Formulas PDF", type: "PDF", subject: "Mathematics", date: "2025-10-20", url: "/materials/algebra-formulas.pdf" },
    { id: 2, title: "English Literature Notes", type: "Notes", subject: "English", date: "2025-10-19", url: "/materials/english-literature-notes.pdf" },
    { id: 3, title: "Science Lab Video", type: "Video", subject: "Science", date: "2025-10-22", url: "/materials/science-lab.mp4" },
    { id: 4, title: "History PPT", type: "PPT", subject: "History", date: "2025-10-18", url: "/materials/history-ppt.pptx" }
  ],
  progress: {
    Mathematics: 68,
    English: 81,
    Science: 59,
    History: 73
  },
  notifications: [
    { id: 1, type: "Assignment", message: "History Reading due Nov 1, 2025.", date: "2025-10-29" },
    { id: 2, type: "Quiz", message: "Upcoming English Vocab Quiz Nov 3, 2025.", date: "2025-10-29" },
    { id: 3, type: "AI_Suggestion", message: "New personalized study recommendation available", date: "2025-10-29" },
    { id: 4, type: "Challenge", message: "Science performance challenge needs attention", date: "2025-10-28" }
  ],
  aiSuggestions: [
    { title: "Set Weekly Goals", description: "Break down your study plan into weekly achievable goals to maintain steady progress", icon: "🎯" },
    { title: "Join Study Groups", description: "Collaborate with peers to enhance understanding through discussion and shared learning", icon: "👥" },
    { title: "Use Active Recall", description: "Test yourself regularly instead of just re-reading notes to improve retention", icon: "🧠" },
    { title: "Focus on Time Management", description: "Use techniques like Pomodoro to maintain focus and productivity during study sessions", icon: "⏰" }
  ],
  challenges: [
    { subject: "Science", issue: "Low performance in recent assignments", difficulty: "High", solution: "Schedule extra practice sessions and review fundamental concepts", progress: 30 },
    { subject: "Mathematics", issue: "Struggling with complex algebra problems", difficulty: "Medium", solution: "Break problems into smaller steps and practice daily", progress: 65 },
    { subject: "English", issue: "Need to improve essay writing structure", difficulty: "Medium", solution: "Study essay templates and practice with feedback", progress: 80 }
  ]
};

// State Management
let currentView = 'dashboard';
let currentFilter = 'All';
let charts = {};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initializeTheme();
  initializeNavigation();
  initializeNotifications();
  initializeMobileMenu();
  renderView('dashboard');
});

// Theme Management
function initializeTheme() {
  const theme = getTheme();
  document.documentElement.setAttribute('data-color-scheme', theme);
  
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', toggleTheme);
}

function getTheme() {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-color-scheme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-color-scheme', newTheme);
}

// Navigation
function initializeNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      renderView(view);
      
      // Update active state
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Close mobile menu if open
      document.getElementById('sidebar').classList.remove('active');
      document.getElementById('overlay').classList.remove('active');
    });
  });
}

// Mobile Menu
function initializeMobileMenu() {
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileToggleTop = document.getElementById('mobileToggleTop');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  
  [mobileToggle, mobileToggleTop].forEach(toggle => {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
      overlay.classList.toggle('active');
    });
  });
  
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.getElementById('notificationPanel').classList.remove('active');
  });
}

// Notifications
function initializeNotifications() {
  const notificationBtn = document.getElementById('notificationBtn');
  const notificationPanel = document.getElementById('notificationPanel');
  const closeNotifications = document.getElementById('closeNotifications');
  const overlay = document.getElementById('overlay');
  
  notificationBtn.addEventListener('click', () => {
    notificationPanel.classList.toggle('active');
    overlay.classList.toggle('active');
    renderNotifications();
  });
  
  closeNotifications.addEventListener('click', () => {
    notificationPanel.classList.remove('active');
    overlay.classList.remove('active');
  });
}

function renderNotifications() {
  const notificationList = document.getElementById('notificationList');
  notificationList.innerHTML = mockData.notifications.map(notif => `
    <div class="notification-item ${notif.type.toLowerCase()}">
      <div class="notification-type">${notif.type}</div>
      <div class="notification-message">${notif.message}</div>
      <div class="notification-date">${formatDate(notif.date)}</div>
    </div>
  `).join('');
}

// View Rendering
function renderView(view) {
  currentView = view;
  const contentArea = document.getElementById('contentArea');
  
  // Destroy existing charts
  Object.values(charts).forEach(chart => {
    if (chart && typeof chart.destroy === 'function') {
      chart.destroy();
    }
  });
  charts = {};
  
  switch(view) {
    case 'dashboard':
      contentArea.innerHTML = renderDashboard();
      initializeDashboardCharts();
      break;
    case 'assignments':
      contentArea.innerHTML = renderAssignments();
      initializeFilters('assignments');
      break;
    case 'quizzes':
      contentArea.innerHTML = renderQuizzes();
      initializeFilters('quizzes');
      break;
    case 'materials':
      contentArea.innerHTML = renderMaterials();
      initializeFilters('materials');
      break;
    case 'progress':
      contentArea.innerHTML = renderProgress();
      initializeProgressCharts();
      break;
  }
}

// Dashboard View
function renderDashboard() {
  const pendingAssignments = mockData.assignments.filter(a => a.status === 'Pending').length;
  const overdueAssignments = mockData.assignments.filter(a => a.status === 'Overdue').length;
  const pendingQuizzes = mockData.quizzes.filter(q => q.status === 'Pending').length;
  const avgProgress = Math.round(Object.values(mockData.progress).reduce((a, b) => a + b, 0) / Object.keys(mockData.progress).length);
  
  return `
    <div class="welcome-section">
      <div class="welcome-content">
        <h1>Welcome back, ${mockData.student.name}! 👋</h1>
        <p>Academic Period: ${mockData.student.academicPeriod}</p>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card blue">
        <div class="stat-header">
          <div>
            <div class="stat-value">${pendingAssignments}</div>
            <div class="stat-label">Pending Assignments</div>
          </div>
          <div class="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
          </div>
        </div>
      </div>
      
      <div class="stat-card yellow">
        <div class="stat-header">
          <div>
            <div class="stat-value">${pendingQuizzes}</div>
            <div class="stat-label">Upcoming Quizzes</div>
          </div>
          <div class="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            </svg>
          </div>
        </div>
      </div>
      
      <div class="stat-card green">
        <div class="stat-header">
          <div>
            <div class="stat-value">${Object.keys(mockData.progress).length}</div>
            <div class="stat-label">Active Subjects</div>
          </div>
          <div class="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            </svg>
          </div>
        </div>
      </div>
      
      <div class="stat-card purple">
        <div class="stat-header">
          <div>
            <div class="stat-value">${avgProgress}%</div>
            <div class="stat-label">Overall Progress</div>
          </div>
          <div class="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="20" x2="12" y2="10"></line>
              <line x1="18" y1="20" x2="18" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="16"></line>
            </svg>
          </div>
        </div>
      </div>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: var(--space-20);">
      <div class="card">
        <h3 style="margin-bottom: var(--space-16); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);">Recent Assignments</h3>
        <div style="display: flex; flex-direction: column; gap: var(--space-12);">
          ${mockData.assignments.slice(0, 3).map(assignment => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: var(--space-12); background-color: var(--color-background); border-radius: var(--radius-base);">
              <div>
                <div style="font-weight: var(--font-weight-medium); margin-bottom: var(--space-4);">${assignment.title}</div>
                <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">${assignment.subject} • Due ${formatDate(assignment.deadline)}</div>
              </div>
              <span class="status-badge ${assignment.status.toLowerCase()}">${assignment.status}</span>
            </div>
          `).join('')}
        </div>
      </div>
      
      <div class="card">
        <h3 style="margin-bottom: var(--space-16); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);">Subject Progress</h3>
        <div class="chart-container">
          <canvas id="progressChart"></canvas>
        </div>
      </div>
    </div>
    
    <div style="margin-top: var(--space-20); display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: var(--space-20);">
      <div class="card learning-category-card">
        <h3 style="margin-bottom: var(--space-16); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);">Your Learning Profile</h3>
        <div class="learning-badge-container">
          <div class="learning-badge" style="background: ${getLearningCategoryColor(mockData.student.learningCategory).bg}; color: ${getLearningCategoryColor(mockData.student.learningCategory).text}; border: 2px solid ${getLearningCategoryColor(mockData.student.learningCategory).border};">
            <span class="learning-icon">${mockData.student.learningCategory.includes('Fast') ? '🚀' : mockData.student.learningCategory.includes('Slow') ? '🐢' : '⚡'}</span>
            <span class="learning-category-text">${mockData.student.learningCategory}</span>
          </div>
        </div>
        <p class="learning-description">${mockData.student.learningDescription}</p>
        <div class="learning-stats">
          <div class="learning-stat-item">
            <div class="learning-stat-value">${avgProgress}%</div>
            <div class="learning-stat-label">Overall Progress</div>
          </div>
          <div class="learning-stat-item">
            <div class="learning-stat-value">${mockData.challenges.length}</div>
            <div class="learning-stat-label">Active Challenges</div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <h3 style="margin-bottom: var(--space-16); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold); display: flex; align-items: center; gap: var(--space-8);"><span>🤖</span> AI Recommendations</h3>
        <div class="ai-suggestions-list">
          ${mockData.aiSuggestions.map(suggestion => `
            <div class="ai-suggestion-item">
              <div class="ai-suggestion-icon">${suggestion.icon}</div>
              <div class="ai-suggestion-content">
                <div class="ai-suggestion-title">${suggestion.title}</div>
                <div class="ai-suggestion-description">${suggestion.description}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
    
    <div style="margin-top: var(--space-20);" class="card">
      <h3 style="margin-bottom: var(--space-20); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold); display: flex; align-items: center; gap: var(--space-8);"><span>💪</span> Learning Challenges</h3>
      <div class="challenges-grid">
        ${mockData.challenges.map(challenge => `
          <div class="challenge-card">
            <div class="challenge-header">
              <div>
                <div class="challenge-subject">${challenge.subject}</div>
                <div class="challenge-issue">${challenge.issue}</div>
              </div>
              <span class="difficulty-badge" style="background: ${getDifficultyColor(challenge.difficulty).bg}; color: ${getDifficultyColor(challenge.difficulty).text};">${challenge.difficulty}</span>
            </div>
            <div class="challenge-solution">
              <strong>Solution:</strong> ${challenge.solution}
            </div>
            <div class="challenge-progress">
              <div class="challenge-progress-header">
                <span style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">Progress</span>
                <span style="font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--color-text);">${challenge.progress}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${challenge.progress}%; background: ${challenge.progress >= 70 ? '#22c55e' : challenge.progress >= 40 ? '#f59e0b' : '#ef4444'};"></div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function initializeDashboardCharts() {
  const ctx = document.getElementById('progressChart');
  if (ctx) {
    const subjects = Object.keys(mockData.progress);
    const values = Object.values(mockData.progress);
    
    charts.progress = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: subjects,
        datasets: [{
          label: 'Progress (%)',
          data: values,
          backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#5D878F'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: function(value) {
                return value + '%';
              }
            }
          }
        }
      }
    });
  }
}

function renderCalendar() {
  const container = document.getElementById('calendarContainer');
  if (!container) return;
  
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const deadlineDays = mockData.assignments.map(a => {
    const date = new Date(a.deadline);
    return date.getMonth() === month ? date.getDate() : null;
  }).filter(d => d !== null);
  
  let calendarHTML = '<div class="calendar-header">';
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
    calendarHTML += `<div class="calendar-header-day">${day}</div>`;
  });
  calendarHTML += '</div><div class="calendar-grid">';
  
  for (let i = 0; i < firstDay; i++) {
    calendarHTML += '<div class="calendar-day" style="opacity: 0.3;"></div>';
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = day === today;
    const hasDeadline = deadlineDays.includes(day);
    const classes = ['calendar-day'];
    if (isToday) classes.push('today');
    if (hasDeadline) classes.push('has-deadline');
    
    calendarHTML += `<div class="${classes.join(' ')}">${day}</div>`;
  }
  
  calendarHTML += '</div>';
  container.innerHTML = calendarHTML;
}

// Assignments View
function renderAssignments() {
  return `
    <div class="section-header">
      <h2 class="section-title">Assignments</h2>
    </div>
    
    <div class="filters" id="assignmentFilters">
      <button class="filter-btn active" data-filter="All">All</button>
      <button class="filter-btn" data-filter="Pending">Pending</button>
      <button class="filter-btn" data-filter="Submitted">Submitted</button>
      <button class="filter-btn" data-filter="Overdue">Overdue</button>
    </div>
    
    <div class="card">
      <table class="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Subject</th>
            <th>Deadline</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="assignmentsTableBody">
          ${renderAssignmentRows(mockData.assignments)}
        </tbody>
      </table>
    </div>
  `;
}

function renderAssignmentRows(assignments) {
  return assignments.map(assignment => `
    <tr>
      <td style="font-weight: var(--font-weight-medium);">${assignment.title}</td>
      <td>${assignment.subject}</td>
      <td>${formatDate(assignment.deadline)}</td>
      <td><span class="status-badge ${assignment.status.toLowerCase()}">${assignment.status}</span></td>
      <td>
        ${assignment.status === 'Pending' || assignment.status === 'Overdue' ? 
          '<button class="btn btn-primary btn-sm">Submit</button>' : 
          '<button class="btn btn-secondary btn-sm">View</button>'}
      </td>
    </tr>
  `).join('');
}

// Quizzes View
function renderQuizzes() {
  return `
    <div class="section-header">
      <h2 class="section-title">Quizzes</h2>
    </div>
    
    <div class="filters" id="quizFilters">
      <button class="filter-btn active" data-filter="All">All</button>
      <button class="filter-btn" data-filter="Pending">Upcoming</button>
      <button class="filter-btn" data-filter="Completed">Completed</button>
    </div>
    
    <div class="card">
      <table class="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Subject</th>
            <th>Date</th>
            <th>Score</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="quizzesTableBody">
          ${renderQuizRows(mockData.quizzes)}
        </tbody>
      </table>
    </div>
  `;
}

function renderQuizRows(quizzes) {
  return quizzes.map(quiz => `
    <tr>
      <td style="font-weight: var(--font-weight-medium);">${quiz.title}</td>
      <td>${quiz.subject}</td>
      <td>${formatDate(quiz.date)}</td>
      <td>${quiz.score !== null ? quiz.score + '%' : '-'}</td>
      <td><span class="status-badge ${quiz.status.toLowerCase()}">${quiz.status}</span></td>
      <td>
        ${quiz.status === 'Pending' ? 
          '<button class="btn btn-primary btn-sm">Start Quiz</button>' : 
          '<button class="btn btn-secondary btn-sm">Review</button>'}
      </td>
    </tr>
  `).join('');
}

// Materials View
function renderMaterials() {
  return `
    <div class="section-header">
      <h2 class="section-title">Study Materials</h2>
    </div>
    
    <div class="filters" id="materialFilters">
      <button class="filter-btn active" data-filter="All">All</button>
      <button class="filter-btn" data-filter="Mathematics">Mathematics</button>
      <button class="filter-btn" data-filter="English">English</button>
      <button class="filter-btn" data-filter="Science">Science</button>
      <button class="filter-btn" data-filter="History">History</button>
    </div>
    
    <div class="materials-grid" id="materialsGrid">
      ${renderMaterialCards(mockData.materials)}
    </div>
  `;
}

function renderMaterialCards(materials) {
  const icons = {
    PDF: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>',
    Notes: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
    Video: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>',
    PPT: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>'
  };
  
  return materials.map(material => `
    <div class="material-card ${material.type.toLowerCase()}">
      <div class="material-icon">
        ${icons[material.type]}
      </div>
      <div class="material-title">${material.title}</div>
      <div class="material-meta">
        <span>${material.subject}</span>
        <span>${formatDate(material.date)}</span>
      </div>
      <div class="material-actions">
        <button class="btn btn-primary btn-sm">Download</button>
        <button class="btn btn-secondary btn-sm">Preview</button>
      </div>
    </div>
  `).join('');
}

// Progress View
function renderProgress() {
  return `
    <div class="section-header">
      <h2 class="section-title">Progress Tracking</h2>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: var(--space-20); margin-bottom: var(--space-24);">
      <div class="card">
        <h3 style="margin-bottom: var(--space-16); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);">Overall Progress</h3>
        <div class="chart-container">
          <canvas id="overallProgressChart"></canvas>
        </div>
      </div>
      
      <div class="card">
        <h3 style="margin-bottom: var(--space-16); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);">Subject Distribution</h3>
        <div class="chart-container">
          <canvas id="subjectChart"></canvas>
        </div>
      </div>
    </div>
    
    <div class="card">
      <h3 style="margin-bottom: var(--space-20); font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);">Subject Progress</h3>
      <div class="progress-list">
        ${Object.entries(mockData.progress).map(([subject, progress]) => `
          <div class="progress-item">
            <div class="progress-header">
              <span class="subject-name">${subject}</span>
              <span class="progress-percentage">${progress}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function initializeProgressCharts() {
  const overallCtx = document.getElementById('overallProgressChart');
  if (overallCtx) {
    const subjects = Object.keys(mockData.progress);
    const values = Object.values(mockData.progress);
    
    charts.overall = new Chart(overallCtx, {
      type: 'line',
      data: {
        labels: subjects,
        datasets: [{
          label: 'Progress',
          data: values,
          borderColor: '#1FB8CD',
          backgroundColor: 'rgba(31, 184, 205, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100
          }
        }
      }
    });
  }
  
  const subjectCtx = document.getElementById('subjectChart');
  if (subjectCtx) {
    const subjects = Object.keys(mockData.progress);
    const values = Object.values(mockData.progress);
    
    charts.subject = new Chart(subjectCtx, {
      type: 'doughnut',
      data: {
        labels: subjects,
        datasets: [{
          data: values,
          backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#5D878F']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }
}

// Filter Functionality
function initializeFilters(viewType) {
  const filterContainer = document.getElementById(`${viewType}Filters`);
  if (!filterContainer) return;
  
  const filterBtns = filterContainer.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      applyFilter(viewType, filter);
    });
  });
}

function applyFilter(viewType, filter) {
  if (viewType === 'assignments') {
    const filtered = filter === 'All' ? 
      mockData.assignments : 
      mockData.assignments.filter(a => a.status === filter);
    document.getElementById('assignmentsTableBody').innerHTML = renderAssignmentRows(filtered);
  } else if (viewType === 'quizzes') {
    const filtered = filter === 'All' ? 
      mockData.quizzes : 
      mockData.quizzes.filter(q => q.status === filter);
    document.getElementById('quizzesTableBody').innerHTML = renderQuizRows(filtered);
  } else if (viewType === 'materials') {
    const filtered = filter === 'All' ? 
      mockData.materials : 
      mockData.materials.filter(m => m.subject === filter);
    document.getElementById('materialsGrid').innerHTML = renderMaterialCards(filtered);
  }
}

// Utility Functions
function getLearningCategoryColor(category) {
  const colors = {
    'Fast Learner': {
      bg: 'rgba(34, 197, 94, 0.15)',
      text: '#22c55e',
      border: '#22c55e'
    },
    'Medium Learner': {
      bg: 'rgba(245, 158, 11, 0.15)',
      text: '#f59e0b',
      border: '#f59e0b'
    },
    'Slow Learner': {
      bg: 'rgba(59, 130, 246, 0.15)',
      text: '#3b82f6',
      border: '#3b82f6'
    }
  };
  return colors[category] || colors['Medium Learner'];
}

function getDifficultyColor(difficulty) {
  const colors = {
    'High': {
      bg: 'rgba(239, 68, 68, 0.15)',
      text: '#ef4444'
    },
    'Medium': {
      bg: 'rgba(245, 158, 11, 0.15)',
      text: '#f59e0b'
    },
    'Low': {
      bg: 'rgba(34, 197, 94, 0.15)',
      text: '#22c55e'
    }
  };
  return colors[difficulty] || colors['Medium'];
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}