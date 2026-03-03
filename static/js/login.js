class LoginManager {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.capturedImage = null;
        this.isLoading = false;
        
        this.init();
    }
    
    async init() {
        try {
            this.video = await setupWebcam('video');
            this.canvas = document.getElementById('canvas');
            this.setupEventListeners();
        } catch (error) {
            showMessage('message', 'Error accessing webcam. Please check permissions.', 'error');
        }
    }
    
    setupEventListeners() {
        document.getElementById('capture').addEventListener('click', () => {
            this.captureFace();
        });
        
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            this.handleLogin(e);
        });
    }
    
    captureFace() {
        if (!this.video) {
            showMessage('message', 'Webcam not available.', 'error');
            return;
        }
        
        this.capturedImage = captureFrame(this.video, 'canvas');
        showMessage('message', 'Face captured successfully!', 'success');
    }
    
    async handleLogin(e) {
        e.preventDefault();
        
        if (this.isLoading) return;
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Validate form
        const validationError = validateForm(username, password);
        if (validationError) {
            showMessage('message', validationError, 'error');
            return;
        }
        
        if (!this.capturedImage) {
            showMessage('message', 'Please capture your face first.', 'error');
            return;
        }
        
        this.setLoading(true);
        
        const formData = {
            username: username,
            password: password,
            faceImage: this.capturedImage
        };
        
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('message', 'Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1000);
            } else {
                showMessage('message', result.message, 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showMessage('message', 'Login failed. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }
    
    setLoading(loading) {
        this.isLoading = loading;
        const submitBtn = document.querySelector('#loginForm .btn');
        
        if (loading) {
            submitBtn.innerHTML = '<div class="loading"></div> Authenticating...';
            submitBtn.disabled = true;
        } else {
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            submitBtn.disabled = false;
        }
    }
}

// Initialize login manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
});