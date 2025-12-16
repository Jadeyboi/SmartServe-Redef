# Registration Screen Implementation

## Overview
Created a new RegistrationScreen component for user sign-up with matching UI style to LoginScreen.

## Files Created/Modified

### New Files:
1. **`screens/RegistrationScreen.js`** - Complete registration form component

### Modified Files:
1. **`App.js`** - Added RegistrationScreen to navigation stack
2. **`screens/LoginScreen.js`** - Added "Sign Up" button to navigate to registration

## Features Implemented

### Form Fields:
1. ✅ **First Name** (Required)
2. ✅ **Last Name** (Required)
3. ✅ **Middle Name** (Optional)
4. ✅ **Email** (Required with validation)
5. ✅ **Password** (Required, min 6 characters, with show/hide toggle)
6. ✅ **Confirm Password** (Required, must match password, with show/hide toggle)
7. ✅ **Position** - Hardcoded as "patron" (not shown in UI, will be sent to API)

### Validation:
- ✅ Required field validation
- ✅ Email format validation
- ✅ Password minimum length (6 characters)
- ✅ Password match validation
- ✅ Real-time error clearing when user types
- ✅ Visual error indicators (red border + error text)

### UI/UX Features:
- ✅ Matching crimson red theme (#DC143C)
- ✅ ScrollView for keyboard handling
- ✅ KeyboardAvoidingView for iOS/Android
- ✅ Loading state with spinner
- ✅ Password visibility toggle (eye icons)
- ✅ Form labels for better UX
- ✅ Success alert after registration
- ✅ "Back to Login" link
- ✅ Responsive design

### Navigation:
- ✅ Login → Registration (via "Sign Up" button)
- ✅ Registration → Login (via "Already have an account?" link)
- ✅ Registration → Login (after successful registration)

## UI Design

### Color Scheme:
- **Primary**: #DC143C (Crimson Red)
- **Background**: #DC143C (Crimson Red)
- **Card**: #FFFFFF (White)
- **Input Background**: #F5F5F5 (Light Gray)
- **Border**: #E0E0E0 (Gray)
- **Error**: #DC143C (Crimson Red)
- **Text**: #333 (Dark Gray)
- **Placeholder**: #999 (Medium Gray)

### Layout:
```
┌─────────────────────────────────┐
│     Create Account              │
│     Sign up to get started      │
│                                 │
│  First Name *                   │
│  [Input Field]                  │
│                                 │
│  Last Name *                    │
│  [Input Field]                  │
│                                 │
│  Middle Name (Optional)         │
│  [Input Field]                  │
│                                 │
│  Email *                        │
│  [Input Field]                  │
│                                 │
│  Password *                     │
│  [Input Field with Eye Icon]    │
│                                 │
│  Confirm Password *             │
│  [Input Field with Eye Icon]    │
│                                 │
│  [Create Account Button]        │
│                                 │
│  Already have an account?       │
│  Sign In                        │
│                                 │
│  API: http://...                │
└─────────────────────────────────┘
```

## Data Structure

### Form Data:
```javascript
{
  firstName: string,
  lastName: string,
  middleName: string,
  email: string,
  password: string,
  confirmPassword: string  // Not sent to API
}
```

### Data Sent to API (Future):
```javascript
{
  firstName: string,
  lastName: string,
  middleName: string,
  email: string,
  password: string,
  position: "patron"  // Hardcoded
}
```

## Next Steps - API Integration

### TODO:
1. **Create API endpoint** for user registration
2. **Update handleRegister function** in RegistrationScreen.js:
   ```javascript
   const API_URL = `${API_BASE_URL}/users/patrons/register`;
   const response = await fetch(API_URL, {
     method: "POST",
     headers: {
       "Content-Type": "application/json",
     },
     body: JSON.stringify({
       firstName: formData.firstName,
       lastName: formData.lastName,
       middleName: formData.middleName,
       email: formData.email,
       password: formData.password,
       position: "patron"
     }),
   });
   ```
3. **Handle API responses**:
   - Success: Navigate to login
   - Error: Show error message
   - Duplicate email: Show specific error
4. **Add email verification** (optional)
5. **Add terms & conditions checkbox** (optional)

## Testing Checklist

- [ ] All required fields show error when empty
- [ ] Email validation works correctly
- [ ] Password must be at least 6 characters
- [ ] Confirm password must match password
- [ ] Password visibility toggle works
- [ ] Form scrolls properly on keyboard open
- [ ] Loading state shows during submission
- [ ] Success alert appears after registration
- [ ] Navigation to login works
- [ ] "Sign Up" button on login screen works
- [ ] Form clears after successful registration

## Screenshots Needed
- [ ] Registration form (empty)
- [ ] Registration form (with validation errors)
- [ ] Registration form (filled)
- [ ] Success alert
- [ ] Login screen with "Sign Up" button

## Notes
- Position is hardcoded as "patron" and not shown in UI
- Confirm password is only for validation, not sent to API
- Middle name is optional
- All other fields are required
- Email must be valid format
- Password must be at least 6 characters
