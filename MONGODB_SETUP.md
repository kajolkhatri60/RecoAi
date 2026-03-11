# MongoDB Atlas Setup (Free Cloud Database)

Since MongoDB is not installed locally, we'll use MongoDB Atlas - it's free and easier!

## Step-by-Step Setup

### 1. Create MongoDB Atlas Account
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with email or Google account
3. Choose the FREE tier (M0 Sandbox)

### 2. Create a Cluster
1. After login, click "Build a Database"
2. Choose "FREE" tier (M0)
3. Select a cloud provider (AWS recommended)
4. Choose a region close to you
5. Click "Create Cluster" (takes 3-5 minutes)

### 3. Create Database User
1. Click "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `admin`
5. Password: Create a strong password (save it!)
6. Database User Privileges: "Read and write to any database"
7. Click "Add User"

### 4. Allow Network Access
1. Click "Network Access" in left sidebar
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
4. Click "Confirm"

### 5. Get Connection String
1. Click "Database" in left sidebar
2. Click "Connect" button on your cluster
3. Choose "Connect your application"
4. Copy the connection string (looks like):
   ```
   mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### 6. Update Backend .env File
1. Open `backend/.env`
2. Replace `<password>` with your actual password
3. Add database name at the end:
   ```
   MONGODB_URI=mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/recommendation-engine?retryWrites=true&w=majority
   ```

## Example .env Configuration

```env
PORT=5000
MONGODB_URI=mongodb+srv://admin:myPassword123@cluster0.abc123.mongodb.net/recommendation-engine?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
NODE_ENV=development
```

## ✅ Verify Connection

After updating .env, start the backend:
```bash
cd backend
npm run dev
```

You should see: "MongoDB connected successfully"

## 🎉 You're Ready!

Now you can run both frontend and backend servers!
