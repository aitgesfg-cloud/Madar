/**
 * Application Entry Point — Main Script
 * Integrates all modules and initializes the platform
 */

// Load dependencies first (in a real app, use ES Modules/Bundler)
// Since this is a simple local environment, we assume script tags or sequential loading
// In this final refactor, we provide the main initialization logic.

document.addEventListener('DOMContentLoaded', () => {
    // 1. Load Modules (Assuming they are already appended to window)
    const modules = ['VFS', 'UI', 'Uploader', 'Geo', 'Auth'];
    
    // 2. Initialize Core Logic
    if (window.VFS) VFS.init();
    
    // 3. Initialize UI Components
    if (window.UI) UI.init();
    
    // 4. Initialize Specialized Systems
    if (window.Uploader) Uploader.init();
    if (window.Geo) Geo.init();
    if (window.Auth) Auth.init();

    // 5. Global Utilities & Event Handlers
    initGlobalAuth();
});

// --- Global Notification System ---
window.showToast = (message, type = 'info', duration = 3500) => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '<i class="fas fa-check-circle"></i>',
        error: '<i class="fas fa-exclamation-circle"></i>',
        info: '<i class="fas fa-info-circle"></i>',
        warning: '<i class="fas fa-exclamation-triangle"></i>'
    };
    
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.className += ' hide';
        setTimeout(() => toast.remove(), 300);
    }, duration);
};

// --- Authentication Mock / Logic ---
function initGlobalAuth() {
    // Simplified logic for this demo (based on original script logic)
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const navAvatar = document.getElementById('nav-avatar');
    const navUserName = document.getElementById('nav-user-name');
    
    if (user && navAvatar && navUserName) {
        navUserName.textContent = user.name;
        navAvatar.textContent = user.name.charAt(0).toUpperCase();
        
        const welcomeEl = document.getElementById('dash-welcome');
        if (welcomeEl) welcomeEl.textContent = `أهلاً بك، ${user.name.split(' ')[0]}!`;
    }
}

// Global Logout (if needed)
window.logoutUser = () => {
    localStorage.removeItem('currentUser');
    showToast('تم تسجيل الخروج بنجاح 👋', 'info');
    setTimeout(() => window.location.href = 'index.html', 1000);
};

// --- Performance Optimizations ---
// Minimize DOM re-renders by using DocumentFragments or state-based rendering (implemented in UI.js)

// Lazy Loading simulation for file manager images
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && entry.target.dataset.src) {
            entry.target.src = entry.target.dataset.src;
            observer.unobserve(entry.target);
        }
    });
});

window.setupLazyLoading = () => {
    document.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));
};
