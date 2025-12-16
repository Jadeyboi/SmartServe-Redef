# 🚀 Quick Fix Guide - Invalid Tokens & No Vacant Tables

## 🔴 Problem: "Invalid Tokens"

### Symptoms:
- 401 Unauthorized errors
- "Invalid or expired token" messages
- "Wrong number of segments in token" errors

### Quick Fix:

**Option 1: Re-login**
```
1. Clear browser localStorage
2. Login again as staff/owner
3. Token will be refreshed
```

**Option 2: Check Token Storage**
Open browser console and run:
```javascript
// Check if token exists
console.log(localStorage.getItem('access_token'));
console.log(localStorage.getItem('idToken'));
console.log(localStorage.getItem('staffIdToken'));

// If null, you need to login again
```

**Option 3: Verify Staff Assignment**
```bash
cd smartserve-backend
python fix_auth_and_tables.py
```
This will show if staff users have restaurantID assigned.

---

## 🪑 Problem: "No Vacant Tables"

### Symptoms:
- "The restaurant has no vacant tables right now"
- Cannot create new reservations
- All tables showing as occupied/reserved

### Quick Fix:

**Option 1: Run Reset Script (Fastest)**
```bash
cd smartserve-backend
python reset_tables_to_vacant.py
```

**Option 2: Run Comprehensive Fix**
```bash
cd smartserve-backend
python fix_auth_and_tables.py
```
This checks everything and resets tables if needed.

**Option 3: Manual Firebase Fix**
1. Go to Firebase Console
2. Navigate to: `detection/latest/<ai_id>/objects`
3. For each table object, change `status` to `"vacant"`

---

## 🔧 Complete System Check

Run this to diagnose and fix both issues:

```bash
cd smartserve-backend
python fix_auth_and_tables.py
```

This script will:
- ✅ Check authentication setup
- ✅ Verify staff assignments
- ✅ Check restaurant configuration
- ✅ Count vacant/occupied tables
- ✅ Reset tables if needed
- ✅ Provide detailed diagnostics

---

## 📋 Common Issues & Solutions

### Issue 1: Token is "null"
**Cause**: User not logged in
**Fix**: Login again

### Issue 2: Token expired
**Cause**: Tokens expire after 15 minutes
**Fix**: Login again (or implement token refresh)

### Issue 3: Staff not assigned to restaurant
**Cause**: restaurantID missing in staff record
**Fix**: Assign staff to restaurant in Firebase

### Issue 4: All tables occupied
**Cause**: Previous reservations not completed
**Fix**: Run `python reset_tables_to_vacant.py`

### Issue 5: No AI instances
**Cause**: Camera/AI not set up for restaurant
**Fix**: Set up AI instance and link to restaurant

---

## 🎯 Testing After Fix

### Test Authentication:
```bash
# 1. Login as staff
# 2. Check browser console for token
# 3. Try accessing protected routes
```

### Test Table Availability:
```bash
# 1. Run: python fix_auth_and_tables.py
# 2. Check vacant table count
# 3. Try creating a reservation
```

---

## 🚨 If Issues Persist

### Check Backend Logs:
```bash
cd smartserve-backend
# Look for error messages in terminal
```

### Check Frontend Console:
```
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Check Network tab for failed requests
```

### Verify Firebase:
```
1. Go to Firebase Console
2. Check Realtime Database
3. Verify data structure:
   - staffs/<staff_id>/restaurantID exists
   - detection/latest/<ai_id>/objects has tables
   - Tables have status field
```

---

## 💡 Prevention Tips

### For Authentication:
1. Implement token refresh mechanism
2. Store tokens securely
3. Handle token expiration gracefully
4. Always check token before API calls

### For Tables:
1. Implement automatic table release after reservation time
2. Add manual table management in staff dashboard
3. Set up proper reservation lifecycle
4. Monitor table status in real-time

---

## 📞 Need More Help?

If you're still having issues:

1. **Run diagnostic script**:
   ```bash
   python fix_auth_and_tables.py
   ```

2. **Check the detailed docs**:
   - `AUTHENTICATION_FIX.md` - For token issues
   - `NO_VACANT_TABLES_FIX.md` - For table issues

3. **Verify system requirements**:
   - Backend server running
   - Firebase configured correctly
   - AI instances active
   - Staff users created

---

## ✅ Success Checklist

After running fixes, verify:

- [ ] Can login as staff
- [ ] Token stored in localStorage
- [ ] No 401 errors in console
- [ ] Can access staff dashboard
- [ ] Vacant tables available
- [ ] Can create reservations
- [ ] Tables assigned correctly
- [ ] No "invalid token" errors
- [ ] No "no vacant tables" errors

---

## 🎉 Quick Commands Reference

```bash
# Check and fix everything
python fix_auth_and_tables.py

# Just reset tables
python reset_tables_to_vacant.py

# Check specific restaurant
python check_specific_restaurant.py

# Check all reservations
python check_all_reservations.py

# Verify staff assignment
python verify_staff_assignment.py
```

---

**Last Updated**: December 8, 2025
**Status**: Both issues have automated fixes available ✅
