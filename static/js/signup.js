class SignupManager {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.capturedImages = [];
        this.autoCaptureInterval = null;
        this.isLoading = false;
        
        this.init();
    }
    
    async init() {
        try {
            this.video = await setupWebcam('video');
            this.canvas = document.getElementById('canvas');
            this.setupEventListeners();
            this.updateCaptureCount();
        } catch (error) {
            showMessage('message', 'Error accessing webcam. Please check permissions.', 'error');
        }
    }
    
    setupEventListeners() {
        document.getElementById('capture').addEventListener('click', () => {
            this.captureFace();
        });
        
        document.getElementById('startCapture').addEventListener('click', () => {
            this.toggleAutoCapture();
        });
        
        document.getElementById('signupForm').addEventListener('submit', (e) => {
            this.handleSignup(e);
        });
    }
    
    captureFace() {
        if (!this.video) {
            showMessage('message', 'Webcam not available.', 'error');
            return;
        }
        
        const imageData = captureFrame(this.video, 'canvas');
        this.capturedImages.push(imageData);
        this.updateCaptureCount();
        
        showMessage('message', `Face captured! Total: ${this.capturedImages.length}`, 'success');
    }
    
    toggleAutoCapture() {
        const autoCaptureBtn = document.getElementById('startCapture');
        
        if (this.autoCaptureInterval) {
            clearInterval(this.autoCaptureInterval);
            this.autoCaptureInterval = null;
            autoCaptureBtn.innerHTML = '<i class="fas fa-video"></i> Start Auto Capture';
            autoCaptureBtn.classList.remove('stop');
            showMessage('message', 'Auto capture stopped.', 'success');
        } else {
            if (this.capturedImages.length >= 10) {
                showMessage('message', 'Maximum 10 faces already captured.', 'error');
                return;
            }
            
            this.autoCaptureInterval = setInterval(() => {
                if (this.capturedImages.length < 10) {
                    this.captureFace();
                } else {
                    this.toggleAutoCapture();
                    showMessage('message', 'Captured 10 faces. Auto capture stopped.', 'success');
                }
            }, 1000);
            
            autoCaptureBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Auto Capture';
            autoCaptureBtn.classList.add('stop');
            showMessage('message', 'Auto capture started...', 'success');
        }
    }
    
    updateCaptureCount() {
        const countElement = document.getElementById('captureCount');
        countElement.textContent = `Faces captured: ${this.capturedImages.length}`;
        
        // Update color based on count
        if (this.capturedImages.length >= 3) {
            countElement.style.color = '#4CAF50';
        } else {
            countElement.style.color = '#f44336';
        }
    }
    
    async handleSignup(e) {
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
        
        if (this.capturedImages.length < 3) {
            showMessage('message', 'Please capture at least 3 face images for better recognition.', 'error');
            return;
        }
        
        this.setLoading(true);
        
        const formData = {
            username: username,
            password: password,
            faceImages: this.capturedImages
        };
        
        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('message', 'Registration successful! Redirecting to login...', 'success');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 2000);
            } else {
                showMessage('message', result.message, 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            showMessage('message', 'Registration failed. Please try again.', 'error');
        } finally {
            this.setLoading(false);
        }
    }
    
    setLoading(loading) {
        this.isLoading = loading;
        const submitBtn = document.querySelector('#signupForm .btn');
        
        if (loading) {
            submitBtn.innerHTML = '<div class="loading"></div> Registering...';
            submitBtn.disabled = true;
        } else {
            submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> Sign Up';
            submitBtn.disabled = false;
        }
    }
}

// Initialize signup manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SignupManager();
});