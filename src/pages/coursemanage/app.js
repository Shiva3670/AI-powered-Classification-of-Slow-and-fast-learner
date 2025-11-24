// Sample Data
let courses = [
  {
    id: 1,
    title: "Introduction to React",
    description: "Learn the fundamentals of React including components, props, and state management",
    category: "Programming",
    duration: "8 weeks",
    status: "Published"
  },
  {
    id: 2,
    title: "UI/UX Design Principles",
    description: "Master the core principles of user interface and user experience design",
    category: "Design",
    duration: "6 weeks",
    status: "Published"
  },
  {
    id: 3,
    title: "Data Science Fundamentals",
    description: "Introduction to data analysis, visualization, and machine learning basics",
    category: "Data Science",
    duration: "10 weeks",
    status: "Draft"
  },
  {
    id: 4,
    title: "Digital Marketing Strategy",
    description: "Comprehensive guide to modern digital marketing techniques and tools",
    category: "Marketing",
    duration: "4 weeks",
    status: "Published"
  }
];

let currentCourseId = null;
let filesByType = {
  pdf: [],
  ppt: [],
  video: [],
  notes: []
};

const fileTypeConfig = {
  pdf: { accepted: '.pdf', maxSize: 10 * 1024 * 1024, icon: '📄' },
  ppt: { accepted: '.ppt,.pptx', maxSize: 10 * 1024 * 1024, icon: '📊' },
  video: { accepted: '.mp4,.avi,.mov,.mkv', maxSize: 100 * 1024 * 1024, icon: '🎥' },
  notes: { accepted: '.txt,.doc,.docx,.md', maxSize: 5 * 1024 * 1024, icon: '📝' }
};

// DOM Elements
const coursesView = document.getElementById('coursesView');
const uploadView = document.getElementById('uploadView');
const navItems = document.querySelectorAll('.nav-item');
const pageTitle = document.getElementById('pageTitle');
const createCourseBtn = document.getElementById('createCourseBtn');
const courseModal = document.getElementById('courseModal');
const deleteModal = document.getElementById('deleteModal');
const courseForm = document.getElementById('courseForm');
const modalTitle = document.getElementById('modalTitle');
const submitBtn = document.getElementById('submitBtn');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const statusFilter = document.getElementById('statusFilter');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');

// Initialize
function init() {
  renderCourses();
  updateStats();
  setupEventListeners();
  setupUploadSections();
}

// Setup Event Listeners
function setupEventListeners() {
  // Navigation
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.dataset.view;
      switchView(view);
    });
  });

  // Menu Toggle (Mobile)
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
  });

  // Create Course
  createCourseBtn.addEventListener('click', () => {
    openCourseModal();
  });

  // Close Modal
  document.getElementById('closeModal').addEventListener('click', closeCourseModal);
  document.getElementById('cancelBtn').addEventListener('click', closeCourseModal);
  
  // Close Delete Modal
  document.getElementById('closeDeleteModal').addEventListener('click', closeDeleteModal);
  document.getElementById('cancelDeleteBtn').addEventListener('click', closeDeleteModal);

  // Course Form Submit
  courseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveCourse();
  });

  // Search and Filter
  searchInput.addEventListener('input', filterCourses);
  categoryFilter.addEventListener('change', filterCourses);
  statusFilter.addEventListener('change', filterCourses);

  // Upload Tabs
  document.querySelectorAll('.upload-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const type = tab.dataset.type;
      switchUploadTab(type);
    });
  });
}

// Switch View
function switchView(view) {
  navItems.forEach(item => {
    if (item.dataset.view === view) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  if (view === 'courses') {
    coursesView.style.display = 'block';
    uploadView.style.display = 'none';
    pageTitle.textContent = 'Course Management';
  } else if (view === 'upload') {
    coursesView.style.display = 'none';
    uploadView.style.display = 'block';
    pageTitle.textContent = 'Upload Learning Materials';
  }

  // Close sidebar on mobile
  sidebar.classList.remove('active');
}

// Render Courses
function renderCourses(filteredCourses = courses) {
  const tbody = document.getElementById('coursesTableBody');
  const emptyState = document.getElementById('emptyState');
  const table = document.getElementById('coursesTable');

  if (filteredCourses.length === 0) {
    table.style.display = 'none';
    emptyState.style.display = 'flex';
    return;
  }

  table.style.display = 'table';
  emptyState.style.display = 'none';

  tbody.innerHTML = filteredCourses.map(course => `
    <tr>
      <td class="course-name">${course.title}</td>
      <td class="course-description">${course.description}</td>
      <td>${course.category}</td>
      <td>${course.duration}</td>
      <td>
        <span class="status-badge ${course.status.toLowerCase()}">${course.status}</span>
      </td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" onclick="editCourse(${course.id})" title="Edit Course">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="action-btn delete" onclick="confirmDeleteCourse(${course.id})" title="Delete Course">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Update Stats
function updateStats() {
  const total = courses.length;
  const published = courses.filter(c => c.status === 'Published').length;
  const draft = courses.filter(c => c.status === 'Draft').length;

  document.getElementById('totalCourses').textContent = total;
  document.getElementById('publishedCourses').textContent = published;
  document.getElementById('draftCourses').textContent = draft;
}

// Filter Courses
function filterCourses() {
  const searchTerm = searchInput.value.toLowerCase();
  const category = categoryFilter.value;
  const status = statusFilter.value;

  let filtered = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm) ||
                         course.description.toLowerCase().includes(searchTerm);
    const matchesCategory = !category || course.category === category;
    const matchesStatus = !status || course.status === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  renderCourses(filtered);
}

// Open Course Modal
function openCourseModal(course = null) {
  courseModal.classList.add('active');
  
  if (course) {
    // Edit mode
    modalTitle.textContent = 'Edit Course';
    submitBtn.textContent = 'Update Course';
    currentCourseId = course.id;
    
    document.getElementById('courseTitle').value = course.title;
    document.getElementById('courseDescription').value = course.description;
    document.getElementById('courseCategory').value = course.category;
    document.getElementById('courseDuration').value = course.duration;
    document.getElementById('courseStatus').value = course.status;
  } else {
    // Create mode
    modalTitle.textContent = 'Create New Course';
    submitBtn.textContent = 'Create Course';
    currentCourseId = null;
    courseForm.reset();
  }
}

// Close Course Modal
function closeCourseModal() {
  courseModal.classList.remove('active');
  courseForm.reset();
  currentCourseId = null;
}

// Save Course
function saveCourse() {
  const courseData = {
    title: document.getElementById('courseTitle').value,
    description: document.getElementById('courseDescription').value,
    category: document.getElementById('courseCategory').value,
    duration: document.getElementById('courseDuration').value,
    status: document.getElementById('courseStatus').value
  };

  if (currentCourseId) {
    // Update existing course
    const index = courses.findIndex(c => c.id === currentCourseId);
    courses[index] = { ...courses[index], ...courseData };
    showToast('Course updated successfully!');
  } else {
    // Create new course
    const newCourse = {
      id: Math.max(...courses.map(c => c.id), 0) + 1,
      ...courseData
    };
    courses.push(newCourse);
    showToast('Course created successfully!');
  }

  renderCourses();
  updateStats();
  closeCourseModal();
}

// Edit Course
function editCourse(id) {
  const course = courses.find(c => c.id === id);
  if (course) {
    openCourseModal(course);
  }
}

// Confirm Delete Course
function confirmDeleteCourse(id) {
  currentCourseId = id;
  deleteModal.classList.add('active');
  
  document.getElementById('confirmDeleteBtn').onclick = () => {
    deleteCourse(id);
  };
}

// Close Delete Modal
function closeDeleteModal() {
  deleteModal.classList.remove('active');
  currentCourseId = null;
}

// Delete Course
function deleteCourse(id) {
  courses = courses.filter(c => c.id !== id);
  renderCourses();
  updateStats();
  closeDeleteModal();
  showToast('Course deleted successfully!');
}

// Show Toast
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMessage = toast.querySelector('.toast-message');
  
  toastMessage.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Setup Upload Sections
function setupUploadSections() {
  Object.keys(fileTypeConfig).forEach(type => {
    const dropzone = document.querySelector(`.dropzone[data-type="${type}"]`);
    const fileInput = dropzone.querySelector('.file-input');
    const browseBtn = dropzone.querySelector('.browse-btn');

    // Browse button
    browseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files, type);
      e.target.value = ''; // Reset input
    });

    // Drag and drop
    dropzone.addEventListener('click', () => {
      fileInput.click();
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      handleFiles(e.dataTransfer.files, type);
    });
  });
}

// Switch Upload Tab
function switchUploadTab(type) {
  // Update tabs
  document.querySelectorAll('.upload-tab').forEach(tab => {
    if (tab.dataset.type === type) {
      tab.classList.add('active');
    } else {
      tab.classList.remove('active');
    }
  });

  // Update sections
  document.querySelectorAll('.upload-section').forEach(section => {
    if (section.dataset.section === type) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });
}

// Handle Files
function handleFiles(files, type) {
  const config = fileTypeConfig[type];
  const validFiles = [];
  
  Array.from(files).forEach(file => {
    // Validate file type
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!config.accepted.includes(extension)) {
      showToast(`Invalid file type: ${file.name}`);
      return;
    }

    // Validate file size
    if (file.size > config.maxSize) {
      const maxSizeMB = config.maxSize / (1024 * 1024);
      showToast(`File too large: ${file.name} (Max: ${maxSizeMB}MB)`);
      return;
    }

    validFiles.push({
      id: Date.now() + Math.random(),
      file: file,
      name: file.name,
      size: formatFileSize(file.size),
      type: extension,
      status: 'pending',
      progress: 0
    });
  });

  if (validFiles.length > 0) {
    filesByType[type] = [...filesByType[type], ...validFiles];
    renderFileList(type);
  }
}

// Format File Size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Render File List
function renderFileList(type) {
  const fileList = document.querySelector(`.file-list[data-type="${type}"]`);
  const files = filesByType[type];
  const config = fileTypeConfig[type];

  if (files.length === 0) {
    fileList.innerHTML = '';
    fileList.classList.remove('has-files');
    return;
  }

  fileList.classList.add('has-files');
  
  const hasPendingFiles = files.some(f => f.status === 'pending');
  
  fileList.innerHTML = `
    <div class="file-list-header">
      <h4>Selected Files (${files.length})</h4>
      ${hasPendingFiles ? `
        <button class="upload-all-btn" onclick="uploadAllFiles('${type}')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Upload All
        </button>
      ` : ''}
    </div>
    ${files.map(file => `
      <div class="file-item" data-file-id="${file.id}">
        <div class="file-icon">${config.icon}</div>
        <div class="file-details">
          <div class="file-name">${file.name}</div>
          <div class="file-meta">
            <span class="file-size">${file.size}</span>
            <span class="file-type">${file.type}</span>
          </div>
        </div>
        ${file.status === 'uploading' ? `
          <div class="file-progress">
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${file.progress}%"></div>
            </div>
            <div class="progress-text">${file.progress}%</div>
          </div>
        ` : ''}
        ${file.status === 'success' ? `
          <span class="file-status success">✓ Uploaded</span>
        ` : ''}
        ${file.status === 'error' ? `
          <span class="file-status error">✗ Failed</span>
        ` : ''}
        ${file.status === 'pending' ? `
          <button class="remove-file-btn" onclick="removeFile('${type}', ${file.id})">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        ` : ''}
      </div>
    `).join('')}
  `;
}

// Remove File
function removeFile(type, fileId) {
  filesByType[type] = filesByType[type].filter(f => f.id !== fileId);
  renderFileList(type);
  showToast('File removed');
}

// Upload All Files
function uploadAllFiles(type) {
  const pendingFiles = filesByType[type].filter(f => f.status === 'pending');
  
  pendingFiles.forEach((file, index) => {
    setTimeout(() => {
      uploadFile(type, file.id);
    }, index * 500);
  });
}

// Upload File (Real API call)
function uploadFile(type, fileId) {
  const fileIndex = filesByType[type].findIndex(f => f.id === fileId);
  if (fileIndex === -1) return;

  const file = filesByType[type][fileIndex];
  filesByType[type][fileIndex].status = 'uploading';
  renderFileList(type);

  // Create FormData for the upload
  const formData = new FormData();
  formData.append('files', file.file); // The actual file object
  formData.append('teacherId', '1'); // TODO: Get from session/user context
  formData.append('courseId', '1'); // TODO: Get from current course context
  formData.append('materialType', type);

  // Simulate progress for better UX
  let progress = 0;
  const progressInterval = setInterval(() => {
    progress += 10;
    if (progress <= 90) { // Don't reach 100% until actual upload completes
      filesByType[type][fileIndex].progress = progress;
      renderFileList(type);
    }
  }, 200);

  fetch('http://localhost:3001/api/materials/upload', {
    method: 'POST',
    body: formData
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  })
  .then(data => {
    clearInterval(progressInterval);
    if (data.error) {
      filesByType[type][fileIndex].status = 'error';
      showToast(`Upload failed: ${data.error}`);
    } else {
      filesByType[type][fileIndex].status = 'success';
      filesByType[type][fileIndex].progress = 100;
      // Store the file path for permanent access
      if (data.materials && data.materials.length > 0) {
        filesByType[type][fileIndex].filePath = data.materials[0].file_path;
      }
      showToast(`File uploaded successfully: ${file.name}`);
    }
    renderFileList(type);
  })
  .catch(error => {
    clearInterval(progressInterval);
    console.error('Upload error:', error);
    filesByType[type][fileIndex].status = 'error';
    showToast(`Upload failed: ${error.message}`);
    renderFileList(type);
  });
}

// Initialize on load
init();