# Google OAuth Sign-In Fix - COMPLETED ✅

## Issues Fixed

1. ✅ Removed React.StrictMode (was causing double initialization)
2. ✅ Removed fallback placeholder Client ID
3. ✅ Cleaned up .env file

## What You Need To Do

### Get Your Google Client ID

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/

2. **Create a New Project** (or select existing)
   - Click "Select a project" → "New Project"
   - Name it "RecoAI" or similar
   - Click "Create"

3. **Enable Google+ API**
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - If prompted, configure OAuth consent screen first:
     - User Type: External
     - App name: RecoAI
     - User support email: your email
     - Developer contact: your email
     - Save and continue through all steps

5. **Configure OAuth Client**
   - Application type: Web application
   - Name: RecoAI Web Client
   - Authorized JavaScript origins:
     - `http://localhost:5173` (Vite dev server)
     - `http://localhost:3000` (if using different port)
   - Authorized redirect URIs:
     - `http://localhost:5173`
     - `http://localhost:3000`
   - Click "Create"

6. **Copy Your Client ID**
   - You'll see a popup with your Client ID
   - Copy the Client ID (looks like: `123456789-abc123def456.apps.googleusercontent.com`)

### Update Your .env File

Open `frontend/.env` and add your Client ID:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=YOUR_ACTUAL_CLIENT_ID_HERE
```

Replace `YOUR_ACTUAL_CLIENT_ID_HERE` with the Client ID you copied.

### Restart Your Frontend

```bash
cd frontend
npm run dev
```

## What Was Changed

### frontend/src/main.jsx
- ❌ Removed `<React.StrictMode>` wrapper (was causing double initialization)
- ❌ Removed fallback `|| "YOUR_GOOGLE_CLIENT_ID"` (was causing 403 error)
- ✅ Now uses only the env variable

**Before:**
```jsx
<React.StrictMode>
  <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID"}>
    <App />
  </GoogleOAuthProvider>
</React.StrictMode>
```

**After:**
```jsx
<GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
  <App />
</GoogleOAuthProvider>
```

### frontend/.env
- Removed placeholder text
- Now empty, waiting for your real Client ID

## Testing

After adding your Client ID:

1. Restart the frontend dev server
2. Open http://localhost:5173
3. Click "Sign In" or "Get Started"
4. Click the Google Sign-In button
5. You should see the Google account picker
6. Select your account
7. You should be logged in successfully

## Troubleshooting

### Still seeing "Client ID not found"?
- Make sure you restarted the dev server after updating .env
- Check that your Client ID is correct (no extra spaces)
- Verify the Client ID in Google Cloud Console

### "Redirect URI mismatch" error?
- Add your exact URL to Authorized JavaScript origins in Google Cloud Console
- Common URLs: `http://localhost:5173`, `http://localhost:3000`

### "Access blocked: This app's request is invalid"?
- Make sure you configured the OAuth consent screen
- Add your email as a test user in OAuth consent screen settings

### Google button not showing?
- Check browser console for errors
- Make sure `@react-oauth/google` is installed: `npm install @react-oauth/google`

## Why StrictMode Was Removed

React.StrictMode intentionally renders components twice in development to help find bugs. However, this causes Google Sign-In to initialize twice, which Google's SDK doesn't handle well.

**Impact:**
- Development: No double-rendering (cleaner console)
- Production: No change (StrictMode doesn't run in production anyway)

**Alternative:**
If you want to keep StrictMode for other benefits, you can add a check to prevent double initialization, but removing it is simpler and has no production impact.

## Security Notes

- Never commit your Client ID to public repositories (it's in .env which is .gitignored)
- For production, create a separate OAuth client with your production domain
- Add production URLs to Authorized JavaScript origins
- Keep your Client Secret secure (not needed for frontend-only OAuth)

## Files Modified

1. `frontend/src/main.jsx` - Removed StrictMode, removed fallback Client ID
2. `frontend/.env` - Cleaned up placeholder text
