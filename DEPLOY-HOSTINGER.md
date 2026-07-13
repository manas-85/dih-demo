# DIH Demo — Hostinger Deployment Guide

## Prerequisites

- Hostinger VPS plan (or Node.js hosting plan)
- Node.js 20.18.x installed on the server
- SSH access to the server

## 1. Build Locally

```bash
npm run build:demo
```

This sets `NEXT_PUBLIC_DEMO_MODE=true` and builds the app. All API calls are intercepted client-side with mock data — no backend needed.

## 2. Files to Upload

Upload the entire project directory to the server. The key directories are:

```
.next/           # Build output (required)
public/          # Static assets (required)
node_modules/    # Dependencies (or run npm install on server)
package.json     # For npm start
next.config.js   # Runtime config
.env.demo        # Demo environment variables
```

**Recommended**: Create a tarball locally and extract on server:

```bash
tar -czf dih-demo.tar.gz .next public node_modules package.json next.config.js .env.demo
```

## 3. Server Setup

SSH into your Hostinger VPS:

```bash
# Extract the build
mkdir -p /var/www/dih-demo
cd /var/www/dih-demo
tar -xzf dih-demo.tar.gz

# Or clone + build on server:
git clone <repo-url> /var/www/dih-demo
cd /var/www/dih-demo
npm install
npm run build:demo
```

## 4. Start the Application

```bash
# Load demo env vars and start
env-cmd -f .env.demo npx next start --port 3000
```

Or with environment variables inline:

```bash
NEXT_PUBLIC_DEMO_MODE=true NEXT_PUBLIC_API_URL=https://demo.dih.augmentgroup.ai NEXT_PUBLIC_AUTH_STRATEGY=jwt npx next start --port 3000
```

## 5. Process Manager (PM2)

For production-grade uptime, use PM2:

```bash
npm install -g pm2

# Create ecosystem file
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'dih-demo',
    script: 'node_modules/.bin/next',
    args: 'start --port 3000',
    env: {
      NEXT_PUBLIC_DEMO_MODE: 'true',
      NEXT_PUBLIC_API_URL: 'https://demo.dih.augmentgroup.ai',
      NEXT_PUBLIC_AUTH_STRATEGY: 'jwt',
      NEXT_PUBLIC_ENV: 'demo',
      NEXT_PUBLIC_RECAPTCHA_ENABLED: 'false',
      NODE_ENV: 'production',
    },
  }],
};
EOF

pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Auto-start on reboot
```

## 6. Nginx Reverse Proxy (Optional)

If serving on port 80/443 with a domain:

```nginx
server {
    listen 80;
    server_name demo.dih.augmentgroup.ai;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Then enable SSL with Certbot:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d demo.dih.augmentgroup.ai
```

## 7. Verify

Visit `http://<your-server-ip>:3000` (or your domain). The app should:

1. Auto-redirect from login to `/dashboard/home`
2. Show all sidebar pages with static demo data
3. Work without any backend API

## Demo Mode Details

- **Auth bypass**: Middleware, auth guards, and guest guards all skip checks when `NEXT_PUBLIC_DEMO_MODE=true`
- **Mock user**: Auto-authenticated as "Sara Chen" (admin role)
- **API interceptor**: All Axios requests return mock data — no network calls to backend
- **Static data**: All 28 dashboard pages use hardcoded data defined in component files

## Available Pages (28 total)

| Section | Pages |
|---------|-------|
| Workspace | Home, Triage |
| Atlas | Contacts, Unassigned, Review Queue, Merge Candidates, Project Proposals, Categories |
| Hub | Filed, Triage, Deals, Entities, Suppliers, Investors, Functions, Lifecycle, Merge |
| Diligence | Workbench Home, My Reviews, Provisioning |
| Products | Relationships, Legal, Asset Ops, Market Intel |
| Build | Workflow Studio |
| Admin | Audit Log, Team, Settings |
