# FAST Careers Website

## Deployment

Configure the existing Hostinger Express app to deploy from `backend` on the
`main` branch. Select npm and use `index.js` as the entry file.

The backend npm install compiles Express and, when the full repository is
available, builds Vite and copies its output to `backend/public`. A standalone
backend install uses the frontend assets already packaged in `backend/public`.

Check the deployment log for `Build complete!`, then verify
`https://fast-india.com/contact` and `https://fast-india.com/api/health`.

## Candidate mobile OTP

To require SMS OTP before candidates finish registration or log in, configure
the backend app's environment variables in Hostinger:

- `CANDIDATE_MOBILE_OTP_REQUIRED=true`
- `MSG91_AUTH_KEY` from the MSG91 dashboard
- `MSG91_OTP_TEMPLATE_ID` for the approved MSG91 OTP SMS template
- Keep the backend's existing `JWT_SECRET` configured.

Redeploy the backend after saving these values. The MSG91 account needs a
template approved for Indian mobile numbers. Verify delivery with a real
candidate number before enabling the setting for live traffic.

## Development

- Frontend: React + Vite
- Backend: Express + TypeScript + Prisma

## Performance indexes

For an existing PostgreSQL installation, run `backend/prisma/performance-indexes.sql` against
the deployment database in autocommit mode. Its concurrent statements add indexes for the
case-insensitive sign-in lookup and the date-ordered admin lists without updating user records.
MongoDB index definitions are in the User and IndustrialTraining models.
