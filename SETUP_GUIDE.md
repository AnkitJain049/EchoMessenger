# EchoMessenger - Setup & Deployment Guide

## Table of Contents
1. [Development Setup](#development-setup)
2. [Environment Configuration](#environment-configuration)
3. [CORS Configuration](#cors-configuration)
4. [Production Deployment](#production-deployment)
5. [Frontend Build](#frontend-build)
6. [Backend Deployment](#backend-deployment)

---

## Development Setup

### Prerequisites
- Node.js (v14+)
- MongoDB (local or MongoDB Atlas)
- Cloudinary account
- npm or yarn

### Step 1: Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 2: Environment Variables

#### Server Setup
1. Copy `.env.example` to `.env` in the `server` directory:
```bash
cp server/.env.example server/.env
```

2. Update `server/.env` with your values:
```env
PORT=3001
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

#### Client Setup
1. Copy `.env.example` to `.env` in the `client` directory:
```bash
cp client/.env.example client/.env
```

2. Update `client/.env`:
```env
VITE_API_URL=http://localhost:3001
```

### Step 3: Setup MongoDB

#### Option A: Local MongoDB
```bash
# Start MongoDB service (macOS)
brew services start mongodb-community

# Start MongoDB service (Linux/Windows)
# Follow MongoDB documentation for your OS
```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/Chat_App`
4. Add to `server/.env` as `MONGODB_URI`

### Step 4: Setup Cloudinary (Optional - for profile photos)

1. Create account at https://cloudinary.com/console
2. Get your credentials:
   - Cloud Name
   - API Key
   - API Secret
3. Add to `server/.env`

### Step 5: Start Development

#### Terminal 1 - Backend
```bash
cd server
npm install
npm start
# Server runs on http://localhost:3001
```

#### Terminal 2 - Frontend
```bash
cd client
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## Environment Configuration

### Backend Environment Variables

| Variable | Description | Example |
|----------|-------------|----|
| `PORT` | Server port | `3001` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `JWT_SECRET` | Secret for JWT tokens | `your-long-random-string` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your-secret` |

### Frontend Environment Variables

| Variable | Description | Example |
|----------|-------------|----|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3001` |

---

## CORS Configuration

### How It Works

The backend uses the `CLIENT_URL` environment variable to configure CORS:

```javascript
// server/index.js
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true
}));
```

### Development
```env
CLIENT_URL=http://localhost:5173
```

### Production
```env
CLIENT_URL=https://yourdomain.com
```

### Multiple Origins (if needed)

Modify `server/index.js`:
```javascript
const corsOrigins = [
  process.env.CLIENT_URL,
  process.env.SECONDARY_DOMAIN  // optional
].filter(Boolean);

app.use(cors({
  origin: corsOrigins,
  methods: ["GET", "POST"],
  credentials: true
}));
```

---

## Production Deployment

### Frontend Deployment (Vercel/Netlify)

#### Environment Variables in Hosting Platform
```
VITE_API_URL=https://api.yourdomain.com
```

#### Build & Deploy
```bash
cd client
npm run build
# Deploy 'dist' folder to your hosting
```

### Backend Deployment (Heroku/Railway/DigitalOcean)

#### Environment Variables
```env
# .env on production server
PORT=3001
CLIENT_URL=https://yourdomain.com
MONGODB_URI=your_mongodb_cloud_string
JWT_SECRET=very-long-random-secret-key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

#### Heroku Example
```bash
# Deploy code
git push heroku main

# Set environment variables
heroku config:set CLIENT_URL=https://yourdomain.com
heroku config:set JWT_SECRET=your-secret
# ... set others
```

---

## Frontend Build

### Development
```bash
cd client
npm run dev
```

### Production Build
```bash
cd client
npm run build
npm run preview
```

### Environment-Specific Builds

Create `.env.production`:
```env
VITE_API_URL=https://api.yourdomain.com
```

Build automatically uses `.env.production`:
```bash
npm run build
```

---

## Backend Deployment

### Express Server

The backend is a Node.js/Express server that can be deployed to:
- Heroku
- Railway
- DigitalOcean
- AWS
- Google Cloud
- Azure

### Health Check Endpoint (Optional - Add to server/index.js)

```javascript
app.get("/health", (req, res) => {
  res.json({ status: "🚀 SERVER RUNNING" });
});
```

### Logging for Production

Check `server/index.js` console output:
```
✅ MongoDB Connected
🚀 SERVER RUNNING
```

---

## Security Checklist

- [ ] Never commit `.env` files
- [ ] Use strong `JWT_SECRET` (generate with `openssl rand -hex 32`)
- [ ] Use HTTPS in production
- [ ] Keep dependencies updated
- [ ] Set proper `CLIENT_URL` for CORS
- [ ] Monitor MongoDB Atlas for suspicious activity
- [ ] Rotate Cloudinary credentials periodically
- [ ] Use environment variable services for secrets
- [ ] Enable CORS only for trusted domains
- [ ] Validate all user inputs

---

## Troubleshooting

### CORS Errors

**Problem:** "Access to XMLHttpRequest blocked by CORS policy"

**Solution:**
1. Check `CLIENT_URL` in `server/.env`
2. Ensure it matches your frontend URL exactly
3. Clear browser cache
4. Restart server

### Connection Refused

**Problem:** "Cannot connect to MongoDB" or "Cannot reach server"

**Solution:**
1. Check if MongoDB is running
2. Verify `MONGODB_URI` is correct
3. Check if server is running on `PORT` 3001
4. Check firewall settings

### 401 Unauthorized

**Problem:** "Invalid or expired token"

**Solution:**
1. Clear localStorage in browser
2. Login again
3. Check JWT_SECRET matches on server

---

## Files Generated for Production

- `PRODUCTION_SETUP.md` - Detailed production configuration
- `server/.env.example` - Server environment template
- `client/.env.example` - Client environment template
- `.gitignore` - Updated to exclude `.env` files

---

## API Endpoints

All endpoints are now configurable via environment variables.

### Frontend Configuration

See `client/src/config/api.js` for all endpoints:
- Auth: Login, Register, Profile, All Users
- Cloudinary: Upload Photo
- Socket: Real-time connections

---

## Support

For issues with:
- **MongoDB**: See [MongoDB Docs](https://docs.mongodb.com/)
- **Cloudinary**: See [Cloudinary Docs](https://cloudinary.com/documentation)
- **Socket.IO**: See [Socket.IO Docs](https://socket.io/docs/)
