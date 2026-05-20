// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// State Management
let currentDiseases = [];
let editingDiseaseId = null;

// DOM Elements
const diseaseForm = document.getElementById('diseaseForm');
const diseaseTableBody = document.getElementById('diseaseTableBody');
const formTitle = document.getElementById('formTitle');
const submitBtnText = document.getElementById('submitBtnText');
const cancelBtn = document.getElementById('cancelBtn');
const searchInput = document.getElementById('searchInput');
const severityFilter = document.getElementById('severityFilter');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const deleteModal = document.getElementById('deleteModal');
const deleteDiseaseName = document.getElementById('deleteDiseaseName');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const logoutBtn = document.getElementById('logoutBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadDiseases();
    setupEventListeners();
    checkAuth();
});

// Check Authentication
function checkAuth() {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.href = 'login.html';
    }
}

// Event Listeners
function setupEventListeners() {
    diseaseForm.addEventListener('submit', handleFormSubmit);
    cancelBtn.addEventListener('click', resetForm);
    searchBtn.addEventListener('click', handleSearch);
    resetBtn.addEventListener('click', handleReset);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    logoutBtn.addEventListener('click', handleLogout);
}

// CRUD Operations

// CREATE & UPDATE
async function handleFormSubmit(e) {
    e.preventDefault();

    const diseaseData = {
        name: document.getElementById('diseaseName').value,
        description: document.getElementById('diseaseDescription').value,
        symptoms: document.getElementById('diseaseSymptoms').value,
        treatment: document.getElementById('diseaseTreatment').value,
        image_url: document.getElementById('diseaseImage').value,
        severity: document.getElementById('diseaseSeverity').value
    };

    try {
        let response;
        if (editingDiseaseId) {
            // UPDATE
            response = await fetch(`${API_BASE_URL}/diseases/${editingDiseaseId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify(diseaseData)
            });
        } else {
            // CREATE
            response = await fetch(`${API_BASE_URL}/diseases`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                },
                body: JSON.stringify(diseaseData)
            });
        }

        if (response.ok) {
            showNotification(
                editingDiseaseId ? 'อัปเดตข้อมูลสำเร็จ!' : 'เพิ่มข้อมูลสำเร็จ!',
                'success'
            );
            resetForm();
            loadDiseases();
        } else {
            const error = await response.json();
            showNotification(`เกิดข้อผิดพลาด: ${error.message}`, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์', 'error');
    }
}

// READ
async function loadDiseases() {
    try {
        diseaseTableBody.innerHTML = '<tr><td colspan="7" class="loading">กำลังโหลดข้อมูล...</td></tr>';

        const response = await fetch(`${API_BASE_URL}/diseases`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            }
        });

        if (response.ok) {
            currentDiseases = await response.json();
            renderTable(currentDiseases);
            updateStatistics(currentDiseases);
        } else {
            throw new Error('Failed to load diseases');
        }
    } catch (error) {
        console.error('Error loading diseases:', error);
        diseaseTableBody.innerHTML = '<tr><td colspan="7" class="no-data">ไม่สามารถโหลดข้อมูลได้</td></tr>';
    }
}

// DELETE
async function deleteDisease(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/diseases/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
            }
        });

        if (response.ok) {
            showNotification('ลบข้อมูลสำเร็จ!', 'success');
            loadDiseases();
            closeDeleteModal();
        } else {
            showNotification('ไม่สามารถลบข้อมูลได้', 'error');
        }
    } catch (error) {
        console.error('Error deleting disease:', error);
        showNotification('เกิดข้อผิดพลาดในการลบข้อมูล', 'error');
    }
}

// UI Functions

function renderTable(diseases) {
    if (diseases.length === 0) {
        diseaseTableBody.innerHTML = '<tr><td colspan="7" class="no-data">ไม่พบข้อมูล</td></tr>';
        document.getElementById('totalRecords').textContent = 'ทั้งหมด: 0 รายการ';
        return;
    }

    diseaseTableBody.innerHTML = diseases.map(disease => `
        <tr>
            <td>${disease.id}</td>
            <td><strong>${disease.name}</strong></td>
            <td>${truncateText(disease.description, 50)}</td>
            <td>${truncateText(disease.symptoms || '-', 40)}</td>
            <td>
                <span class="severity-badge severity-${disease.severity}">
                    ${getSeverityText(disease.severity)}
                </span>
            </td>
            <td>
                ${disease.image_url ? 
                    `<img src="${disease.image_url}" alt="${disease.name}" class="disease-image">` : 
                    '-'
                }
            </td>
            <td>
                <button class="btn-edit" onclick="editDisease(${disease.id})">แก้ไข</button>
                <button class="btn-danger" onclick="confirmDelete(${disease.id}, '${disease.name}')">ลบ</button>
            </td>
        </tr>
    `).join('');

    document.getElementById('totalRecords').textContent = `ทั้งหมด: ${diseases.length} รายการ`;
}

function editDisease(id) {
    const disease = currentDiseases.find(d => d.id === id);
    if (!disease) return;

    editingDiseaseId = id;
    document.getElementById('diseaseId').value = id;
    document.getElementById('diseaseName').value = disease.name;
    document.getElementById('diseaseDescription').value = disease.description;
    document.getElementById('diseaseSymptoms').value = disease.symptoms || '';
    document.getElementById('diseaseTreatment').value = disease.treatment || '';
    document.getElementById('diseaseImage').value = disease.image_url || '';
    document.getElementById('diseaseSeverity').value = disease.severity;

    formTitle.textContent = 'แก้ไขข้อมูลโรคพืช';
    submitBtnText.textContent = 'อัปเดต';

    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
    diseaseForm.reset();
    editingDiseaseId = null;
    document.getElementById('diseaseId').value = '';
    formTitle.textContent = 'เพิ่มโรคพืชใหม่';
    submitBtnText.textContent = 'บันทึก';
}

function confirmDelete(id, name) {
    deleteDiseaseName.textContent = name;
    deleteModal.classList.add('active');
    
    confirmDeleteBtn.onclick = () => deleteDisease(id);
}

function closeDeleteModal() {
    deleteModal.classList.remove('active');
}

// Search & Filter
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const severity = severityFilter.value;

    let filtered = currentDiseases;

    if (searchTerm) {
        filtered = filtered.filter(disease => 
            disease.name.toLowerCase().includes(searchTerm) ||
            disease.description.toLowerCase().includes(searchTerm)
        );
    }

    if (severity) {
        filtered = filtered.filter(disease => disease.severity === severity);
    }

    renderTable(filtered);
}

function handleReset() {
    searchInput.value = '';
    severityFilter.value = '';
    renderTable(currentDiseases);
}

// Statistics
function updateStatistics(diseases) {
    const stats = {
        total: diseases.length,
        low: diseases.filter(d => d.severity === 'low').length,
        medium: diseases.filter(d => d.severity === 'medium').length,
        high: diseases.filter(d => d.severity === 'high').length
    };

    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statLow').textContent = stats.low;
    document.getElementById('statMedium').textContent = stats.medium;
    document.getElementById('statHigh').textContent = stats.high;
}

// Helper Functions
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function getSeverityText(severity) {
    const severityMap = {
        low: 'ต่ำ',
        medium: 'ปานกลาง',
        high: 'สูง'
    };
    return severityMap[severity] || severity;
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function handleLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = 'login.html';
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);