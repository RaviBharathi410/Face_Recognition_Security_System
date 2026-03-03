from flask import Flask, render_template, request, jsonify, redirect, url_for, session
import cv2
import numpy as np
import os
import pickle
import base64
from datetime import datetime
import sqlite3

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'

# Initialize face recognition
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Create directories
if not os.path.exists('dataset'):
    os.makedirs('dataset')
if not os.path.exists('static'):
    os.makedirs('static')

# Database setup
def init_db():
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  username TEXT UNIQUE NOT NULL,
                  password TEXT NOT NULL,
                  face_encoding_path TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    conn.commit()
    conn.close()

init_db()

@app.route('/')
def index():
    return redirect(url_for('login'))

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/signup')
def signup():
    return render_template('signup.html')

@app.route('/dashboard')
def dashboard():
    if 'user_id' in session:
        return render_template('dashboard.html', username=session['username'])
    return redirect(url_for('login'))

@app.route('/api/signup', methods=['POST'])
def api_signup():
    try:
        data = request.json
        username = data['username']
        password = data['password']
        face_images = data['faceImages']  # Array of base64 images
        
        # Save user to database
        conn = sqlite3.connect('users.db')
        c = conn.cursor()
        
        # Check if username exists
        c.execute("SELECT id FROM users WHERE username = ?", (username,))
        if c.fetchone():
            return jsonify({'success': False, 'message': 'Username already exists'})
        
        # Process face images
        face_encodings = []
        for i, img_data in enumerate(face_images):
            # Convert base64 to image
            img_data = img_data.split(',')[1]
            img_bytes = base64.b64decode(img_data)
            img_array = np.frombuffer(img_bytes, dtype=np.uint8)
            img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
            
            # Convert to grayscale
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Detect faces
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)
            
            for (x, y, w, h) in faces:
                face = gray[y:y+h, x:x+w]
                face = cv2.resize(face, (100, 100))
                
                # Save face image
                face_filename = f"dataset/{username}_face_{i}.jpg"
                cv2.imwrite(face_filename, face)
                face_encodings.append(face_filename)
        
        if not face_encodings:
            return jsonify({'success': False, 'message': 'No faces detected during registration'})
        
        # Save user to database
        face_encoding_path = f"dataset/{username}_encodings.pkl"
        with open(face_encoding_path, 'wb') as f:
            pickle.dump(face_encodings, f)
        
        c.execute("INSERT INTO users (username, password, face_encoding_path) VALUES (?, ?, ?)",
                 (username, password, face_encoding_path))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Registration successful'})
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/login', methods=['POST'])
def api_login():
    try:
        data = request.json
        username = data['username']
        password = data['password']
        face_image = data['faceImage']  # Single base64 image for login
        
        # Verify user credentials
        conn = sqlite3.connect('users.db')
        c = conn.cursor()
        c.execute("SELECT id, password, face_encoding_path FROM users WHERE username = ?", (username,))
        user = c.fetchone()
        
        if not user:
            return jsonify({'success': False, 'message': 'User not found'})
        
        user_id, db_password, face_encoding_path = user
        
        if password != db_password:
            return jsonify({'success': False, 'message': 'Invalid password'})
        
        # Face recognition
        if face_encoding_path and os.path.exists(face_encoding_path):
            # Load stored face encodings
            with open(face_encoding_path, 'rb') as f:
                stored_faces = pickle.load(f)
            
            # Convert base64 to image
            img_data = face_image.split(',')[1]
            img_bytes = base64.b64decode(img_data)
            img_array = np.frombuffer(img_bytes, dtype=np.uint8)
            img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
            
            # Process current face
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(faces) == 0:
                return jsonify({'success': False, 'message': 'No face detected'})
            
            # Simple face matching (you can replace this with more sophisticated recognition)
            for (x, y, w, h) in faces:
                current_face = gray[y:y+h, x:x+w]
                current_face = cv2.resize(current_face, (100, 100))
                
                # Compare with stored faces
                match_found = False
                for stored_face_path in stored_faces:
                    stored_face = cv2.imread(stored_face_path, cv2.IMREAD_GRAYSCALE)
                    if stored_face is not None:
                        # Simple template matching
                        result = cv2.matchTemplate(current_face, stored_face, cv2.TM_CCOEFF_NORMED)
                        _, max_val, _, _ = cv2.minMaxLoc(result)
                        
                        if max_val > 0.6:  # Threshold for face matching
                            match_found = True
                            break
                
                if match_found:
                    session['user_id'] = user_id
                    session['username'] = username
                    return jsonify({'success': True, 'message': 'Login successful'})
        
        return jsonify({'success': False, 'message': 'Face recognition failed'})
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

if __name__ == '__main__':
    app.run(debug=True)