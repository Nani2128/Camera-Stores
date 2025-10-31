from flask import Flask, request, jsonify, session
from flask_cors import CORS
from twilio.rest import Client
import sqlite3
import hashlib
import secrets
import os
from datetime import datetime, timedelta
import re

app = Flask(__name__)
app.secret_key = secrets.token_hex(16)
CORS(app)

# Twilio Configuration
TWILIO_ACCOUNT_SID = 'AC2733804068c55ef2513e0c10c648bdf7'
TWILIO_AUTH_TOKEN = '6856db1225c81ec1bb8be9977aafeca7'
TWILIO_PHONE_NUMBER = '+16504144962'
TWILIO_VERIFY_SID = 'VA_your_verify_service_sid'  # You'll need to create this in Twilio Console

client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

# Database setup
def init_db():
    conn = sqlite3.connect('camera_store.db')
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            phone_number TEXT UNIQUE NOT NULL,
            full_name TEXT,
            email TEXT,
            place TEXT,
            password_hash TEXT,
            is_verified BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # OTP sessions table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS otp_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            phone_number TEXT NOT NULL,
            otp_code TEXT NOT NULL,
            expires_at TIMESTAMP NOT NULL,
            is_used BOOLEAN DEFAULT FALSE,
            session_type TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def validate_phone(phone):
    """Validate phone number format"""
    pattern = r'^\+?1?[0-9]{10}$'
    return re.match(pattern, phone.replace('-', '').replace(' ', ''))

def validate_email(email):
    """Validate email format"""
    pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    return re.match(pattern, email)

def generate_otp():
    """Generate 6-digit OTP"""
    return secrets.randbelow(900000) + 100000

def send_otp_twilio(phone_number, otp_code):
    """Send OTP via Twilio SMS"""
    try:
        # Format phone number
        if not phone_number.startswith('+'):
            phone_number = '+1' + phone_number.replace('-', '').replace(' ', '')
        
        message = client.messages.create(
            body=f'Your Camera Store verification code is: {otp_code}. This code expires in 10 minutes.',
            from_=TWILIO_PHONE_NUMBER,
            to=phone_number
        )
        return True, message.sid
    except Exception as e:
        print(f"Twilio error: {str(e)}")
        return False, str(e)

@app.route('/api/send-otp', methods=['POST'])
def send_otp():
    """Send OTP for login or registration"""
    try:
        data = request.get_json()
        phone_number = data.get('phone_number', '').strip()
        session_type = data.get('type', 'login')  # 'login' or 'register'
        
        if not phone_number or not validate_phone(phone_number):
            return jsonify({'success': False, 'message': 'Invalid phone number format'}), 400
        
        # Format phone number
        phone_number = phone_number.replace('-', '').replace(' ', '')
        if len(phone_number) == 10:
            phone_number = '+1' + phone_number
        elif not phone_number.startswith('+'):
            phone_number = '+1' + phone_number
        
        conn = sqlite3.connect('camera_store.db')
        cursor = conn.cursor()
        
        # Check if user exists for login
        if session_type == 'login':
            cursor.execute('SELECT id FROM users WHERE phone_number = ?', (phone_number,))
            user = cursor.fetchone()
            if not user:
                conn.close()
                return jsonify({'success': False, 'message': 'Phone number not registered'}), 404
        
        # Check if user already exists for registration
        elif session_type == 'register':
            cursor.execute('SELECT id FROM users WHERE phone_number = ?', (phone_number,))
            user = cursor.fetchone()
            if user:
                conn.close()
                return jsonify({'success': False, 'message': 'Phone number already registered'}), 409
        
        # Generate OTP
        otp_code = generate_otp()
        expires_at = datetime.now() + timedelta(minutes=10)
        
        # Save OTP to database
        cursor.execute('''
            INSERT INTO otp_sessions (phone_number, otp_code, expires_at, session_type)
            VALUES (?, ?, ?, ?)
        ''', (phone_number, str(otp_code), expires_at, session_type))
        
        conn.commit()
        conn.close()
        
        # Send OTP via Twilio
        success, result = send_otp_twilio(phone_number, otp_code)
        
        if success:
            return jsonify({
                'success': True, 
                'message': 'OTP sent successfully',
                'phone_number': phone_number
            })
        else:
            return jsonify({'success': False, 'message': f'Failed to send OTP: {result}'}), 500
            
    except Exception as e:
        return jsonify({'success': False, 'message': f'Server error: {str(e)}'}), 500

@app.route('/api/verify-otp', methods=['POST'])
def verify_otp():
    """Verify OTP for login or registration"""
    try:
        data = request.get_json()
        phone_number = data.get('phone_number', '').strip()
        otp_code = data.get('otp_code', '').strip()
        session_type = data.get('type', 'login')
        
        if not phone_number or not otp_code:
            return jsonify({'success': False, 'message': 'Phone number and OTP are required'}), 400
        
        # Format phone number
        phone_number = phone_number.replace('-', '').replace(' ', '')
        if len(phone_number) == 10:
            phone_number = '+1' + phone_number
        elif not phone_number.startswith('+'):
            phone_number = '+1' + phone_number
        
        conn = sqlite3.connect('camera_store.db')
        cursor = conn.cursor()
        
        # Find valid OTP
        cursor.execute('''
            SELECT id, expires_at FROM otp_sessions 
            WHERE phone_number = ? AND otp_code = ? AND session_type = ? AND is_used = FALSE
            ORDER BY created_at DESC LIMIT 1
        ''', (phone_number, otp_code, session_type))
        
        otp_session = cursor.fetchone()
        
        if not otp_session:
            conn.close()
            return jsonify({'success': False, 'message': 'Invalid or expired OTP'}), 400
        
        # Check if OTP is expired
        expires_at = datetime.fromisoformat(otp_session[1])
        if datetime.now() > expires_at:
            conn.close()
            return jsonify({'success': False, 'message': 'OTP has expired'}), 400
        
        # Mark OTP as used
        cursor.execute('UPDATE otp_sessions SET is_used = TRUE WHERE id = ?', (otp_session[0],))
        
        if session_type == 'login':
            # Get user details
            cursor.execute('SELECT id, full_name, email, place FROM users WHERE phone_number = ?', (phone_number,))
            user = cursor.fetchone()
            
            if user:
                session['user_id'] = user[0]
                session['phone_number'] = phone_number
                conn.commit()
                conn.close()
                
                return jsonify({
                    'success': True,
                    'message': 'Login successful',
                    'user': {
                        'id': user[0],
                        'phone_number': phone_number,
                        'full_name': user[1],
                        'email': user[2],
                        'place': user[3]
                    }
                })
        
        elif session_type == 'register':
            # For registration, OTP verification is successful, but user details are needed
            conn.commit()
            conn.close()
            return jsonify({
                'success': True,
                'message': 'OTP verified successfully. Please complete registration.',
                'phone_number': phone_number,
                'next_step': 'complete_registration'
            })
        
        conn.close()
        return jsonify({'success': False, 'message': 'Invalid session type'}), 400
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Server error: {str(e)}'}), 500

@app.route('/api/complete-registration', methods=['POST'])
def complete_registration():
    """Complete user registration after OTP verification"""
    try:
        data = request.get_json()
        phone_number = data.get('phone_number', '').strip()
        full_name = data.get('full_name', '').strip()
        email = data.get('email', '').strip()
        place = data.get('place', '').strip()
        
        if not all([phone_number, full_name, place]):
            return jsonify({'success': False, 'message': 'Phone number, full name, and place are required'}), 400
        
        if email and not validate_email(email):
            return jsonify({'success': False, 'message': 'Invalid email format'}), 400
        
        # Format phone number
        phone_number = phone_number.replace('-', '').replace(' ', '')
        if len(phone_number) == 10:
            phone_number = '+1' + phone_number
        elif not phone_number.startswith('+'):
            phone_number = '+1' + phone_number
        
        conn = sqlite3.connect('camera_store.db')
        cursor = conn.cursor()
        
        # Check if user already exists
        cursor.execute('SELECT id FROM users WHERE phone_number = ?', (phone_number,))
        existing_user = cursor.fetchone()
        
        if existing_user:
            conn.close()
            return jsonify({'success': False, 'message': 'User already registered'}), 409
        
        # Create new user
        cursor.execute('''
            INSERT INTO users (phone_number, full_name, email, place, is_verified)
            VALUES (?, ?, ?, ?, TRUE)
        ''', (phone_number, full_name, email, place))
        
        user_id = cursor.lastrowid
        
        # Set session
        session['user_id'] = user_id
        session['phone_number'] = phone_number
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Registration completed successfully',
            'user': {
                'id': user_id,
                'phone_number': phone_number,
                'full_name': full_name,
                'email': email,
                'place': place
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Server error: {str(e)}'}), 500

@app.route('/api/resend-otp', methods=['POST'])
def resend_otp():
    """Resend OTP"""
    try:
        data = request.get_json()
        phone_number = data.get('phone_number', '').strip()
        session_type = data.get('type', 'login')
        
        if not phone_number:
            return jsonify({'success': False, 'message': 'Phone number is required'}), 400
        
        # Format phone number
        phone_number = phone_number.replace('-', '').replace(' ', '')
        if len(phone_number) == 10:
            phone_number = '+1' + phone_number
        elif not phone_number.startswith('+'):
            phone_number = '+1' + phone_number
        
        # Generate new OTP
        otp_code = generate_otp()
        expires_at = datetime.now() + timedelta(minutes=10)
        
        conn = sqlite3.connect('camera_store.db')
        cursor = conn.cursor()
        
        # Save new OTP to database
        cursor.execute('''
            INSERT INTO otp_sessions (phone_number, otp_code, expires_at, session_type)
            VALUES (?, ?, ?, ?)
        ''', (phone_number, str(otp_code), expires_at, session_type))
        
        conn.commit()
        conn.close()
        
        # Send OTP via Twilio
        success, result = send_otp_twilio(phone_number, otp_code)
        
        if success:
            return jsonify({
                'success': True, 
                'message': 'OTP resent successfully'
            })
        else:
            return jsonify({'success': False, 'message': f'Failed to resend OTP: {result}'}), 500
            
    except Exception as e:
        return jsonify({'success': False, 'message': f'Server error: {str(e)}'}), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    """Logout user"""
    session.clear()
    return jsonify({'success': True, 'message': 'Logged out successfully'})

@app.route('/api/user-profile', methods=['GET'])
def get_user_profile():
    """Get current user profile"""
    if 'user_id' not in session:
        return jsonify({'success': False, 'message': 'Not authenticated'}), 401
    
    try:
        conn = sqlite3.connect('camera_store.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, phone_number, full_name, email, place, created_at 
            FROM users WHERE id = ?
        ''', (session['user_id'],))
        
        user = cursor.fetchone()
        conn.close()
        
        if user:
            return jsonify({
                'success': True,
                'user': {
                    'id': user[0],
                    'phone_number': user[1],
                    'full_name': user[2],
                    'email': user[3],
                    'place': user[4],
                    'created_at': user[5]
                }
            })
        else:
            return jsonify({'success': False, 'message': 'User not found'}), 404
            
    except Exception as e:
        return jsonify({'success': False, 'message': f'Server error: {str(e)}'}), 500

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)