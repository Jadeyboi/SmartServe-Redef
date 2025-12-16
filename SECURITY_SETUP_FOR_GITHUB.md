# 🔒 Security Setup for GitHub

## ⚠️ IMPORTANT: Before Pushing to GitHub

This document lists all sensitive files that must NOT be committed to GitHub.

---

## 📋 Sensitive Files Checklist

### ✅ Backend (`smartserve-backend/`)
These files are **already protected** by `.gitignore`:
- ✓ `.env` - Environment variables
- ✓ `firebase_credentials.json` - Firebase service account credentials
- ✓ `yolov8l.pt` and `yolov8n.pt` - ML model files
- ✓ `__pycache__/` - Python cache
- ✓ `uploads/` - User uploaded files

### ✅ Mobile (`smartserve-mobile-v2/`)
These files are **now protected** by `.gitignore`:
- ✓ `config.js` - API keys (PayMongo, Google Maps, API URL)
- ✓ `node_modules/` - Dependencies
- ✓ `.expo/` - Expo cache

### ✅ Frontend (`smartserve-frontend/`)
These files are **already protected** by `.gitignore`:
- ✓ `.env` - Environment variables
- ✓ `firebase_config.js` - Firebase configuration
- ✓ `node_modules/` - Dependencies
- ✓ `dist/` - Build files

---

## 🚀 Setup Instructions for New Developers

### 1. Backend Setup
```bash
cd smartserve-backend

# Copy example env file
cp .env.example .env

# Edit .env with your credentials
# Add your Firebase credentials to firebase_credentials.json
```

### 2. Mobile Setup
```bash
cd smartserve-mobile-v2

# Copy example config file
cp config.example.js config.js

# Edit config.js with:
# - Your computer's IP address
# - PayMongo public key
# - Google Maps API key
```

### 3. Frontend Setup
```bash
cd smartserve-frontend

# Install dependencies
npm install

# Create .env if needed
# Add any required environment variables
```

---

## 🔑 Required API Keys & Credentials

### Firebase
- **Service Account Key**: Download from Firebase Console → Project Settings → Service Accounts
- **Database URL**: Get from Firebase Realtime Database
- **Storage Bucket**: Get from Firebase Storage

### PayMongo
- **Public Key**: Get from https://dashboard.paymongo.com/developers/api-keys
- Use test keys for development: `pk_test_...`

### Google Maps
- **API Key**: Get from https://console.cloud.google.com/
- Enable Maps SDK for Android/iOS
- Enable Places API
- Enable Geocoding API

---

## ⚠️ What NOT to Commit

**NEVER commit these:**
- ❌ `.env` files
- ❌ `config.js` (mobile)
- ❌ `firebase_credentials.json`
- ❌ Any file with `secret`, `key`, `token`, `credential` in the name
- ❌ API keys or passwords in code
- ❌ Large model files (`.pt`, `.pth`)
- ❌ Video files (`.mp4`, `.avi`)

---

## ✅ Before Pushing to GitHub

Run this checklist:

1. **Check .gitignore files exist:**
   ```bash
   ls smartserve-backend/.gitignore
   ls smartserve-mobile-v2/.gitignore
   ls smartserve-frontend/.gitignore
   ```

2. **Verify sensitive files are ignored:**
   ```bash
   git status
   # Should NOT see .env, config.js, firebase_credentials.json
   ```

3. **Check for accidentally staged secrets:**
   ```bash
   git diff --cached
   # Review all changes before committing
   ```

4. **Create example files for team:**
   - ✓ `.env.example` (backend)
   - ✓ `config.example.js` (mobile)

---

## 🛡️ If You Accidentally Committed Secrets

If you accidentally committed sensitive data:

1. **DO NOT just delete and recommit** - Git history keeps it!

2. **Remove from Git history:**
   ```bash
   # Remove file from all commits
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch path/to/sensitive/file" \
     --prune-empty --tag-name-filter cat -- --all
   
   # Force push (if already pushed)
   git push origin --force --all
   ```

3. **Rotate all exposed credentials immediately:**
   - Generate new Firebase service account key
   - Regenerate API keys (PayMongo, Google Maps)
   - Update all `.env` files

---

## 📝 Git Commands for Initial Push

```bash
# Initialize git (if not already done)
git init

# Add all files (gitignore will exclude sensitive ones)
git add .

# Check what will be committed
git status

# Commit
git commit -m "Initial commit"

# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push to GitHub
git push -u origin main
```

---

## 🔍 Verify Before Push

```bash
# List all files that will be committed
git ls-files

# Should NOT include:
# - .env
# - config.js
# - firebase_credentials.json
# - *.pt files
# - *.mp4 files
```

---

## 📞 Need Help?

If you're unsure about any file, ask before committing!

**Remember:** Once pushed to GitHub, assume the data is public forever.
