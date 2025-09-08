# 🚀 Deployment Guide

## Quick Deployment Options

### Option 1: 🐳 One-Click Docker Deployment (Recommended)

The fastest way to get Cortesia running:

```bash
# Clone repository
git clone https://github.com/Paugb01/cortesia.git
cd cortesia

# One-click deployment
./docker-deploy.bat  # Windows
# or
./docker-deploy.sh   # Linux/Mac

# Access application
# Frontend: http://localhost
# API: http://localhost/api
# API Docs: http://localhost/api/docs
```

### Option 2: 🛠️ Manual Docker Compose

For more control over the deployment:

```bash
# Development environment
docker compose up --build -d

# Production environment  
docker compose -f docker-compose.prod.yml up --build -d

# View logs
docker compose logs -f

# Stop services
docker compose down
```

## 🌐 Production Deployment

### Prerequisites

Before deploying to production, ensure you have:

- [ ] Docker and Docker Compose installed
- [ ] Domain name configured (optional)
- [ ] SSL certificates (for HTTPS)
- [ ] Backup strategy planned
- [ ] Monitoring solution ready

### Environment Configuration

#### 1. Environment Variables

Create `.env` file in the project root:

```env
# Database Configuration
POSTGRES_DB=cortesia
POSTGRES_USER=cortesia_user
POSTGRES_PASSWORD=your_secure_password_here
DATABASE_URL=postgresql://cortesia_user:your_secure_password_here@db:5432/cortesia

# API Configuration
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
DEBUG=false
LOG_LEVEL=info

# Security
SECRET_KEY=your_super_secret_key_here
```

#### 2. Production Docker Compose

Use the production configuration:

```bash
# Deploy with production settings
docker compose -f docker-compose.prod.yml up -d

# Check status
docker compose -f docker-compose.prod.yml ps
```

### SSL/HTTPS Configuration

#### Option A: Nginx + Let's Encrypt

Add to your `nginx.conf`:

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/ssl/certs/yourdomain.com.crt;
    ssl_certificate_key /etc/ssl/private/yourdomain.com.key;
    
    # SSL Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    
    location / {
        proxy_pass http://web:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api/ {
        proxy_pass http://api:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

#### Option B: Cloudflare + Origin Certificates

1. Enable Cloudflare for your domain
2. Generate origin certificate in Cloudflare dashboard
3. Configure nginx with origin certificate
4. Set SSL mode to "Full (strict)" in Cloudflare

## ☁️ Cloud Platform Deployments

### AWS ECS (Elastic Container Service)

#### 1. Prepare ECR Repository

```bash
# Create ECR repository
aws ecr create-repository --repository-name cortesia-api
aws ecr create-repository --repository-name cortesia-web

# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

# Build and push images
docker build -t cortesia-api .
docker tag cortesia-api:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/cortesia-api:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/cortesia-api:latest
```

#### 2. ECS Task Definition

```json
{
  "family": "cortesia-task",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::123456789:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "cortesia-api",
      "image": "123456789.dkr.ecr.us-east-1.amazonaws.com/cortesia-api:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "DATABASE_URL",
          "value": "postgresql://user:pass@rds-endpoint:5432/cortesia"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/cortesia",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### Digital Ocean App Platform

#### 1. App Specification (`.do/app.yaml`)

```yaml
name: cortesia-app
services:
- name: api
  source_dir: /
  dockerfile_path: Dockerfile
  github:
    repo: your-username/cortesia
    branch: main
  http_port: 8000
  instance_count: 1
  instance_size_slug: basic-xxs
  env_vars:
  - key: DATABASE_URL
    value: ${db.DATABASE_URL}
- name: web
  source_dir: /frontend
  http_port: 80
  instance_count: 1
  instance_size_slug: basic-xxs

databases:
- name: db
  engine: PG
  version: "13"
  size_slug: db-s-1vcpu-1gb
```

#### 2. Deploy

```bash
# Install doctl CLI
# Deploy app
doctl apps create --spec .do/app.yaml
```

### Railway Deployment

#### 1. Railway Configuration

Create `railway.json`:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "DOCKERFILE"
  },
  "deploy": {
    "startCommand": "uvicorn main:app --host 0.0.0.0 --port $PORT",
    "healthcheckPath": "/health",
    "healthcheckTimeout": 300
  }
}
```

#### 2. Environment Variables

Set in Railway dashboard:
- `DATABASE_URL` (PostgreSQL addon)
- `ALLOWED_ORIGINS`
- `DEBUG=false`

### Google Cloud Run

#### 1. Build and Deploy

```bash
# Enable Cloud Run API
gcloud services enable run.googleapis.com

# Build with Cloud Build
gcloud builds submit --tag gcr.io/PROJECT-ID/cortesia-api

# Deploy
gcloud run deploy cortesia-api \
  --image gcr.io/PROJECT-ID/cortesia-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="DATABASE_URL=postgresql://..."
```

## 🔧 Database Setup

### Production Database Options

#### Option A: Managed Database Service

**AWS RDS PostgreSQL:**
```bash
# Create RDS instance
aws rds create-db-instance \
  --db-instance-identifier cortesia-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username cortesia_user \
  --master-user-password your_password \
  --allocated-storage 20
```

**Digital Ocean Managed Database:**
- Create through DO dashboard
- Copy connection string
- Update environment variables

#### Option B: Self-Hosted PostgreSQL

```bash
# Using Docker
docker run -d \
  --name cortesia-postgres \
  -e POSTGRES_DB=cortesia \
  -e POSTGRES_USER=cortesia_user \
  -e POSTGRES_PASSWORD=your_password \
  -v postgres_data:/var/lib/postgresql/data \
  -p 5432:5432 \
  postgres:13
```

### Database Initialization

The database will initialize automatically with:

1. **Schema Creation** (`db/init/01-create-schema.sql`)
2. **Table Creation** (`db/init/02-create-tables.sql`)  
3. **Demo Data** (`db/init/03-seed-data.sql`)

To skip demo data in production, remove the seed data file.

## 📊 Monitoring & Observability

### Health Checks

The application provides health check endpoints:

```bash
# API health
curl http://localhost/api/health

# Response
{"status": "healthy", "service": "cortesia-api"}
```

### Logging

#### Docker Logging

```bash
# View all logs
docker compose logs -f

# View specific service logs  
docker compose logs -f api
docker compose logs -f db
docker compose logs -f web
```

#### Centralized Logging (ELK Stack)

Add to `docker-compose.prod.yml`:

```yaml
services:
  api:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    
  # Add ELK stack
  elasticsearch:
    image: elasticsearch:7.14.0
    environment:
      - discovery.type=single-node
    
  logstash:
    image: logstash:7.14.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
      
  kibana:
    image: kibana:7.14.0
    ports:
      - "5601:5601"
```

### Metrics & Monitoring

#### Prometheus + Grafana

```yaml
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      
  grafana:
    image: grafana/grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

## 🔐 Security Best Practices

### Container Security

1. **Non-root user**: Containers run as `appuser`
2. **Read-only filesystem**: Where possible
3. **Resource limits**: CPU and memory constraints
4. **Security scanning**: Regular vulnerability scans

### Network Security

```yaml
# docker-compose.prod.yml
services:
  api:
    networks:
      - internal
    # Don't expose ports directly
    
  db:
    networks:
      - internal
    # Only accessible from other containers
    
  nginx:
    networks:
      - internal
      - external
    ports:
      - "80:80"
      - "443:443"

networks:
  internal:
    driver: bridge
    internal: true
  external:
    driver: bridge
```

### Application Security

1. **CORS Configuration**: Restrict allowed origins
2. **Input Validation**: Pydantic schemas validate all input
3. **SQL Injection Protection**: SQLAlchemy ORM prevents SQL injection
4. **Error Handling**: Don't expose sensitive information in errors

## 📈 Performance Optimization

### Database Performance

```sql
-- Add indexes for common queries
CREATE INDEX idx_contratos_fecha_realfin ON contratos(fecha_realfin);
CREATE INDEX idx_vehiculos_estado ON vehiculos(estado);
CREATE INDEX idx_contratos_empresa ON contratos(id_empresa);
```

### Caching

Add Redis for caching:

```yaml
services:
  redis:
    image: redis:alpine
    volumes:
      - redis_data:/data
```

### Load Balancing

For high traffic, add multiple API instances:

```yaml
services:
  api_1:
    build: .
    # ... configuration
    
  api_2: 
    build: .
    # ... configuration
    
  nginx:
    # Configure upstream load balancing
    # upstream api_backend {
    #   server api_1:8000;
    #   server api_2:8000;
    # }
```

## 🔄 Backup & Recovery

### Database Backup

```bash
# Automated backup script
#!/bin/bash
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup
docker exec cortesia-db pg_dump -U cortesia_user cortesia > "$BACKUP_DIR/cortesia_$DATE.sql"

# Compress
gzip "$BACKUP_DIR/cortesia_$DATE.sql"

# Cleanup old backups (keep 30 days)
find $BACKUP_DIR -name "cortesia_*.sql.gz" -mtime +30 -delete
```

### Volume Backup

```bash
# Backup Docker volumes
docker run --rm \
  -v cortesia_postgres_data:/data \
  -v $(pwd)/backups:/backups \
  alpine tar czf /backups/postgres_data_$(date +%Y%m%d).tar.gz -C /data .
```

### Recovery

```bash
# Restore from backup
docker exec -i cortesia-db psql -U cortesia_user cortesia < backup.sql
```

## 🚀 Scaling Considerations

### Horizontal Scaling

1. **Load Balancer**: Nginx or cloud load balancer
2. **Multiple API Instances**: Scale API containers
3. **Database Read Replicas**: For read-heavy workloads
4. **CDN**: For static assets

### Vertical Scaling

Update resource limits:

```yaml
services:
  api:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

---

## 🎯 Deployment Checklist

Before going live, ensure:

- [ ] Environment variables configured
- [ ] Database backup strategy in place
- [ ] SSL certificates installed
- [ ] Health checks working
- [ ] Monitoring configured
- [ ] Security headers configured
- [ ] Performance tested
- [ ] Error tracking setup
- [ ] Documentation updated
- [ ] Team trained on operations

*Your Cortesia system is ready for production deployment! 🚗✨*
