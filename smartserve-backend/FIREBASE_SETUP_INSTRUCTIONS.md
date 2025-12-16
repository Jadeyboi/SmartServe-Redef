# 🔥 Firebase Credentials Setup

## ⚠️ CRITICAL: You Need Firebase Credentials

Your backend **WILL NOT WORK** without `firebase_credentials.json`

---

## 📥 How to Get Firebase Credentials

### Step 1: Go to Firebase Console
**URL:** https://console.firebase.google.com/

### Step 2: Select Your Project
- Click on your SmartServe project
- If you don't have a project, create one:
  1. Click "Add Project"
  2. Name it "SmartServe" or similar
  3. Follow the setup wizard

### Step 3: Go to Project Settings
1. Click the **gear icon** ⚙️ in the top left
2. Select **"Project Settings"**

### Step 4: Navigate to Service Accounts
1. Click on the **"Service Accounts"** tab
2. You should see "Firebase Admin SDK" section

### Step 5: Generate Private Key
1. Click **"Generate New Private Key"** button
2. A dialog will appear warning you to keep it secure
3. Click **"Generate Key"**
4. A JSON file will download automatically

### Step 6: Rename and Move the File
1. The downloaded file will have a long name like:
   ```
   smartserve-firebase-adminsdk-xxxxx-xxxxxxxxxx.json
   ```

2. **Rename it to:**
   ```
   firebase_credentials.json
   ```

3. **Move it to your backend directory:**
   ```
   smartserve-backend/
   └── firebase_credentials.json  ← Put it here!
   ```

---

## 🔒 Security Warning

### ⚠️ NEVER COMMIT THIS FILE TO GIT!

The `firebase_credentials.json` file contains sensitive information that gives full access to your Firebase project.

**What to do:**
1. ✅ The file is already in `.gitignore`
2. ✅ Never share this file publicly
3. ✅ Never commit it to GitHub/GitLab
4. ✅ Keep it secure on your local machine

**If you accidentally commit it:**
1. Delete the service account in Firebase Console
2. Generate a new key
3. Remove the file from Git history
4. Update your local file

---

## 📋 What the File Looks Like

Your `firebase_credentials.json` should look like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "xxxxxxxxxxxxxxxxxxxxx",
  "private_key": "-----BEGIN PRIVATE KEY-----\nXXXXXXXXXXXXXXXXXXXXXX\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com",
  "client_id": "xxxxxxxxxxxxxxxxxxxxx",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40your-project-id.iam.gserviceaccount.com"
}
```

---

## ✅ Verify Setup

After placing the file, verify it's in the right location:

### Windows:
```bash
dir firebase_credentials.json
```

### Mac/Linux:
```bash
ls -la firebase_credentials.json
```

You should see the file listed.

---

## 🧪 Test Firebase Connection

After setting up the credentials, test the connection:

1. **Start the backend:**
   ```bash
   python main.py
   ```

2. **Look for this message:**
   ```
   ✅ Firebase initialized successfully
   ```

3. **If you see an error:**
   ```
   ❌ Firebase initialization failed: [Errno 2] No such file or directory: 'firebase_credentials.json'
   ```
   
   This means the file is not in the correct location.

---

## 🔧 Troubleshooting

### Error: "No such file or directory"
**Problem:** File not found
**Solution:** 
- Check file is named exactly `firebase_credentials.json`
- Check file is in `smartserve-backend/` directory
- Check file path in `app/firebase.py` is correct

### Error: "Could not parse service account credentials"
**Problem:** Invalid JSON file
**Solution:**
- Re-download the file from Firebase Console
- Don't edit the file manually
- Make sure it's the complete file

### Error: "Permission denied"
**Problem:** Firebase project access issue
**Solution:**
- Verify you're the owner of the Firebase project
- Check the service account has proper permissions
- Try generating a new key

### Error: "Invalid database URL"
**Problem:** Wrong Firebase database URL
**Solution:**
- Check `app/firebase.py` line 19
- Update the `databaseURL` to match your project
- Format: `https://YOUR-PROJECT-ID.firebaseio.com/`

---

## 🌐 Firebase Database URL

You also need to update the Firebase Realtime Database URL in `app/firebase.py`:

### Find Your Database URL:
1. Go to Firebase Console
2. Click "Realtime Database" in the left menu
3. Copy the URL at the top (looks like: `https://your-project.firebaseio.com/`)

### Update the Code:
Open `app/firebase.py` and update line 19:

```python
firebase_admin.initialize_app(cred, {
    'databaseURL': 'https://YOUR-PROJECT-ID.firebaseio.com/'  # ← Update this
})
```

---

## 📚 Additional Resources

- **Firebase Console:** https://console.firebase.google.com/
- **Firebase Admin SDK Docs:** https://firebase.google.com/docs/admin/setup
- **Service Account Docs:** https://firebase.google.com/docs/admin/setup#initialize-sdk

---

## ✅ Checklist

Before starting the backend, make sure:

- [ ] Firebase project created
- [ ] Service account key generated
- [ ] File downloaded and renamed to `firebase_credentials.json`
- [ ] File placed in `smartserve-backend/` directory
- [ ] Database URL updated in `app/firebase.py`
- [ ] File is in `.gitignore`
- [ ] Backend starts without errors

---

## 🎉 Success!

Once you see this message when starting the backend:

```
✅ Firebase initialized successfully
🚀 Starting SmartServe Backend Server
```

Your Firebase setup is complete! 🎊

---

## 🆘 Still Having Issues?

If you're still having problems:

1. Double-check all steps above
2. Verify Firebase project is active
3. Check Firebase billing is enabled (if required)
4. Try generating a new service account key
5. Check Python version (need 3.8+)
6. Verify all dependencies are installed

---

**Remember:** Keep your `firebase_credentials.json` file secure and never share it! 🔒
