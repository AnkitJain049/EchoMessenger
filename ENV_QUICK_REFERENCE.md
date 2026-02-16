# Environment Quick Reference

## Switching Between Development and Production

### Development Setup
```bash
# Server: server/.env
PORT=3001
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/echomessenger
JWT_SECRET=dev-secret-key
CLOUDINARY_CLOUD_NAME=dev_cloud
CLOUDINARY_API_KEY=dev_key
CLOUDINARY_API_SECRET=dev_secret

# Client: client/.env
VITE_API_URL=http://localhost:3001
```

**Commands:**
```bash
cd server && npm start          # Backend on :3001
cd client && npm run dev        # Frontend on :5173
```

---

### Production Setup

#### Option 1: Heroku (Backend) + Vercel (Frontend)

**Server (Heroku):**
```bash
# Set environment variables on Heroku
heroku config:set CLIENT_URL=https://yourfrontend.vercel.app
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set JWT_SECRET=your_strong_secret
heroku config:set CLOUDINARY_CLOUD_NAME=your_cloud
heroku config:set CLOUDINARY_API_KEY=your_key
heroku config:set CLOUDINARY_API_SECRET=your_secret

# Deploy
git push heroku main
```

**Client (Vercel):**
```bash
# Set environment variables in Vercel dashboard
VITE_API_URL=https://your-heroku-app.herokuapp.com

# Or via Vercel CLI
vercel env add VITE_API_URL https://your-backend.com
```

#### Option 2: Docker Containers

**Create `server/Dockerfile`:**
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

**Create `client/Dockerfile`:**
```dockerfile
FROM node:18 as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## Environment Variable Reference

### Server (.env variables)

| Variable | Purpose | Dev | Prod |
|----------|---------|-----|------|
| `PORT` | Server port | 3001 | 3001 |
| `CLIENT_URL` | CORS origin | http://localhost:5173 | https://yourdomain.com |
| `MONGODB_URI` | Database | mongodb://localhost:27017/echomessenger | MongoDB Atlas URI |
| `JWT_SECRET` | Token secret | dev-key | Strong random string |
| `CLOUDINARY_CLOUD_NAME` | Photo storage | dev-cloud | Your cloud |
| `CLOUDINARY_API_KEY` | Photo API key | dev-key | Your key |
| `CLOUDINARY_API_SECRET` | Photo API secret | dev-secret | Your secret |

### Client (.env variables)

| Variable | Purpose | Dev | Prod |
|----------|---------|-----|------|
| `VITE_API_URL` | Backend URL | http://localhost:3001 | https://api.yourdomain.com |

---

## Generate Strong JWT Secret

```bash
# macOS/Linux
openssl rand -hex 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or online: https://randomkeygen.com/
```

Output: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0`

Use this as your JWT_SECRET in production.

---

## Verify Environment Variables Are Loaded

### Server
```javascript
// Add to server/index.js to log (remove before production)
console.log("CLIENT_URL:", process.env.CLIENT_URL);
console.log("MONGODB Connected:", !!process.env.MONGODB_URI);
```

### Client
```javascript
// Add to client/src/config/api.js
console.log("API_BASE_URL:", import.meta.env.VITE_API_URL);
```

---

## Common Issues

### "Access to XMLHttpRequest blocked by CORS policy"

**Cause:** `CLIENT_URL` doesn't match frontend URL

**Fix:** Check your domain:
```bash
# The URL in the browser should match CLIENT_URL
# Browser shows: https://yourdomain.com
# Change: CLIENT_URL=https://yourdomain.com (no trailing slash)
```

### "Cannot connect to MongoDB"

**Cause:** Wrong MONGODB_URI or MongoDB not running

**Fix:**
- Local: `mongodb://127.0.0.1:27017/echomessenger`
- Atlas: `mongodb+srv://user:password@cluster.mongodb.net/Chat_App`
- Check connection string format

### Socket.IO connection fails

**Cause:** CORS not allowing WebSocket

**Fix:** Make sure both Express CORS and Socket.IO CORS have same origin:
```javascript
// They should both use process.env.CLIENT_URL
```

---

## Deployment Platforms

### Backend Hosting
- **Heroku** - `heroku config:set KEY=value`
- **Railway** - Variables in dashboard
- **Render** - Environment section in dashboard
- **AWS** - Elastic Beanstalk or Lambda
- **Google Cloud** - Cloud Run or Compute Engine
- **Azure** - App Service

### Frontend Hosting
- **Vercel** - Environment section in dashboard
- **Netlify** - Build & deploy settings
- **GitHub Pages** - Limited (no backend)
- **S3 + CloudFront** - AWS
- **Any static hosting** - Copy `dist` folder

---

## Production Checklist

```
Security
- [ ] JWT_SECRET is strong random string (32+ chars)
- [ ] .env file in .gitignore
- [ ] No secrets in code or commits
- [ ] HTTPS enabled (not HTTP)
- [ ] CORS restricted to your domain

Configuration
- [ ] CLIENT_URL points to frontend domain
- [ ] VITE_API_URL points to backend domain
- [ ] MongoDB Atlas IP allowlist configured
- [ ] Cloudinary credentials set
- [ ] DATABASE connection tested

Deployment
- [ ] Backend deployed and running
- [ ] Frontend deployed and building
- [ ] Environment variables set on hosting
- [ ] CORS errors cleared (tested in DevTools)
- [ ] WebSocket connection working (test in Network tab)
- [ ] Login/signup tested end-to-end
- [ ] Message sending tested
- [ ] File upload tested (profiles)
- [ ] Monitoring/logs configured

Post-Deployment
- [ ] Monitor server logs for errors
- [ ] Monitor client console for CORS
- [ ] Test on different browsers
- [ ] Test on mobile devices
- [ ] Setup error alerting
- [ ] Regular backups configured
- [ ] Dependencies updated
```

---

## Scripts for Quick Setup

### Setup Development Locally

```bash
#!/bin/bash

# Clone repo (if needed)
git clone <repo>
cd project

# Server setup
cd server
cp .env.example .env
# Edit .env with your values
npm install

# Client setup
cd ../client
cp .env.example .env
# Edit .env with http://localhost:3001
npm install

echo "✅ Setup complete!"
echo "Run 'npm start' in server/"
echo "Run 'npm run dev' in client/"
```

### Deploy Production

```bash
#!/bin/bash

# Update version
npm version patch

# Build client
cd client
npm run build

# Push to git
git add .
git commit -m "Production build"
git push

# Deploy (manual on hosting platforms)
# Then verify:
# - Check backend logs
# - Check frontend in browser
# - Test CORS
# - Test WebSocket
```

---

## Monitoring

### Server Logs
```bash
# Heroku
heroku logs --tail

# SSH to server
ssh user@server
tail -f server.log
```

### Client Errors
- Open DevTools (F12)
- Check Console for JavaScript errors
- Check Network tab for CORS/failed requests
- Check Application tab for stored user/token

### Test Endpoints
```bash
# Test backend health
curl https://your-backend.com/health

# Test CORS
curl -H "Origin: https://your-frontend.com" \
     -H "Access-Control-Request-Method: POST" \
     -X OPTIONS \
     https://your-backend.com/api/auth/login
```
