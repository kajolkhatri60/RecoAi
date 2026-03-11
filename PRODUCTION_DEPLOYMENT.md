# Production Deployment Guide - Complete Steps

## Phase 1: Prepare Legal Documents

### 1. Create Privacy Policy

Create `frontend/public/privacy-policy.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Privacy Policy - RecoAI</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; line-height: 1.6; }
        h1 { color: #6366f1; }
        h2 { color: #4f46e5; margin-top: 30px; }
    </style>
</head>
<body>
    <h1>Privacy Policy for RecoAI</h1>
    <p><strong>Effective Date:</strong> [Current Date]</p>
    
    <h2>1. Information We Collect</h2>
    <p>We collect information you provide directly to us, including:</p>
    <ul>
        <li>Name and email address (when you create an account)</li>
        <li>Profile information (preferences for movies, music, books, TV shows, and travel)</li>
        <li>Usage data (recommendations you view and rate)</li>
        <li>Location data (if you enable location-based recommendations)</li>
    </ul>

    <h2>2. How We Use Your Information</h2>
    <p>We use the information we collect to:</p>
    <ul>
        <li>Provide personalized recommendations</li>
        <li>Improve our AI algorithms</li>
        <li>Communicate with you about our services</li>
        <li>Ensure security and prevent fraud</li>
    </ul>

    <h2>3. Google Sign-In</h2>
    <p>When you sign in with Google, we receive:</p>
    <ul>
        <li>Your name</li>
        <li>Your email address</li>
        <li>Your profile picture (optional)</li>
    </ul>
    <p>We do not access any other Google account data. Your Google password is never shared with us.</p>

    <h2>4. Data Storage and Security</h2>
    <p>We store your data securely using industry-standard encryption. Your data is stored on secure servers and protected against unauthorized access.</p>

    <h2>5. Data Sharing</h2>
    <p>We do not sell, trade, or rent your personal information to third parties. We may share data only:</p>
    <ul>
        <li>With your explicit consent</li>
        <li>To comply with legal obligations</li>
        <li>To protect our rights and safety</li>
    </ul>

    <h2>6. Your Rights</h2>
    <p>You have the right to:</p>
    <ul>
        <li>Access your personal data</li>
        <li>Correct inaccurate data</li>
        <li>Delete your account and data</li>
        <li>Export your data</li>
        <li>Opt-out of communications</li>
    </ul>

    <h2>7. Cookies</h2>
    <p>We use cookies and similar technologies to maintain your session and improve user experience. You can control cookies through your browser settings.</p>

    <h2>8. Children's Privacy</h2>
    <p>Our service is not intended for children under 13. We do not knowingly collect data from children under 13.</p>

    <h2>9. Changes to Privacy Policy</h2>
    <p>We may update this policy from time to time. We will notify you of significant changes via email or through our service.</p>

    <h2>10. Contact Us</h2>
    <p>For privacy-related questions, contact us at:</p>
    <p>Email: privacy@recoai.com<br>
    Address: [Your Business Address]</p>

    <p><em>Last updated: [Current Date]</em></p>
</body>
</html>
```

### 2. Create Terms of Service

Create `frontend/public/terms-of-service.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Terms of Service - RecoAI</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; line-height: 1.6; }
        h1 { color: #6366f1; }
        h2 { color: #4f46e5; margin-top: 30px; }
    </style>
</head>
<body>
    <h1>Terms of Service for RecoAI</h1>
    <p><strong>Effective Date:</strong> [Current Date]</p>
    
    <h2>1. Acceptance of Terms</h2>
    <p>By accessing and using RecoAI, you accept and agree to be bound by these Terms of Service.</p>

    <h2>2. Description of Service</h2>
    <p>RecoAI provides AI-powered personalized recommendations for movies, music, books, TV shows, and travel destinations.</p>

    <h2>3. User Accounts</h2>
    <p>To use our service, you must:</p>
    <ul>
        <li>Be at least 13 years old</li>
        <li>Provide accurate information</li>
        <li>Maintain the security of your account</li>
        <li>Not share your account credentials</li>
    </ul>

    <h2>4. User Conduct</h2>
    <p>You agree not to:</p>
    <ul>
        <li>Use the service for illegal purposes</li>
        <li>Attempt to hack or disrupt the service</li>
        <li>Submit false or misleading information</li>
        <li>Harass or harm other users</li>
        <li>Scrape or copy content without permission</li>
    </ul>

    <h2>5. Intellectual Property</h2>
    <p>All content, features, and functionality are owned by RecoAI and protected by copyright, trademark, and other laws.</p>

    <h2>6. User Content</h2>
    <p>You retain ownership of your preferences and ratings. By using our service, you grant us a license to use this data to provide recommendations.</p>

    <h2>7. Recommendations Disclaimer</h2>
    <p>Our recommendations are generated by AI and are for informational purposes only. We do not guarantee accuracy or suitability.</p>

    <h2>8. Service Availability</h2>
    <p>We strive for 99.9% uptime but do not guarantee uninterrupted service. We may modify or discontinue features at any time.</p>

    <h2>9. Limitation of Liability</h2>
    <p>RecoAI is provided "as is" without warranties. We are not liable for any damages arising from your use of the service.</p>

    <h2>10. Termination</h2>
    <p>We may terminate or suspend your account at any time for violations of these terms. You may delete your account at any time.</p>

    <h2>11. Changes to Terms</h2>
    <p>We may modify these terms at any time. Continued use after changes constitutes acceptance of new terms.</p>

    <h2>12. Governing Law</h2>
    <p>These terms are governed by the laws of [Your Country/State].</p>

    <h2>13. Contact</h2>
    <p>For questions about these terms, contact us at:</p>
    <p>Email: legal@recoai.com<br>
    Address: [Your Business Address]</p>

    <p><em>Last updated: [Current Date]</em></p>
</body>
</html>
```

## Phase 2: Get a Domain Name

### Option 1: Free Hosting (For Testing)
- **Vercel**: https://vercel.com (Free tier available)
- **Netlify**: https://netlify.com (Free tier available)
- **Railway**: https://railway.app (Free tier available)

### Option 2: Paid Domain + Hosting
1. Buy domain from:
   - **Namecheap**: https://namecheap.com ($8-15/year)
   - **GoDaddy**: https://godaddy.com
   - **Google Domains**: https://domains.google

2. Hosting options:
   - **Vercel** (Frontend) + **Railway** (Backend)
   - **AWS** (Full stack)
   - **DigitalOcean** (Full stack)
   - **Heroku** (Full stack)

## Phase 3: Deploy Your Application

### Deploy Frontend (Vercel - Recommended)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Prepare Frontend:**
```bash
cd frontend
npm run build
```

3. **Deploy:**
```bash
vercel
```

4. **Follow prompts:**
   - Link to existing project? No
   - Project name: recoai
   - Directory: ./
   - Build command: npm run build
   - Output directory: dist

5. **Set Environment Variables in Vercel:**
   - Go to: https://vercel.com/dashboard
   - Select your project
   - Settings → Environment Variables
   - Add:
     - `VITE_API_URL`: Your backend URL
     - `VITE_GOOGLE_CLIENT_ID`: Your Google Client ID

### Deploy Backend (Railway - Recommended)

1. **Go to:** https://railway.app
2. **Sign up** with GitHub
3. **New Project** → **Deploy from GitHub repo**
4. **Select your repository**
5. **Add Environment Variables:**
   - All variables from `backend/.env`
   - Update `GOOGLE_REDIRECT_URI` to your production URL

6. **Deploy!**

## Phase 4: Update Google OAuth for Production

1. **Go to Google Cloud Console:**
   - https://console.cloud.google.com/apis/credentials

2. **Update OAuth Client:**
   - Click on your OAuth client
   - Add production URLs to "Authorized JavaScript origins":
     - `https://your-domain.com`
     - `https://www.your-domain.com`
   - Add to "Authorized redirect URIs":
     - `https://your-domain.com/auth/google/callback`
     - `https://www.your-domain.com/auth/google/callback`
   - Click "SAVE"

3. **Update OAuth Consent Screen:**
   - Go to: https://console.cloud.google.com/apis/credentials/consent
   - Update:
     - App domain → Application home page: `https://your-domain.com`
     - App domain → Privacy policy: `https://your-domain.com/privacy-policy.html`
     - App domain → Terms of service: `https://your-domain.com/terms-of-service.html`
   - Add authorized domain: `your-domain.com`

4. **Publish App:**
   - Click "PUBLISH APP"
   - Click "CONFIRM"
   - Status will change to "In Production"

## Phase 5: Update Your Code

### Update Frontend Links

Update `frontend/src/components/auth/Signup.jsx` and `Login.jsx`:

```jsx
<a href="https://your-domain.com/privacy-policy.html" className="text-purple-500 hover:underline">
  Privacy Policy
</a>
<a href="https://your-domain.com/terms-of-service.html" className="text-purple-500 hover:underline">
  Terms of Service
</a>
```

### Update Footer Links

Update `frontend/src/components/landing/Footer.jsx`:

```jsx
<a href="/privacy-policy.html">Privacy Policy</a>
<a href="/terms-of-service.html">Terms of Service</a>
```

## Phase 6: Testing

1. **Test Google Sign-In:**
   - Try signing in with different Google accounts
   - Verify user data is saved correctly

2. **Test All Features:**
   - Registration
   - Login
   - Password reset (if implemented)
   - Recommendations
   - User preferences

3. **Test on Multiple Devices:**
   - Desktop browsers (Chrome, Firefox, Safari, Edge)
   - Mobile browsers (iOS Safari, Android Chrome)
   - Different screen sizes

## Phase 7: Monitoring & Maintenance

### Set Up Monitoring

1. **Backend Monitoring:**
   - Use Railway's built-in logs
   - Set up error tracking (Sentry)

2. **Frontend Monitoring:**
   - Use Vercel Analytics
   - Set up error tracking (Sentry)

3. **Database Backups:**
   - Set up automated MongoDB backups
   - Test restore procedures

### Security Checklist

- ✅ HTTPS enabled on all domains
- ✅ Environment variables secured
- ✅ CORS configured correctly
- ✅ Rate limiting enabled
- ✅ Input validation on all endpoints
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CSRF protection

## Quick Deployment Checklist

- [ ] Privacy Policy created and uploaded
- [ ] Terms of Service created and uploaded
- [ ] Domain name purchased
- [ ] Frontend deployed to Vercel
- [ ] Backend deployed to Railway
- [ ] Environment variables set in production
- [ ] Google OAuth updated with production URLs
- [ ] OAuth Consent Screen published
- [ ] SSL/HTTPS enabled
- [ ] DNS configured correctly
- [ ] All links updated to production URLs
- [ ] Tested on multiple devices
- [ ] Monitoring set up
- [ ] Backups configured

## Estimated Costs

**Free Tier (Good for starting):**
- Domain: $10-15/year
- Vercel: Free
- Railway: Free (with limits)
- MongoDB Atlas: Free (512MB)
- **Total: ~$15/year**

**Paid Tier (For scaling):**
- Domain: $10-15/year
- Vercel Pro: $20/month
- Railway: $5-20/month
- MongoDB Atlas: $9-57/month
- **Total: ~$50-100/month**

## Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Google OAuth**: https://developers.google.com/identity
- **MongoDB Atlas**: https://docs.atlas.mongodb.com

---

**Ready to deploy?** Start with Phase 1 (create legal documents) and work your way through each phase! 🚀
