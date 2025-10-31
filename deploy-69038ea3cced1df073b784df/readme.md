# Camera Store - Python Backend with Twilio OTP

This camera store application now features a Python Flask backend with Twilio OTP integration for secure login and registration.

## Features

- **Python Flask Backend**: RESTful API endpoints for user authentication
- **Twilio OTP Integration**: Real SMS OTP verification for login/registration
- **SQLite Database**: User data storage with OTP session management
- **Modern UI**: Enhanced login/registration interface
- **CORS Support**: Cross-origin requests enabled for frontend-backend communication

## Setup Instructions

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Twilio Credentials

Edit the `.env` file and add your Twilio credentials:

```env
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=your_twilio_phone_number_here
FLASK_SECRET_KEY=your_secret_key_here_change_this_in_production
```

### 3. Start the Backend Server

```bash
python app.py
```

The Flask server will start on `http://localhost:5000`

### 4. Start the Frontend Server

```bash
python -m http.server 3000
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

- `POST /api/send-otp` - Send OTP to phone number
- `POST /api/verify-otp` - Verify OTP code
- `POST /api/complete-registration` - Complete user registration
- `POST /api/resend-otp` - Resend OTP code
- `POST /api/logout` - User logout
- `GET /api/profile` - Get user profile

## Usage

1. **Registration**: Enter name, email, and phone number → Receive OTP → Verify OTP → Account created
2. **Login**: Enter phone number → Receive OTP → Verify OTP → Login successful
3. **New User Login**: If phone number not registered, user will be prompted to complete registration


