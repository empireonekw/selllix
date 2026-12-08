/**
 * PM2 config for selllix.com.
 *
 * Its own app name and port, so it never touches other sites on the same server.
 * It listens on 127.0.0.1 only: the public reaches it through nginx.
 * One process: the login/contact rate limiter lives in process memory.
 *
 *   pm2 start ecosystem.config.cjs     # first time (setup.sh does this)
 *   pm2 logs selllix                   # live logs
 *
 * Deploys after that: bash scripts/deploy.sh
 */
// The port setup.sh chose (saved in .port when 5200 is taken on the server).
const fs = require('fs')
const path = require('path')
const savedPort = (() => { try { return Number(fs.readFileSync(path.join(__dirname, '.port'), 'utf8').trim()) } catch { return 0 } })()
const PORT = Number(process.env.PORT) || savedPort || 5200

module.exports = {
  apps: [
    {
      name: 'selllix',
      script: 'node_modules/next/dist/bin/next',
      args: `start -p ${PORT} -H 127.0.0.1`,
      exec_mode: 'fork',
      instances: 1,
      autorestart: true,
      node_args: `--max-old-space-size=${Number(process.env.NODE_HEAP_MB) || 768}`,
      max_memory_restart: process.env.PM2_MAX_MEMORY || '1000M',
      exp_backoff_restart_delay: 200,
      kill_timeout: 8000,
      time: true,
      env: {
        NODE_ENV: 'production',
        PORT: String(PORT),
      },
    },
  ],
}
