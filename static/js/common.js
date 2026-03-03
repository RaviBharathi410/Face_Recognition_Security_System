// Common utility functions
function showMessage(elementId, message, type) {
    const messageDiv = document.getElementById(elementId);
    messageDiv.innerHTML = `<div class="message ${type}">${message}</div>`;
    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 5000);
}

function setupWebcam(videoElementId) {
    const video = document.getElementById(videoElementId);
    
    return new Promise((resolve, reject) => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                video.srcObject = stream;
                video.onloadedmetadata = () => {
                    resolve(video);
                };
            })
            .catch(error => {
                console.error('Error accessing webcam:', error);
                reject(error);
            });
    });
}

function captureFrame(videoElement, canvasElement) {
    const canvas = document.getElementById(canvasElement);
    const context = canvas.getContext('2d');
    
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/jpeg');
}

function validateForm(username, password) {
    if (!username || !password) {
        return 'Please fill in all fields';
    }
    
    if (username.length < 3) {
        return 'Username must be at least 3 characters long';
    }
    
    if (password.length < 6) {
        return 'Password must be at least 6 characters long';
    }
    
    return null;
}