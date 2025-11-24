// API Base URL
const API_BASE = 'http://localhost:3001/api';

// In-memory storage system for student interface
const appData = {
  materials: [],
  student: {
    id: 'std_001',
    name: 'Alex Johnson',
    email: 'alex.johnson@college.edu'
  }
};

let viewMode = 'grid'; // grid or list
let currentFilters = {
  search: '',
  fileType: '',
  date: '',
  sort: 'date-desc'
};

// File type icons
const fileIcons = {
  pdf: '📄',
  docx: '📝',
  pptx: '🎨',
  xlsx: '📊',
  txt: '📃',
  mp4: '🎥',
  jpg: '🖼️',
  png: '🖼️',
  gif: '🖼️'
};

// Initialize app
async function initApp() {
  // Load real data from API first
  await loadMaterialsFromAPI();

  // Add sample data as fallback if no real data
  if (appData.materials.length === 0) {
    addSampleData();
  }

  updateMaterialsCount();
  renderMaterials();
  setupEventListeners();
}

// Load materials from API
async function loadMaterialsFromAPI() {
  try {
    const response = await fetch(`${API_BASE}/materials`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const materialsData = await response.json();

    // Transform API data to match expected format
    appData.materials = materialsData.map(material => ({
      id: material.id,
      name: material.file_name,
      description: `Study material from ${material.course_name}`,
      fileName: material.file_name,
      fileType: material.file_type.replace('application/', '').replace('video/', '').replace('text/', ''),
      fileSize: material.file_size || 2048000, // Default size if not provided
      uploadedBy: 'Teacher', // Could be enhanced to get actual teacher name
      uploadDate: material.uploaded_at,
      views: 0, // Could be tracked separately
      downloads: 0, // Could be tracked separately
      file_path: material.file_path
    }));

    console.log('Materials loaded from API:', materialsData);
  } catch (error) {
    console.error('Error loading materials from API:', error);
    // Fall back to sample data if API fails
  }
}

// Add sample data
function addSampleData() {
  const sampleMaterials = [
    {
      id: 'mat_001',
      name: 'Introduction to Classical Mechanics',
      description: 'Comprehensive guide covering Newton\'s laws, motion, and forces. Includes solved examples and practice problems.',
      fileName: 'Physics_Mechanics_Intro.pdf',
      fileType: 'pdf',
      fileSize: 2048000,
      uploadedBy: 'Dr. Sarah Smith',
      uploadDate: '2025-11-10',
      views: 145,
      downloads: 52
    },
    {
      id: 'mat_002',
      name: 'Organic Chemistry Basics',
      description: 'Introduction to organic compounds and reactions. Perfect starting point for organic chemistry.',
      fileName: 'Chemistry_Organic_Basics.pptx',
      fileType: 'pptx',
      fileSize: 5120000,
      uploadedBy: 'Prof. Michael Johnson',
      uploadDate: '2025-11-08',
      views: 132,
      downloads: 48
    },
    {
      id: 'mat_003',
      name: 'Calculus - Differentiation',
      description: 'Complete notes on differentiation techniques and applications. Advanced level with detailed proofs.',
      fileName: 'Math_Calculus_Differentiation.pdf',
      fileType: 'pdf',
      fileSize: 1536000,
      uploadedBy: 'Dr. Emily Williams',
      uploadDate: '2025-11-12',
      views: 98,
      downloads: 35
    },
    {
      id: 'mat_004',
      name: 'Electromagnetic Waves',
      description: 'Study of electromagnetic radiation, wave properties, and the electromagnetic spectrum.',
      fileName: 'Physics_EM_Waves.pdf',
      fileType: 'pdf',
      fileSize: 3200000,
      uploadedBy: 'Dr. Sarah Smith',
      uploadDate: '2025-11-05',
      views: 87,
      downloads: 29
    },
    {
      id: 'mat_005',
      name: 'Chemical Bonding Lecture',
      description: 'Video lecture on ionic, covalent, and metallic bonding with examples.',
      fileName: 'Chemistry_Bonding.mp4',
      fileType: 'mp4',
      fileSize: 15360000,
      uploadedBy: 'Prof. Michael Johnson',
      uploadDate: '2025-11-06',
      views: 156,
      downloads: 41
    },
    {
      id: 'mat_006',
      name: 'Integration Techniques',
      description: 'Various integration methods including substitution, parts, and partial fractions.',
      fileName: 'Math_Integration.pdf',
      fileType: 'pdf',
      fileSize: 1800000,
      uploadedBy: 'Dr. Emily Williams',
      uploadDate: '2025-11-09',
      views: 76,
      downloads: 31
    },
    {
      id: 'mat_007',
      name: 'Shakespeare - Hamlet Analysis',
      description: 'Comprehensive analysis of themes, characters, and literary devices in Hamlet.',
      fileName: 'English_Hamlet.docx',
      fileType: 'docx',
      fileSize: 890000,
      uploadedBy: 'Prof. David Brown',
      uploadDate: '2025-11-11',
      views: 64,
      downloads: 22
    },
    {
      id: 'mat_008',
      name: 'Thermodynamics Laws',
      description: 'First, second, and third laws of thermodynamics with real-world applications.',
      fileName: 'Physics_Thermodynamics.pdf',
      fileType: 'pdf',
      fileSize: 2560000,
      uploadedBy: 'Dr. Sarah Smith',
      uploadDate: '2025-11-07',
      views: 112,
      downloads: 45
    },
    {
      id: 'mat_009',
      name: 'Data Structures and Algorithms',
      description: 'Comprehensive guide to fundamental data structures and algorithm design patterns.',
      fileName: 'CS_DSA.pdf',
      fileType: 'pdf',
      fileSize: 4200000,
      uploadedBy: 'Prof. James Lee',
      uploadDate: '2025-11-12',
      views: 203,
      downloads: 67
    },
    {
      id: 'mat_010',
      name: 'World History Timeline',
      description: 'Interactive timeline covering major historical events from ancient civilizations to modern era.',
      fileName: 'History_Timeline.jpg',
      fileType: 'jpg',
      fileSize: 3800000,
      uploadedBy: 'Dr. Maria Garcia',
      uploadDate: '2025-11-11',
      views: 89,
      downloads: 34
    }
  ];
  
  appData.materials = sampleMaterials;
}

// Setup event listeners
function setupEventListeners() {
  document.getElementById('view-toggle-btn').addEventListener('click', toggleView);
  document.getElementById('profile-btn').addEventListener('click', () => {
    showNotification(`${appData.student.name} (${appData.student.email})`, 'success');
  });
  
  // Search
  document.getElementById('search-input').addEventListener('input', (e) => {
    currentFilters.search = e.target.value;
    renderMaterials();
  });
  
  // Filters
  document.getElementById('filter-type').addEventListener('change', (e) => {
    currentFilters.fileType = e.target.value;
    renderMaterials();
  });
  
  document.getElementById('filter-date').addEventListener('change', (e) => {
    currentFilters.date = e.target.value;
    renderMaterials();
  });
  
  document.getElementById('sort-by').addEventListener('change', (e) => {
    currentFilters.sort = e.target.value;
    renderMaterials();
  });
  
  document.getElementById('clear-filters-btn').addEventListener('click', clearFilters);
}

// Update materials count
function updateMaterialsCount() {
  const count = appData.materials.length;
  document.getElementById('total-materials-count').textContent = count;
}

// Toggle view mode
function toggleView() {
  viewMode = viewMode === 'grid' ? 'list' : 'grid';
  const btn = document.getElementById('view-toggle-btn');
  btn.textContent = viewMode === 'grid' ? '☰ List View' : '⊞ Grid View';
  renderMaterials();
}

// Render materials
function renderMaterials() {
  const container = document.getElementById('materials-grid');
  let materials = getFilteredMaterials();
  
  if (materials.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-icon">📭</div>
        <h3>No materials found</h3>
        <p>Try adjusting your search or filters</p>
      </div>
    `;
    return;
  }
  
  container.style.display = viewMode === 'grid' ? 'grid' : 'flex';
  container.style.flexDirection = viewMode === 'list' ? 'column' : '';
  container.innerHTML = '';
  
  materials.forEach(material => {
    const card = document.createElement('div');
    card.className = 'material-card';
    card.onclick = () => showMaterialDetail(material.id);
    
    const icon = fileIcons[material.fileType] || '📄';
    const sizeInMB = (material.fileSize / (1024 * 1024)).toFixed(2);
    const uploadDate = new Date(material.uploadDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    if (viewMode === 'grid') {
      card.innerHTML = `
        <div class="material-icon">${icon}</div>
        <div class="material-title">${material.name}</div>
        <div class="material-meta">
          <span>${material.fileType.toUpperCase()}</span>
          <span>•</span>
          <span>${sizeInMB} MB</span>
        </div>
        <div class="material-meta">
          <span>📅 ${uploadDate}</span>
        </div>
        <div class="material-meta">
          <span>👨‍🏫 ${material.uploadedBy}</span>
        </div>
        <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin: var(--space-12) 0; line-height: 1.4;">${material.description}</p>
        <div class="material-actions">
          <button class="btn btn-primary btn-small" onclick="event.stopPropagation(); showMaterialDetail('${material.id}')" style="flex: 1;">👁️ Preview</button>
          <button class="btn btn-secondary btn-small" onclick="event.stopPropagation(); downloadMaterial('${material.id}')" title="Download">⬇️</button>
        </div>
      `;
    } else {
      card.innerHTML = `
        <div style="display: flex; gap: var(--space-16); align-items: center;">
          <div style="font-size: 48px;">${icon}</div>
          <div style="flex: 1;">
            <div class="material-title" style="margin-bottom: var(--space-8);">${material.name}</div>
            <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-8);">${material.description}</p>
            <div class="material-meta">
              <span>${material.fileType.toUpperCase()}</span>
              <span>•</span>
              <span>${sizeInMB} MB</span>
              <span>•</span>
              <span>${uploadDate}</span>
              <span>•</span>
              <span>${material.uploadedBy}</span>
            </div>
          </div>
          <div style="display: flex; gap: var(--space-8);">
            <button class="btn btn-primary" onclick="event.stopPropagation(); showMaterialDetail('${material.id}')">👁️ Preview</button>
            <button class="btn btn-secondary" onclick="event.stopPropagation(); downloadMaterial('${material.id}')">⬇️ Download</button>
          </div>
        </div>
      `;
    }
    
    container.appendChild(card);
  });
}

// Get filtered and sorted materials
function getFilteredMaterials() {
  let materials = [...appData.materials];
  
  // Apply search filter
  if (currentFilters.search) {
    const search = currentFilters.search.toLowerCase();
    materials = materials.filter(m => 
      m.name.toLowerCase().includes(search) ||
      m.description.toLowerCase().includes(search) ||
      m.fileName.toLowerCase().includes(search) ||
      m.uploadedBy.toLowerCase().includes(search)
    );
  }
  
  // Apply file type filter
  if (currentFilters.fileType) {
    materials = materials.filter(m => m.fileType === currentFilters.fileType);
  }
  
  // Apply date filter
  if (currentFilters.date) {
    const today = new Date('2025-11-12');
    materials = materials.filter(m => {
      const uploadDate = new Date(m.uploadDate);
      const diffTime = today - uploadDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      switch (currentFilters.date) {
        case 'today':
          return diffDays === 0;
        case 'week':
          return diffDays <= 7;
        case 'month':
          return diffDays <= 30;
        default:
          return true;
      }
    });
  }
  
  // Apply sorting
  materials.sort((a, b) => {
    switch (currentFilters.sort) {
      case 'date-desc':
        return new Date(b.uploadDate) - new Date(a.uploadDate);
      case 'date-asc':
        return new Date(a.uploadDate) - new Date(b.uploadDate);
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      case 'size-desc':
        return b.fileSize - a.fileSize;
      case 'size-asc':
        return a.fileSize - b.fileSize;
      default:
        return 0;
    }
  });
  
  return materials;
}



// Clear filters
function clearFilters() {
  document.getElementById('search-input').value = '';
  document.getElementById('filter-type').value = '';
  document.getElementById('filter-date').value = '';
  document.getElementById('sort-by').value = 'date-desc';
  currentFilters = {
    search: '',
    fileType: '',
    date: '',
    sort: 'date-desc'
  };
  renderMaterials();
}

// Show material detail
function showMaterialDetail(materialId) {
  const material = appData.materials.find(m => m.id === materialId);
  if (!material) return;
  
  // Increment views
  material.views++;
  updateMaterialsCount();
  renderMaterials();
  
  const icon = fileIcons[material.fileType] || '📄';
  const sizeInMB = (material.fileSize / (1024 * 1024)).toFixed(2);
  const uploadDate = new Date(material.uploadDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  
  let previewContent = '';
  
  // Generate preview based on file type
  if (material.fileType === 'pdf') {
    previewContent = `
      <div style="background-color: var(--color-bg-1); padding: var(--space-32); border-radius: var(--radius-base); text-align: center; margin-bottom: var(--space-24);">
        <div style="font-size: 64px; margin-bottom: var(--space-16);">📄</div>
        <p style="color: var(--color-text-secondary);">PDF preview would display here</p>
      </div>
    `;
  } else if (material.fileType === 'mp4') {
    previewContent = `
      <div style="background-color: var(--color-bg-1); padding: var(--space-32); border-radius: var(--radius-base); text-align: center; margin-bottom: var(--space-24);">
        <div style="font-size: 64px; margin-bottom: var(--space-16);">🎥</div>
        <p style="color: var(--color-text-secondary);">Video player would display here</p>
      </div>
    `;
  } else if (['jpg', 'png', 'gif'].includes(material.fileType)) {
    previewContent = `
      <div style="background-color: var(--color-bg-1); padding: var(--space-32); border-radius: var(--radius-base); text-align: center; margin-bottom: var(--space-24);">
        <div style="font-size: 64px; margin-bottom: var(--space-16);">🖼️</div>
        <p style="color: var(--color-text-secondary);">Image would display here</p>
      </div>
    `;
  } else {
    previewContent = `
      <div style="background-color: var(--color-bg-1); padding: var(--space-32); border-radius: var(--radius-base); text-align: center; margin-bottom: var(--space-24);">
        <div style="font-size: 64px; margin-bottom: var(--space-16);">${icon}</div>
        <p style="color: var(--color-text-secondary);">Document preview would display here</p>
      </div>
    `;
  }
  
  const content = `
    ${previewContent}
    
    <div style="text-align: center; margin-bottom: var(--space-24);">
      <h3 style="font-size: var(--font-size-2xl); margin-bottom: var(--space-8);">${material.name}</h3>
      <p style="color: var(--color-text-secondary); margin-bottom: var(--space-16);">${material.fileName}</p>
    </div>
    
    <div style="background-color: var(--color-bg-1); padding: var(--space-16); border-radius: var(--radius-base); margin-bottom: var(--space-20);">
      <h4 style="margin-bottom: var(--space-12); font-size: var(--font-size-base); font-weight: var(--font-weight-semibold);">Description</h4>
      <p style="color: var(--color-text-secondary); line-height: 1.6;">${material.description || 'No description provided'}</p>
    </div>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-16); margin-bottom: var(--space-20);">
      <div>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">File Type</div>
        <div style="font-weight: var(--font-weight-medium);">${material.fileType.toUpperCase()}</div>
      </div>
      <div>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">File Size</div>
        <div style="font-weight: var(--font-weight-medium);">${sizeInMB} MB</div>
      </div>
      <div>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">Upload Date</div>
        <div style="font-weight: var(--font-weight-medium);">${uploadDate}</div>
      </div>
      <div>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">Uploaded By</div>
        <div style="font-weight: var(--font-weight-medium);">${material.uploadedBy}</div>
      </div>
    </div>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-16); margin-bottom: var(--space-24);">
      <div style="text-align: center; padding: var(--space-16); background-color: var(--color-bg-3); border-radius: var(--radius-base);">
        <div style="font-size: var(--font-size-3xl); font-weight: var(--font-weight-bold); color: var(--color-primary);">${material.views}</div>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-top: var(--space-4);">Views</div>
      </div>
      <div style="text-align: center; padding: var(--space-16); background-color: var(--color-bg-3); border-radius: var(--radius-base);">
        <div style="font-size: var(--font-size-3xl); font-weight: var(--font-weight-bold); color: var(--color-primary);">${material.downloads}</div>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-top: var(--space-4);">Downloads</div>
      </div>
    </div>
    
    <div style="display: flex; gap: var(--space-12);">
      <button class="btn btn-primary" onclick="downloadMaterial('${material.id}')" style="flex: 1;">⬇️ Download</button>
      <button class="btn btn-secondary" onclick="shareMaterial('${material.id}')" style="flex: 1;">🔗 Copy Link</button>
    </div>
  `;
  
  document.getElementById('detail-title').textContent = material.name;
  document.getElementById('detail-content').innerHTML = content;
  openModal('detail-modal');
}

// View material
function viewMaterial(materialId) {
  showMaterialDetail(materialId);
}

// Download materialconst BASE_URL = "http://localhost:3001";

const BASE_URL = "http://localhost:3001";

function downloadMaterial(materialId) {
    materialId = Number(materialId);

    const material = appData.materials.find(m => m.id === materialId);
    if (!material) {
        console.log("Material not found:", materialId);
        return;
    }

    const BASE_URL = "http://127.0.0.1:3001";
    const fileUrl = `${BASE_URL}${material.file_path.replace(/\\/g, "/")}`;

    console.log("Downloading:", fileUrl);

    // Works 100%, NO about:blank, NO popup
    window.location.href = fileUrl;
}




// Share material
function shareMaterial(materialId) {
  const material = appData.materials.find(m => m.id === materialId);
  if (!material) return;
  
  const shareUrl = `${window.location.origin}?material=${materialId}`;
  
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(() => {
      showNotification('Share link copied to clipboard!', 'success');
    });
  } else {
    showNotification(`Share link: ${shareUrl}`, 'success');
  }
}





// Modal functions
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
  
  if (modalId === 'note-modal') {
    currentMaterialForNote = null;
    document.getElementById('note-input').value = '';
  }
}

window.closeModal = closeModal;
window.downloadMaterial = downloadMaterial;
window.shareMaterial = shareMaterial;
window.showMaterialDetail = showMaterialDetail;

// Notification
function showNotification(message, type) {
  const notif = document.createElement('div');
  notif.textContent = message;
  notif.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background: ${type === 'success' ? 'var(--color-success)' : 'var(--color-error)'};
    color: white;
    padding: var(--space-16) var(--space-24);
    border-radius: var(--radius-base);
    font-size: var(--font-size-base);
    z-index: 10000;
    box-shadow: var(--shadow-lg);
    animation: slideIn 0.3s ease-out;
  `;
  document.body.appendChild(notif);
  
  setTimeout(() => {
    notif.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Initialize on load
window.addEventListener('DOMContentLoaded', initApp);
