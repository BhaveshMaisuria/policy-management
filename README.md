# Policy API Service

---

## Environment Configuration

You already have the environment configuration file. Please rename/convert it:

**Convert `env` to `.env`**

---

## Development Mode

Runs the application with hot-reload using TypeScript.

```bash
npm install
npm run dev
```

## Production Mode

Builds and runs the compiled JavaScript output.

```bash
npm install
npm run build
npm start
```

## Production with PM2 (Cluster Mode)

Recommended for high-availability deployments.

Install PM2

```bash
npm install -g pm2
```

Build and start

```bash
npm run build
pm2 start ecosystem.config.js
```

Useful PM2 Commands

```bash
pm2 list
pm2 logs policy-api
pm2 restart policy-api
pm2 stop policy-api
```

## Docker Deployment

Runs the complete stack using Docker and Docker Compose.

```bash
docker-compose up --build
```
