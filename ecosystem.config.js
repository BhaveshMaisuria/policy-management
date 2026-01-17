module.exports = {
  apps: [
    {
      name: "policy-api",
      script: "dist/server.js",

      instances: "max",
      exec_mode: "cluster",

      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 4000,
      },
    },
  ],
};
