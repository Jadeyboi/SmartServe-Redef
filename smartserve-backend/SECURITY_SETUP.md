# Security Setup Guide

## Environment Variables Setup

This application uses environment variables to securely store sensitive configuration data like API keys and database credentials.

### 1. Create your .env file

Copy the example environment file:

```bash
cp .env.example .env
```

### 2. Configure Firebase

1. **Get Firebase Configuration:**

   - Go to your Firebase Console
   - Select your project
   - Go to Project Settings > General tab
   - Scroll down to "Your apps" section
   - Copy the Firebase config object

2. **Get Firebase Admin SDK Credentials:**

   - Go to Project Settings > Service Accounts tab
   - Click "Generate new private key"
   - Download the JSON file
   - Place it in a secure location (NOT in your project folder)
   - Update `FIREBASE_CREDENTIALS_PATH` in your `.env` file

3. **Update your .env file with actual values:**
   ```env
   SECRET_KEY=generate_a_strong_random_string_here
   FIREBASE_API_KEY=your_actual_api_key
   FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   FIREBASE_DATABASE_URL=https://your_project-default-rtdb.region.firebasedatabase.app
   FIREBASE_PROJECT_ID=your_actual_project_id
   FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=your_actual_sender_id
   FIREBASE_APP_ID=your_actual_app_id
   FIREBASE_MEASUREMENT_ID=your_actual_measurement_id
   FIREBASE_CREDENTIALS_PATH=/path/to/your/firebase-credentials.json
   ```

### 3. Generate a Strong Secret Key

For the JWT SECRET_KEY, use a strong random string:

**Python method:**

```python
import secrets
print(secrets.token_urlsafe(32))
```

**Or online generator:** Use a secure password generator to create a 32+ character random string.

### 4. Security Best Practices

- **Never commit `.env` files** to version control
- **Store Firebase credentials file outside** your project directory
- **Use different configurations** for development/staging/production
- **Rotate secrets regularly**
- **Use strong, unique passwords** for all services

### 5. Production Deployment

For production environments:

- Use your hosting platform's environment variable system
- Consider using secret management services (AWS Secrets Manager, etc.)
- Enable Firebase security rules
- Use HTTPS only
- Enable CORS properly

## Files Protected by .gitignore

The following sensitive files are automatically excluded from version control:

- `.env` files (all variants)
- Firebase credential files (`firebase_credentials.json`, etc.)
- Private keys and certificates
- Database files
- Log files
- ML model files (if containing sensitive data)

## Troubleshooting

**Error: "Missing required Firebase configuration"**

- Check that all required environment variables are set in your `.env` file
- Verify the `.env` file is in the project root
- Ensure there are no typos in variable names

**Error: "FIREBASE_CREDENTIALS_PATH environment variable is required"**

- Make sure you've downloaded the Firebase Admin SDK JSON file
- Update the path in your `.env` file
- Use absolute paths for reliability
