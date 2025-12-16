# 🍽️ SmartServe - Restaurant Management System

A comprehensive restaurant management system with real-time location tracking, AI-powered table detection, and seamless ordering experience.

## 📁 Project Structure

```
SmartServe-Redef/
├── smartserve-backend/      # Python Flask API
├── smartserve-frontend/     # React Web Dashboard
├── smartserve-mobile-v2/    # React Native Mobile App
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Firebase Account
- PayMongo Account (for payments)
- Google Maps API Key

### 1. Backend Setup

```bash
cd smartserve-backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Add Firebase credentials
# Download firebase_credentials.json from Firebase Console

# Run server
python main.py
```

Backend runs on: `http://localhost:5050`

### 2. Frontend Setup

```bash
cd smartserve-frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend runs on: `http://localhost:5173`

### 3. Mobile Setup

```bash
cd smartserve-mobile-v2

# Install dependencies
npm install

# Setup config
cp config.example.js config.js
# Edit config.js with your API keys

# Run on Expo
npx expo start
```

## 🔑 Required API Keys

See [SECURITY_SETUP_FOR_GITHUB.md](./SECURITY_SETUP_FOR_GITHUB.md) for detailed setup instructions.

### Firebase
- Service Account Key
- Realtime Database URL
- Storage Bucket

### PayMongo
- Public Key (test: `pk_test_...`)

### Google Maps
- API Key with Maps SDK, Places API, Geocoding API enabled

## 🔒 Security

**IMPORTANT:** Never commit sensitive files:
- `.env` files
- `config.js` (mobile)
- `firebase_credentials.json`
- API keys or credentials

See [SECURITY_SETUP_FOR_GITHUB.md](./SECURITY_SETUP_FOR_GITHUB.md) for complete security guidelines.

## 📱 Features

### Customer Mobile App
- Browse restaurants and menus
- Real-time location tracking
- Pre-order meals
- Secure payments via PayMongo
- Reservation management

### Web Dashboard
- Restaurant management
- Real-time customer tracking
- Order management
- Staff management
- Analytics and reporting

### Kitchen Display System
- Real-time order updates
- Order status management
- Large touch-friendly interface

### Backend API
- RESTful API
- Real-time WebSocket support
- Firebase Authentication
- AI-powered table detection (YOLO)

## 🛠️ Tech Stack

- **Backend:** Python, Flask, Firebase, Socket.IO
- **Frontend:** React, Vite, TailwindCSS, Leaflet Maps
- **Mobile:** React Native, Expo
- **Database:** Firebase Realtime Database
- **AI/ML:** YOLOv8 for table detection
- **Payments:** PayMongo

## 📄 License

Private - All Rights Reserved

## 👥 Team

Developed by SmartServe Team
