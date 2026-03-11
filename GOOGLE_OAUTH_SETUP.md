# Google OAuth Setup Guide

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name: "RecoAI" or your preferred name
4. Click "Create"

## Step 2: Enable Google+ API

1. In the Google Cloud Console, go to "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click on it and press "Enable"

## Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. If prompted, configure the OAuth consent screen first:
   - Choose "External" user type
   - Fill in:
     - App name: RecoAI
     - User support email: your email
     - Developer contact: your email
   - Click "Save and Continue"
   - Skip "Scopes" (click "Save and Continue")
   - Add test users if needed
   - Click "Save and Continue"

4. Back to "Create OAuth client ID":
   - Application type: "Web application"
   - Name: "RecoAI Web Client"
   - Authorized JavaScript origins:
     - http://localhost:5173
     - http://localhost:3000
   - Authorized redirect URIs:
     - http://localhost:5173/auth/google/callback
     - http://localhost:3000/auth/google/callback
   - Click "Create"

5. Copy the **Client ID** and **Client Secret**

## Step 4: Configure Backend

1. Open `backend/.env`
2. Update these values:
```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5173/auth/google/callback
```

## Step 5: Configure Frontend

1. Open `frontend/.env`
2. Update this value:
```env
VITE_GOOGLE_CLIENT_ID=your_client_id_here
```

## Step 6: Install Backend Dependencies

```bash
cd backend
venv\Scripts\activate
pip install -r requirements.txt
```

## Step 7: Restart Servers

**Backend:**
```bash
cd backend
venv\Scripts\activate
python main.py
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Step 8: Test Google OAuth

1. Open http://localhost:5173
2. Click "Get Started" or "Sign In"
3. Click the "Continue with Google" button
4. Select your Google account
5. Grant permissions
6. You should be logged in automatically!

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Make sure the redirect URI in Google Console matches exactly: `http://localhost:5173/auth/google/callback`
- Check for trailing slashes

### Error: "invalid_client"
- Verify your Client ID is correct in both backend and frontend `.env` files
- Make sure there are no extra spaces

### Error: "access_denied"
- Check OAuth consent screen configuration
- Make sure your email is added as a test user (if app is in testing mode)

### Google button not showing
- Check browser console for errors
- Verify `VITE_GOOGLE_CLIENT_ID` is set in `frontend/.env`
- Make sure you restarted the frontend server after adding the env variable

## Production Deployment

For production:
1. Add your production domain to "Authorized JavaScript origins"
2. Add your production callback URL to "Authorized redirect URIs"
3. Update the `.env` files with production URLs
4. Publish your OAuth consent screen (move from Testing to Production)

## Security Notes

- Never commit `.env` files to version control
- Keep your Client Secret secure
- Use HTTPS in production
- Regularly rotate your credentials
- Review OAuth scopes and only request what you need

---

**That's it!** Your Google OAuth integration is now complete. Users can sign up and log in with their Google accounts seamlessly! 🎉
