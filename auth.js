/**
 * Authentication Module
 * Handles login, registration, and session management
 */

const Auth = {
    init() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        
        if (loginForm) {
            loginForm.onsubmit = (e) => this.handleLogin(e);
        }
        
        if (registerForm) {
            registerForm.onsubmit = (e) => this.handleRegister(e);
        }

        // View Toggling
        const showRegister = document.getElementById('show-register');
        const showLogin = document.getElementById('show-login');
        
        if (showRegister && showLogin) {
            showRegister.onclick = () => {
                document.getElementById('login-view').classList.add('hidden-view');
                document.getElementById('register-view').classList.remove('hidden-view');
            };
            showLogin.onclick = () => {
                document.getElementById('register-view').classList.add('hidden-view');
                document.getElementById('login-view').classList.remove('hidden-view');
            };
        }
    },

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        
        const users = JSON.parse(localStorage.getItem('users')) || {};
        const user = users[email];

        if (user && user.password === password) {
            showToast(`مرحباً بك مجدداً يا ${user.name}! 🎉`, 'success');
            localStorage.setItem('currentUser', JSON.stringify({ email: user.email, name: user.name }));
            
            const btn = document.getElementById('login-btn');
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الدخول...';
            btn.disabled = true;

            setTimeout(() => window.location.href = 'dashboard.html', 1000);
        } else {
            showToast('البريد الإلكتروني أو كلمة المرور غير صحيحة ❌', 'error');
        }
    },

    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;

        const users = JSON.parse(localStorage.getItem('users')) || {};

        if (users[email]) {
            showToast('البريد الإلكتروني مسجل مسبقاً! ⚠️', 'warning');
            return;
        }

        // Create User
        users[email] = { name, email, password, files: [] };
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('currentUser', JSON.stringify({ email, name }));

        showToast('تم إنشاء الحساب بنجاح! 🚀', 'success');
        
        const btn = document.getElementById('register-btn');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحويل...';
        btn.disabled = true;

        setTimeout(() => window.location.href = 'dashboard.html', 1000);
    }
};

window.Auth = Auth;
