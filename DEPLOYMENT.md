# Deployment Guide

This guide covers different ways to deploy the Slack Connect App.

## Local Development

### Prerequisites
- Node.js 16+ and npm
- Git

### Setup
```bash
# Clone the repository
git clone <your-repo-url>
cd slack-connect-app

# Install all dependencies
npm run install:all

# Copy environment files
cp backend/env.example backend/.env
cp frontend/env.example frontend/.env

# Edit backend/.env with your Slack credentials
# SLACK_CLIENT_ID=your_slack_client_id
# SLACK_CLIENT_SECRET=your_slack_client_secret
# SLACK_SIGNING_SECRET=your_slack_signing_secret

# Start development servers
npm run dev
```

## Docker Deployment

### Prerequisites
- Docker and Docker Compose

### Setup
```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Environment Variables
Create a `.env` file in the backend directory:
```env
SLACK_CLIENT_ID=your_slack_client_id
SLACK_CLIENT_SECRET=your_slack_client_secret
SLACK_SIGNING_SECRET=your_slack_signing_secret
SLACK_REDIRECT_URI=http://your-domain.com/auth/slack/callback
FRONTEND_URL=http://your-domain.com
```

## Production Deployment

### Backend (Node.js)

#### Option 1: PM2 Process Manager
```bash
# Install PM2 globally
npm install -g pm2

# Build the application
npm run build:backend

# Start with PM2
cd backend
pm2 start dist/server.js --name "slack-connect-backend"

# Save PM2 configuration
pm2 save
pm2 startup
```

#### Option 2: Systemd Service
Create `/etc/systemd/system/slack-connect-backend.service`:
```ini
[Unit]
Description=Slack Connect Backend
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/slack-connect-app/backend
ExecStart=/usr/bin/node dist/server.js
Restart=always
Environment=NODE_ENV=production
Environment=PORT=5000

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
sudo systemctl enable slack-connect-backend
sudo systemctl start slack-connect-backend
```

### Frontend (Nginx)

#### Nginx Configuration
Create `/etc/nginx/sites-available/slack-connect`:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/slack-connect-app/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/slack-connect /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### SSL with Let's Encrypt
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Environment Configuration

### Production Environment Variables

#### Backend
```env
NODE_ENV=production
PORT=5000
SLACK_CLIENT_ID=your_slack_client_id
SLACK_CLIENT_SECRET=your_slack_client_secret
SLACK_SIGNING_SECRET=your_slack_signing_secret
SLACK_REDIRECT_URI=https://your-domain.com/auth/slack/callback
FRONTEND_URL=https://your-domain.com
```

#### Frontend
```env
VITE_API_BASE_URL=https://your-domain.com/api
```

## Database Setup

### SQLite (Default)
The application uses SQLite by default. Ensure the data directory is writable:
```bash
mkdir -p backend/data
chmod 755 backend/data
```

### PostgreSQL (Optional)
To use PostgreSQL instead of SQLite:

1. Install PostgreSQL dependencies:
```bash
cd backend
npm install pg @types/pg
```

2. Update database configuration in `src/config/database.ts`

3. Set environment variables:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/slack_connect
```

## Monitoring and Logging

### Application Logs
```bash
# PM2 logs
pm2 logs slack-connect-backend

# Systemd logs
sudo journalctl -u slack-connect-backend -f

# Docker logs
docker-compose logs -f backend
```

### Health Check Endpoint
The backend provides a health check endpoint:
```
GET /health
```

### Performance Monitoring
Consider using tools like:
- New Relic
- DataDog
- PM2 monitoring
- Nginx status module

## Security Considerations

### Production Security
1. **Environment Variables**: Never commit `.env` files
2. **HTTPS**: Always use HTTPS in production
3. **Rate Limiting**: Already configured in the app
4. **CORS**: Configure for your domain only
5. **Helmet**: Security headers are enabled
6. **Input Validation**: Validate all user inputs

### Firewall Configuration
```bash
# Allow only necessary ports
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

## Backup Strategy

### Database Backup
```bash
# SQLite backup
cp backend/data/slack_connect.db backup/slack_connect_$(date +%Y%m%d).db

# Automated backup script
#!/bin/bash
BACKUP_DIR="/path/to/backups"
DATE=$(date +%Y%m%d_%H%M%S)
cp backend/data/slack_connect.db "$BACKUP_DIR/slack_connect_$DATE.db"
find "$BACKUP_DIR" -name "*.db" -mtime +7 -delete
```

### Application Backup
```bash
# Backup application files
tar -czf slack-connect-app-$(date +%Y%m%d).tar.gz \
  --exclude=node_modules \
  --exclude=*.db \
  --exclude=.env \
  .
```

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   sudo lsof -i :5000
   sudo kill -9 <PID>
   ```

2. **Permission denied**
   ```bash
   sudo chown -R $USER:$USER /path/to/app
   chmod +x start.sh
   ```

3. **Database locked**
   ```bash
   # Check if another process is using the database
   fuser backend/data/slack_connect.db
   ```

4. **Slack OAuth errors**
   - Verify redirect URI matches exactly
   - Check Slack app credentials
   - Ensure required scopes are added

### Debug Mode
Enable debug logging:
```bash
DEBUG=slack-connect:* npm start
```

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx, HAProxy)
- Multiple backend instances
- Shared database (PostgreSQL)
- Redis for session storage

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Enable compression
- Use CDN for static assets

## Support and Maintenance

### Regular Maintenance
- Update dependencies monthly
- Monitor disk space
- Check application logs
- Backup database regularly
- Monitor SSL certificate expiration

### Update Process
```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm run install:all

# Build applications
npm run build

# Restart services
pm2 restart slack-connect-backend
sudo systemctl reload nginx
``` 