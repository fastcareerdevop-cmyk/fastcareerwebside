# FAST Careers Website

## Deployment

Configure the existing Hostinger Node.js deployment to watch the `main` branch
with the repository root as its working directory.

- Build command: `bash build.sh`
- Start command: `npm start --prefix backend`
- Entry file (if required): `backend/dist/server.js`

The build compiles the Express backend and builds Vite from the same commit.
Express serves the resulting frontend from `backend/public`. With auto-deploy
enabled, pushes and merges to `main` deploy source changes for both apps.

Check the deployment log for `Build complete!`, then verify
`https://fast-india.com/contact` and `https://fast-india.com/api/health`.

## Development

- Frontend: React + Vite
- Backend: Express + TypeScript + Prisma
