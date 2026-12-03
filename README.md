# FAST Careers Website

## Deployment

Configure the existing Hostinger Express app to deploy from `backend` on the
`main` branch. Select npm and use `index.js` as the entry file.

The backend npm install compiles Express and, when the full repository is
available, builds Vite and copies its output to `backend/public`. A standalone
backend install uses the frontend assets already packaged in `backend/public`.

Check the deployment log for `Build complete!`, then verify
`https://fast-india.com/contact` and `https://fast-india.com/api/health`.

## Development

- Frontend: React + Vite
- Backend: Express + TypeScript + Prisma

## Performance indexes

For an existing PostgreSQL installation, run `backend/prisma/performance-indexes.sql` against
the deployment database in autocommit mode. Its concurrent statements add indexes for the
case-insensitive sign-in lookup and the date-ordered admin lists without updating user records.
MongoDB index definitions are in the User and IndustrialTraining models.
