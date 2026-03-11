# Quick MongoDB Setup - 5 Minutes

Your signup is loading forever because MongoDB isn't connected. Here's the fastest way to fix it:

## Option 1: MongoDB Atlas (Cloud - Easiest, 5 minutes)

### Step 1: Create Account
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google (fastest)

### Step 2: Create Free Cluster
1. Click "Build a Database"
2. Choose **FREE** (M0 Sandbox)
3. Choose any cloud provider (AWS recommended)
4. Choose region closest to you
5. Cluster Name: Keep default or name it "RecoAI"
6. Click **"Create"** (takes 3-5 minutes)

### Step 3: Create Database User
1. You'll see "Security Quickstart"
2. Choose "Username and Password"
3. Username: `admin`
4. Password: Click "Autogenerate Secure Password" and **COPY IT**
5. Click "Create User"

### Step 4: Set Network Access
1. Click "Add My Current IP Address"
2. Click "Finish and Close"

### Step 5: Get Connection String
1. Click "Connect" button
2. Choose "Drivers"
3. Copy the connection string (looks like):
   ```
   mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with the password you copied earlier

### Step 6: Update Backend .env
1. Open `backend/.env`
2. Replace the MONGODB_URI line:
   ```env
   MONGODB_URI=mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 7: Restart Backend
```bash
# Stop backend (Ctrl+C)
cd backend
venv\Scripts\activate
python main.py
```

You should see: `✅ Connected to MongoDB: recommendation_engine`

### Step 8: Test Signup
1. Go to http://localhost:5173
2. Click "Get Started"
3. Fill in the form
4. Click "Create Account"
5. Should work now! ✅

---

## Option 2: Local MongoDB (If you want local database)

### For Windows:

1. **Download MongoDB:**
   - Go to: https://www.mongodb.com/try/download/community
   - Version: Latest
   - Platform: Windows
   - Package: MSI
   - Click "Download"

2. **Install:**
   - Run the downloaded .msi file
   - Choose "Complete" installation
   - Check "Install MongoDB as a Service"
   - Click "Next" → "Install"

3. **Verify Installation:**
   ```bash
   mongod --version
   ```

4. **Start MongoDB:**
   - It should start automatically as a service
   - Or run: `net start MongoDB`

5. **Update .env:**
   ```env
   MONGODB_URI=mongodb://localhost:27017
   ```

6. **Restart Backend**

---

## Troubleshooting

### Error: "Database connection error"
- MongoDB isn't running or connection string is wrong
- Check the connection string in `backend/.env`
- Make sure you replaced `<password>` with actual password

### Error: "Authentication failed"
- Wrong password in connection string
- Go back to MongoDB Atlas and reset the password

### Still loading forever?
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try signup again
4. Look for the `/api/auth/register` request
5. Check the response - it will show the actual error

### Backend not starting?
```bash
cd backend
venv\Scripts\activate
pip install motor pymongo
python main.py
```

---

## Quick Test

After setup, test if MongoDB is connected:

1. Backend should show:
   ```
   ✅ Connected to MongoDB: recommendation_engine
   INFO:     Uvicorn running on http://0.0.0.0:5000
   ```

2. If you see:
   ```
   ❌ MongoDB connection error: ...
   ```
   Then MongoDB isn't connected properly.

---

**Recommended:** Use MongoDB Atlas (Option 1) - it's free, fast, and works from anywhere!
