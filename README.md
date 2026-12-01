# FAST Careers Website

## Deployment

Configure the existing Hostinger Express app to deploy from the repository
root on the `main` branch. Select npm and use `index.js` as the entry file.
Enable automatic deployment for GitHub pushes to `main`.

The root npm install runs `bash build.sh` through `postinstall`. It compiles
the Express backend and builds Vite from the same commit. The entry file
starts Express with the backend working directory, and Express serves the
frontend from `backend/public`.

Check the deployment log for `Build complete!`, then verify
`https://fast-india.com/contact` and `https://fast-india.com/api/health`.

## Development

- Frontend: React + Vite
- Backend: Express + TypeScript + Prisma
