// Real-time data fetching
let studentsData = [];

// Fetch student data from database
async function fetchStudentData() {
    try {
        console.log('Starting to fetch student data...');

        // Fetch all students
        const studentsResponse = await fetch('http://localhost:3001/api/students');
        if (!studentsResponse.ok) {
            throw new Error(`Students API failed: ${studentsResponse.status} - ${studentsResponse.statusText}`);
        }
        const students = await studentsResponse.json();
        console.log('Fetched students:', students.length, students);

        if (students.length === 0) {
            console.warn('No students found in database');
            studentsData = [];
            filteredData = [];
            return;
        }

        // Fetch marks for each student and combine data
        const studentMarksPromises = students.map(async (student) => {
            try {
                console.log(`Fetching marks for student ${student.id} (${student.full_name})`);
                const marksResponse = await fetch(`http://localhost:3001/api/student/${student.id}/marks`);
                if (!marksResponse.ok) {
                    console.warn(`Marks API failed for student ${student.id}: ${marksResponse.status} - ${marksResponse.statusText}`);
                    return [];
                }
                const marks = await marksResponse.json();
                console.log(`Student ${student.id} has ${marks.length} marks:`, marks);

                // Create entries for each mark record
                return marks.map(mark => ({
                    id: `${student.id}-${mark.id}`,
                    name: student.full_name,
                    class: student.class,
                    subject: mark.subject,
                    marks: mark.marks,
                    category: getCategory(mark.marks)
                }));
            } catch (error) {
                console.error(`Error fetching marks for student ${student.id}:`, error);
                return [];
            }
        });

        const studentMarksArrays = await Promise.all(studentMarksPromises);
        studentsData = studentMarksArrays.flat();
        filteredData = [...studentsData];

        console.log('Final student data:', studentsData.length, 'records');
        console.log('Complete data:', studentsData);

        // Populate subject filter with actual subjects from database
        populateSubjectFilter();

        if (studentsData.length === 0) {
            console.warn('No marks data found for any students');
        }
    } catch (error) {
        console.error('Error fetching student data:', error);
        alert('Failed to load student data. Please check if the server is running. Error: ' + error.message);
        studentsData = [];
        filteredData = [];
    }
}

// Populate subject filter dropdown with actual subjects from database
function populateSubjectFilter() {
    const subjectFilter = document.getElementById('subjectFilter');
    if (!subjectFilter) return;

    // Get unique subjects from the data
    const subjects = [...new Set(studentsData.map(item => item.subject))].sort();

    // Clear existing options except "All Subjects"
    subjectFilter.innerHTML = '<option value="All Subjects">All Subjects</option>';

    // Add actual subjects from database
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject;
        option.textContent = subject;
        subjectFilter.appendChild(option);
    });

    console.log('Populated subject filter with:', subjects);
}

// Determine category based on marks
function getCategory(marks) {
    if (marks <= 40) {
        return 'Slow';
    } else if (marks <= 70) {
        return 'Medium';
    } else {
        return 'Fast';
    }
}

// State management
let filteredData = [...studentsData];
let currentSort = { field: null, ascending: true };
let currentPage = 1;
const itemsPerPage = 10;
let categoryChart = null;

// Show report panel
async function showReportPanel() {
    document.getElementById('reportContent').style.display = 'block';
    await fetchStudentData();
    generateReport();
}

// Apply filters
function applyFilters() {
    const subjectFilter = document.getElementById('subjectFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;

    filteredData = studentsData.filter(student => {
        const subjectMatch = subjectFilter === 'All Subjects' || student.subject === subjectFilter;
        const categoryMatch = categoryFilter === 'All' || student.category === categoryFilter;
        return subjectMatch && categoryMatch;
    });

    currentPage = 1;
    generateReport();
}

// Generate report
function generateReport() {
    document.getElementById('reportContent').style.display = 'block';
    generateSummaryCards();
    generateChart();
    renderTable();
}

// Generate summary cards
function generateSummaryCards() {
    const slowCount = filteredData.filter(s => s.category === 'Slow').length;
    const mediumCount = filteredData.filter(s => s.category === 'Medium').length;
    const fastCount = filteredData.filter(s => s.category === 'Fast').length;
    const total = filteredData.length;

    const cardsHTML = `
        <div class="summary-card slow">
            <div class="summary-card-label">Slow Learners</div>
            <div class="summary-card-value">${slowCount}</div>
            <div class="summary-card-percent">${total > 0 ? ((slowCount / total) * 100).toFixed(1) : 0}%</div>
        </div>
        <div class="summary-card medium">
            <div class="summary-card-label">Medium Learners</div>
            <div class="summary-card-value">${mediumCount}</div>
            <div class="summary-card-percent">${total > 0 ? ((mediumCount / total) * 100).toFixed(1) : 0}%</div>
        </div>
        <div class="summary-card fast">
            <div class="summary-card-label">Fast Learners</div>
            <div class="summary-card-value">${fastCount}</div>
            <div class="summary-card-percent">${total > 0 ? ((fastCount / total) * 100).toFixed(1) : 0}%</div>
        </div>
    `;

    document.getElementById('summaryCards').innerHTML = cardsHTML;
}

// Generate chart
function generateChart() {
    const slowCount = filteredData.filter(s => s.category === 'Slow').length;
    const mediumCount = filteredData.filter(s => s.category === 'Medium').length;
    const fastCount = filteredData.filter(s => s.category === 'Fast').length;

    const ctx = document.getElementById('categoryChart');
    
    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Slow', 'Medium', 'Fast'],
            datasets: [{
                data: [slowCount, mediumCount, fastCount],
                backgroundColor: ['#FF6B6B', '#FFA500', '#4CAF50'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                title: {
                    display: true,
                    text: 'Student Performance Distribution',
                    font: {
                        size: 16,
                        weight: 'bold'
                    },
                    padding: 20
                }
            }
        }
    });
}

// Render table
function renderTable() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    const tbody = document.getElementById('tableBody');
    
    if (paginatedData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No data available. Please adjust your filters.</td></tr>';
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    const rows = paginatedData.map(student => `
        <tr>
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>${student.subject}</td>
            <td><span class="category-badge category-${student.category.toLowerCase()}">${student.category}</span></td>
            <td>${student.marks}</td>
        </tr>
    `).join('');

    tbody.innerHTML = rows;
    renderPagination();
}

// Render pagination
function renderPagination() {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    
    if (totalPages <= 1) {
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    const paginationHTML = `
        <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Previous</button>
        <span>Page ${currentPage} of ${totalPages}</span>
        <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>
    `;

    document.getElementById('pagination').innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        renderTable();
    }
}

// Sort table
function sortTable(field) {
    if (currentSort.field === field) {
        currentSort.ascending = !currentSort.ascending;
    } else {
        currentSort.field = field;
        currentSort.ascending = true;
    }

    filteredData.sort((a, b) => {
        let aValue = a[field];
        let bValue = b[field];

        if (field === 'marks') {
            return currentSort.ascending ? aValue - bValue : bValue - aValue;
        }

        aValue = aValue.toString().toLowerCase();
        bValue = bValue.toString().toLowerCase();

        if (aValue < bValue) return currentSort.ascending ? -1 : 1;
        if (aValue > bValue) return currentSort.ascending ? 1 : -1;
        return 0;
    });

    currentPage = 1;
    renderTable();
}

// Reset filters
function resetFilters() {
    document.getElementById('subjectFilter').value = 'All Subjects';
    document.getElementById('categoryFilter').value = 'All';
    filteredData = [...studentsData];
    currentPage = 1;
    currentSort = { field: null, ascending: true };
    generateReport();
}

// Show preview modal
function showPreview() {
    if (filteredData.length === 0) {
        alert('No data to preview. Please adjust your filters.');
        return;
    }

    const subjectFilter = document.getElementById('subjectFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;
    const today = new Date().toLocaleDateString('en-IN', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });

    const slowCount = filteredData.filter(s => s.category === 'Slow').length;
    const mediumCount = filteredData.filter(s => s.category === 'Medium').length;
    const fastCount = filteredData.filter(s => s.category === 'Fast').length;
    const total = filteredData.length;

    const previewHTML = `
        <div style="padding: 20px;">
            <h1 style="text-align: center; margin-bottom: 20px; color: var(--color-text);">Student Performance Report</h1>
            <p style="text-align: center; color: var(--color-text-secondary); margin-bottom: 30px;">Generated on: ${today}</p>
            
            <div style="margin-bottom: 30px; padding: 15px; background-color: var(--color-background); border-radius: 8px;">
                <h3 style="margin-bottom: 10px; color: var(--color-text);">Filter Details</h3>
                <p style="margin: 5px 0; color: var(--color-text);"><strong>Subject:</strong> ${subjectFilter}</p>
                <p style="margin: 5px 0; color: var(--color-text);"><strong>Classification:</strong> ${categoryFilter}</p>
                <p style="margin: 5px 0; color: var(--color-text);"><strong>Total Students:</strong> ${total}</p>
            </div>

            <div style="margin-bottom: 30px;">
                <h3 style="margin-bottom: 15px; color: var(--color-text);">Summary Statistics</h3>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                    <div style="padding: 15px; background-color: rgba(255, 107, 107, 0.1); border-left: 4px solid #FF6B6B; border-radius: 8px;">
                        <div style="font-size: 12px; color: var(--color-text-secondary);">Slow Learners</div>
                        <div style="font-size: 24px; font-weight: bold; color: var(--color-text);">${slowCount}</div>
                        <div style="font-size: 12px; color: var(--color-text-secondary);">${total > 0 ? ((slowCount / total) * 100).toFixed(1) : 0}%</div>
                    </div>
                    <div style="padding: 15px; background-color: rgba(255, 165, 0, 0.1); border-left: 4px solid #FFA500; border-radius: 8px;">
                        <div style="font-size: 12px; color: var(--color-text-secondary);">Medium Learners</div>
                        <div style="font-size: 24px; font-weight: bold; color: var(--color-text);">${mediumCount}</div>
                        <div style="font-size: 12px; color: var(--color-text-secondary);">${total > 0 ? ((mediumCount / total) * 100).toFixed(1) : 0}%</div>
                    </div>
                    <div style="padding: 15px; background-color: rgba(76, 175, 80, 0.1); border-left: 4px solid #4CAF50; border-radius: 8px;">
                        <div style="font-size: 12px; color: var(--color-text-secondary);">Fast Learners</div>
                        <div style="font-size: 24px; font-weight: bold; color: var(--color-text);">${fastCount}</div>
                        <div style="font-size: 12px; color: var(--color-text-secondary);">${total > 0 ? ((fastCount / total) * 100).toFixed(1) : 0}%</div>
                    </div>
                </div>
            </div>

            <div>
                <h3 style="margin-bottom: 15px; color: var(--color-text);">Student Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead style="background-color: var(--color-secondary);">
                        <tr>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--color-border);">Student Name</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--color-border);">Class</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--color-border);">Subject</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--color-border);">Category</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid var(--color-border);">Marks</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredData.map(student => `
                            <tr>
                                <td style="padding: 12px; border-bottom: 1px solid var(--color-border);">${student.name}</td>
                                <td style="padding: 12px; border-bottom: 1px solid var(--color-border);">${student.class}</td>
                                <td style="padding: 12px; border-bottom: 1px solid var(--color-border);">${student.subject}</td>
                                <td style="padding: 12px; border-bottom: 1px solid var(--color-border);">${student.category}</td>
                                <td style="padding: 12px; border-bottom: 1px solid var(--color-border);">${student.marks}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.getElementById('previewContent').innerHTML = previewHTML;
    document.getElementById('previewModal').classList.add('active');
}

// Close preview modal
function closePreview() {
    document.getElementById('previewModal').classList.remove('active');
}

// Download PDF - Completely rewritten with simple programmatic approach
function downloadPDF() {
    console.log('PDF Download button clicked');
    
    if (filteredData.length === 0) {
        alert('No data to export. Please adjust your filters.');
        return;
    }

    try {
        console.log('Starting PDF generation...');
        console.log('Data to process:', filteredData.length, 'students');
        
        // Show loading indicator
        const downloadBtn = document.querySelector('button[onclick="downloadPDF()"]');
        const originalText = downloadBtn ? downloadBtn.textContent : 'Download PDF';
        if (downloadBtn) {
            downloadBtn.disabled = true;
            downloadBtn.textContent = 'Generating PDF...';
        }

        // Get filter information
        const subjectFilter = document.getElementById('subjectFilter').value;
        const categoryFilter = document.getElementById('categoryFilter').value;
        const today = new Date();
        const dateString = today.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        const fileNameDate = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

        console.log('Filter info - Subject:', subjectFilter, 'Category:', categoryFilter);

        // Calculate statistics
        const slowCount = filteredData.filter(s => s.category === 'Slow').length;
        const mediumCount = filteredData.filter(s => s.category === 'Medium').length;
        const fastCount = filteredData.filter(s => s.category === 'Fast').length;
        const total = filteredData.length;

        console.log('Statistics - Slow:', slowCount, 'Medium:', mediumCount, 'Fast:', fastCount);

        // Check if jsPDF is loaded
        if (typeof window.jspdf === 'undefined') {
            throw new Error('jsPDF library not loaded');
        }

        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        console.log('jsPDF initialized');
        
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        let yPos = margin;

        // TITLE
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(19, 52, 59);
        doc.text('Student Performance Report', pageWidth / 2, yPos, { align: 'center' });
        yPos += 10;

        // DATE
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(98, 108, 113);
        doc.text(`Generated on: ${dateString}`, pageWidth / 2, yPos, { align: 'center' });
        yPos += 12;

        // FILTER INFO
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(19, 52, 59);
        doc.text('Filter Details:', margin, yPos);
        yPos += 6;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text(`Subject: ${subjectFilter}`, margin + 5, yPos);
        yPos += 5;
        doc.text(`Classification: ${categoryFilter}`, margin + 5, yPos);
        yPos += 5;
        doc.text(`Total Students: ${total}`, margin + 5, yPos);
        yPos += 12;

        // SUMMARY STATISTICS BOXES
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(19, 52, 59);
        doc.text('Summary Statistics:', margin, yPos);
        yPos += 8;

        const boxWidth = 50;
        const boxHeight = 22;
        const boxSpacing = 10;
        const startX = (pageWidth - (3 * boxWidth + 2 * boxSpacing)) / 2;

        // Slow Learners Box
        doc.setFillColor(255, 107, 107);
        doc.rect(startX, yPos, boxWidth, boxHeight, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Slow Learners', startX + boxWidth / 2, yPos + 6, { align: 'center' });
        doc.setFontSize(16);
        doc.text(slowCount.toString(), startX + boxWidth / 2, yPos + 13, { align: 'center' });
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`${total > 0 ? ((slowCount / total) * 100).toFixed(1) : 0}%`, startX + boxWidth / 2, yPos + 18, { align: 'center' });

        // Medium Learners Box
        doc.setFillColor(255, 165, 0);
        doc.rect(startX + boxWidth + boxSpacing, yPos, boxWidth, boxHeight, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Medium Learners', startX + boxWidth + boxSpacing + boxWidth / 2, yPos + 6, { align: 'center' });
        doc.setFontSize(16);
        doc.text(mediumCount.toString(), startX + boxWidth + boxSpacing + boxWidth / 2, yPos + 13, { align: 'center' });
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`${total > 0 ? ((mediumCount / total) * 100).toFixed(1) : 0}%`, startX + boxWidth + boxSpacing + boxWidth / 2, yPos + 18, { align: 'center' });

        // Fast Learners Box
        doc.setFillColor(76, 175, 80);
        doc.rect(startX + 2 * (boxWidth + boxSpacing), yPos, boxWidth, boxHeight, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text('Fast Learners', startX + 2 * (boxWidth + boxSpacing) + boxWidth / 2, yPos + 6, { align: 'center' });
        doc.setFontSize(16);
        doc.text(fastCount.toString(), startX + 2 * (boxWidth + boxSpacing) + boxWidth / 2, yPos + 13, { align: 'center' });
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(`${total > 0 ? ((fastCount / total) * 100).toFixed(1) : 0}%`, startX + 2 * (boxWidth + boxSpacing) + boxWidth / 2, yPos + 18, { align: 'center' });

        yPos += boxHeight + 15;

        // STUDENT DETAILS TABLE
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(19, 52, 59);
        doc.text('Student Details:', margin, yPos);
        yPos += 8;

        // Table setup
        const colWidths = [50, 25, 40, 28, 18];
        const tableWidth = colWidths.reduce((a, b) => a + b, 0);
        const tableStartX = (pageWidth - tableWidth) / 2;
        const rowHeight = 8;
        const headerHeight = 10;

        // Table header
        doc.setFillColor(33, 128, 141);
        doc.rect(tableStartX, yPos, tableWidth, headerHeight, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        
        const headers = ['Student Name', 'Class', 'Subject', 'Category', 'Marks'];
        let xPos = tableStartX;
        headers.forEach((header, i) => {
            doc.text(header, xPos + 3, yPos + 7);
            xPos += colWidths[i];
        });
        
        yPos += headerHeight;

        // Table rows
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        
        filteredData.forEach((student, index) => {
            // Check if we need a new page
            if (yPos > pageHeight - 30) {
                doc.addPage();
                yPos = margin;
                
                // Redraw header on new page
                doc.setFillColor(33, 128, 141);
                doc.rect(tableStartX, yPos, tableWidth, headerHeight, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(9);
                doc.setFont('helvetica', 'bold');
                
                xPos = tableStartX;
                headers.forEach((header, i) => {
                    doc.text(header, xPos + 3, yPos + 7);
                    xPos += colWidths[i];
                });
                
                yPos += headerHeight;
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(8);
            }
            
            // Alternating row colors
            if (index % 2 === 0) {
                doc.setFillColor(245, 245, 245);
                doc.rect(tableStartX, yPos, tableWidth, rowHeight, 'F');
            }
            
            // Row data
            doc.setTextColor(0, 0, 0);
            xPos = tableStartX;
            
            // Student name
            doc.text(student.name, xPos + 3, yPos + 5.5);
            xPos += colWidths[0];
            
            // Class
            doc.text(student.class, xPos + 3, yPos + 5.5);
            xPos += colWidths[1];
            
            // Subject
            doc.text(student.subject, xPos + 3, yPos + 5.5);
            xPos += colWidths[2];
            
            // Category (with colored background)
            const catX = xPos;
            let catColor;
            if (student.category === 'Slow') {
                catColor = [255, 107, 107];
            } else if (student.category === 'Medium') {
                catColor = [255, 165, 0];
            } else {
                catColor = [76, 175, 80];
            }
            
            doc.setFillColor(catColor[0], catColor[1], catColor[2]);
            doc.rect(catX + 2, yPos + 1.5, colWidths[3] - 4, rowHeight - 3, 'F');
            doc.setTextColor(255, 255, 255);
            doc.text(student.category, catX + colWidths[3] / 2, yPos + 5.5, { align: 'center' });
            doc.setTextColor(0, 0, 0);
            xPos += colWidths[3];
            
            // Marks
            doc.text(student.marks.toString(), xPos + colWidths[4] / 2, yPos + 5.5, { align: 'center' });
            
            yPos += rowHeight;
        });

        // Add border around table
        doc.setDrawColor(200, 200, 200);
        doc.rect(tableStartX, yPos - (filteredData.length * rowHeight) - headerHeight, tableWidth, (filteredData.length * rowHeight) + headerHeight);

        console.log('PDF content created successfully');

        // Generate filename
        const subjectPart = subjectFilter === 'All Subjects' ? 'AllSubjects' : subjectFilter.replace(/\s+/g, '');
        const filename = `StudentReport_${subjectPart}_${fileNameDate}.pdf`;

        console.log('Saving PDF as:', filename);

        // Save the PDF
        doc.save(filename);

        console.log('PDF save method called successfully');
        
        // Reset button
        setTimeout(() => {
            if (downloadBtn) {
                downloadBtn.disabled = false;
                downloadBtn.textContent = originalText;
            }
            alert('PDF downloaded successfully!');
            closePreview();
        }, 500);

    } catch (error) {
        console.error('CRITICAL ERROR generating PDF:', error);
        console.error('Error stack:', error.stack);
        alert('Failed to generate PDF. Error: ' + error.message + '\n\nPlease check the browser console for details.');
        
        // Reset button
        const downloadBtn = document.querySelector('button[onclick="downloadPDF()"]');
        if (downloadBtn) {
            downloadBtn.disabled = false;
            downloadBtn.textContent = 'Download PDF';
        }
    }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    // Do nothing - wait for user to click Generate Report
});