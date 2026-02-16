# Production Environment Configuration Guide

## Backend (.env) - Production Example

```
PORT=3001
CLIENT_URL=https://yourdomain.com
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/Chat_App?retryWrites=true&w=majority
JWT_SECRET=use-a-long-random-string-here-generate-with-openssl-rand-hex-32
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Client (.env) - Production Example

```
VITE_API_URL=https://api.yourdomain.com
```

## CORS Configuration

The backend now uses environment variables for CORS:
- `CLIENT_URL` in server `.env` - Allowed origins for HTTP requests
- Socket.IO also uses `CLIENT_URL` for WebSocket connections
- Both include `credentials: true` for cookie support

### For Multiple Origins (Production):
If you need to support multiple origins, you can modify `server/index.js`:

```javascript
const corsOrigins = [
  process.env.CLIENT_URL,
  "https://yourcdn.com"
].filter(Boolean);

app.use(cors({
  origin: corsOrigins,
  methods: ["GET", "POST"],
  credentials: true
}));
```

## Environment Variables

### Required for Backend:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens (use a strong random string)
- `CLIENT_URL` - Frontend URL (for CORS)

### Required for Frontend:
- `VITE_API_URL` - Backend API URL

### Optional:
- `PORT` - Server port (default: 3001)
- Cloudinary credentials for profile photo uploads

## Security Tips

1. Never commit `.env` files to version control
2. Use strong, random values for `JWT_SECRET`
3. Set `CLIENT_URL` to your actual domain in production
4. Use HTTPS in production URLs
5. Keep credentials in a secure vault or environment service
6. Regenerate secrets periodically
