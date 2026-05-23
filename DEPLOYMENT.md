# 🚀 DEPLOYMENT GUIDE - Prowider Lead Distribution System

Complete guide to deploy the system to production.

---

## Pre-Deployment Checklist

### Local Testing
- [ ] `npm install` completed without errors
- [ ] `.env.local` configured with MongoDB URI
- [ ] `npm run dev` starts successfully
- [ ] Application accessible at `http://localhost:3000`
- [ ] Database initialized (all 8 providers created)
- [ ] Can submit leads
- [ ] Can view dashboard
- [ ] Webhooks working

### Build Testing
- [ ] `npm run build` completes without errors
- [ ] No TypeScript errors
- [ ] No build warnings
- [ ] `npm start` works in production mode

### Data Verification
- [ ] Test lead creation works
- [ ] Duplicate prevention working
- [ ] Fair distribution verified
- [ ] Webhook idempotency tested
- [ ] Real-time updates working

---

## Deployment Options

### Option 1: Vercel (Recommended for Next.js)

**Advantages**:
- ✅ Optimized for Next.js
- ✅ Automatic deployments from Git
- ✅ Free tier available
- ✅ Built-in CI/CD
- ✅ Global CDN

**Steps**:

1. **Prepare Repository**
   ```bash
   # Initialize git if not done
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Push to GitHub**
   ```bash
   # Create repo on GitHub
   # Then push
   git remote add origin https://github.com/your-username/repo-name.git
   git branch -M main
   git push -u origin main
   ```

3. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel
   ```

4. **Configure Environment**
   - In Vercel dashboard → Project Settings → Environment Variables
   - Add: `MONGODB_URI=your_production_uri`
   - Add: `NODE_ENV=production`

5. **Deploy**
   ```bash
   vercel --prod
   ```

**Result**: Your app is live at `https://your-project.vercel.app`

---

### Option 2: Heroku

**Advantages**:
- ✅ Easy one-click deployment
- ✅ Built-in git integration
- ✅ Free tier available (limited)
- ✅ Good for rapid prototyping

**Steps**:

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   
   # Windows
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-app-name
   ```

4. **Add MongoDB URI**
   ```bash
   heroku config:set MONGODB_URI=your_production_uri
   heroku config:set NODE_ENV=production
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

**Result**: Your app is live at `https://your-app-name.herokuapp.com`

---

### Option 3: AWS Lambda + API Gateway

**Advantages**:
- ✅ Highly scalable
- ✅ Pay per use
- ✅ Global infrastructure

**Steps**:

1. **Install Serverless Framework**
   ```bash
   npm install -g serverless
   ```

2. **Configure AWS Credentials**
   ```bash
   serverless config credentials --provider aws --key YOUR_KEY --secret YOUR_SECRET
   ```

3. **Deploy**
   ```bash
   serverless deploy
   ```

---

### Option 4: Docker + Your Own Server

**Advantages**:
- ✅ Full control
- ✅ Flexible
- ✅ Cost-effective for high load

**Dockerfile**:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

**Deploy**:
```bash
docker build -t prowider .
docker run -e MONGODB_URI=your_uri -p 3000:3000 prowider
```

---

## Database Setup for Production

### Option 1: MongoDB Atlas (Recommended)

1. **Create Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free account

2. **Create Cluster**
   - Click "Create" 
   - Choose free tier (M0)
   - Select region
   - Click "Create Cluster"

3. **Create Database User**
   - Go to Database Access
   - Click "Add New Database User"
   - Set username and password
   - Click "Add User"

4. **Get Connection String**
   - Go to Clusters
   - Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password

5. **Set Environment Variable**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/prowider_leads?retryWrites=true&w=majority
   ```

### Option 2: Self-Hosted MongoDB

1. **Install MongoDB**
   ```bash
   # Ubuntu
   sudo apt-get install -y mongodb
   
   # macOS
   brew install mongodb-community
   ```

2. **Start MongoDB**
   ```bash
   mongod
   ```

3. **Connection String**
   ```env
   MONGODB_URI=mongodb://your-server-ip:27017/prowider_leads
   ```

---

## Production Configuration

### .env.production

```env
# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/prowider_leads?retryWrites=true&w=majority
NODE_ENV=production

# Optional: Add authentication later
# JWT_SECRET=your-secret-key
# API_KEY=your-api-key
```

### next.config.mjs

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  
  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          }
        ],
      },
    ];
  },
};

export default nextConfig;
```

---

## Build & Deployment Commands

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Check Build Output
```bash
du -sh .next
# Shows build size
```

---

## Post-Deployment

### Initialize Production Database

1. **Visit Your App URL**
   ```
   https://your-app-name.vercel.app/test-tools
   ```

2. **Click "Initialize Database"**
   - Creates 8 providers
   - Sets up default quotas

3. **Verify**
   - Submit test lead
   - Check dashboard
   - Test all features

### Monitor Performance

**Vercel Analytics**
- Automatic performance tracking
- Response time monitoring
- Error tracking

**Custom Monitoring**
```javascript
// Add to your API routes
console.log(`[${new Date().toISOString()}] ${method} ${path} - ${status}`);
```

---

## Production Best Practices

### Security
- ✅ Use HTTPS only
- ✅ Set secure environment variables
- ✅ Implement rate limiting
- ✅ Add authentication for admin endpoints
- ✅ Validate all inputs

### Performance
- ✅ Enable database indexes
- ✅ Use CDN for static assets
- ✅ Implement caching
- ✅ Monitor response times

### Reliability
- ✅ Set up error monitoring
- ✅ Implement automated backups
- ✅ Monitor database size
- ✅ Set up alerting

### Scalability
- ✅ Use database read replicas
- ✅ Implement API rate limiting
- ✅ Consider WebSocket for real-time
- ✅ Plan for horizontal scaling

---

## Monitoring & Logging

### Application Logs

**Vercel**:
- Automatic logs in Vercel dashboard
- Real-time function logs

**Heroku**:
```bash
heroku logs --tail
```

**Custom Logging**:
```javascript
// Add to your API routes
const timestamp = new Date().toISOString();
console.log(`[${timestamp}] ${method} ${endpoint} - ${statusCode}`);
```

### Database Monitoring

**MongoDB Atlas**:
- Built-in performance insights
- Query profiling
- Storage size monitoring

---

## Scaling Considerations

### Current Limits
- Single Next.js instance
- Single MongoDB database
- Shared hardware

### For 1000s of Leads/Day
1. **Add database read replicas**
2. **Implement Redis caching**
3. **Use CDN for static files**
4. **Consider WebSocket for real-time**
5. **Implement load balancing**

### For Global Scale
1. **Use MongoDB Atlas multi-region**
2. **Deploy to multiple regions**
3. **Implement edge functions**
4. **Use global CDN**

---

## Troubleshooting Production

### App Won't Start
```bash
# Check logs
vercel logs --tail

# Check environment variables
vercel env ls

# Rebuild
vercel redeploy
```

### Database Connection Failed
```
Error: MONGODB_URI not set
Solution: Add to environment variables
```

### High Latency
```
Symptoms: Slow response times
Solutions:
- Add database indexes
- Enable caching
- Upgrade database tier
```

### Database Size Growing
```
Check: MongoDB Atlas storage
Action: Archive old data or upgrade plan
```

---

## Rollback Procedure

### Vercel
```bash
# View deployments
vercel list

# Rollback to previous version
vercel rollback
```

### Heroku
```bash
# View releases
heroku releases

# Rollback to previous version
heroku releases:rollback
```

---

## Cost Estimation

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Next.js Hosting (Vercel) | $0 | $10-100/month |
| MongoDB (Atlas) | 512MB | $9/month+ |
| CDN | Included | Included |
| **Total** | **$0** | **$20-110/month** |

---

## Maintenance Plan

### Weekly
- [ ] Monitor error rates
- [ ] Check response times
- [ ] Review logs for issues

### Monthly
- [ ] Backup database
- [ ] Review costs
- [ ] Update dependencies
- [ ] Test disaster recovery

### Quarterly
- [ ] Security audit
- [ ] Performance review
- [ ] Capacity planning
- [ ] Feature releases

---

## Backup & Recovery

### MongoDB Atlas Backups
- Automatic daily backups included
- Manual backups available
- Point-in-time recovery

### Manual Backup
```bash
# Export data
mongodump --uri "mongodb+srv://..." --out ./backup

# Import data
mongorestore --uri "mongodb+srv://..." ./backup
```

---

## SSL/TLS Certificate

### Vercel
- Automatic HTTPS ✓
- Free SSL certificate ✓
- Auto-renewal ✓

### Heroku
- Free automatic HTTPS ✓
- Managed by Heroku ✓

### Custom Domain
- Add your domain in hosting dashboard
- Update DNS records
- Wait for propagation (24-48 hours)

---

## Version Control & CI/CD

### GitHub Actions Example
```yaml
name: Deploy
on: [push]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - run: npm test
      - uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

---

## Quick Deployment Checklists

### Deploy to Vercel
- [ ] Push code to GitHub
- [ ] Connect GitHub to Vercel
- [ ] Set environment variables
- [ ] Deploy

### Deploy to Heroku
- [ ] Create Heroku app
- [ ] Set environment variables
- [ ] Push code to Heroku
- [ ] Check logs

---

## Support & Troubleshooting

| Issue | Solution |
|-------|----------|
| App crashes | Check logs, verify env vars |
| Database connection failed | Verify MongoDB URI, check firewall |
| Slow performance | Add indexes, check resources |
| High costs | Review usage, optimize queries |

---

## After Deployment

1. **Test Everything**
   - Submit lead
   - View dashboard
   - Test webhooks

2. **Set Up Monitoring**
   - Enable error tracking
   - Set up alerts
   - Monitor performance

3. **Document Process**
   - Record deployment URL
   - Note environment variables
   - Document admin procedures

4. **Train Team**
   - Show how to monitor
   - Explain error procedures
   - Review rollback process

---

## Final Checklist

- [ ] Code deployed and live
- [ ] Database initialized
- [ ] Environment variables set
- [ ] HTTPS enabled
- [ ] Monitoring set up
- [ ] Backups configured
- [ ] Team trained
- [ ] Documentation updated

---

**Deployment Guide Complete** ✓
**Ready for Production** ✓

For support, refer to your hosting provider's documentation.
