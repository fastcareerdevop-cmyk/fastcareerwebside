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

To require YourBulkSMS SMS OTP before candidates finish registration or log in:

1. Run [candidate-sms-otp.sql](backend/prisma/candidate-sms-otp.sql) in the
   production Neon SQL Editor. The script creates the PostgreSQL OTP table.
2. Configure these backend environment variables in Hostinger:
   - `YOURBULKSMS_API_URL`: HTTPS Send SMS endpoint without query parameters
   - `YOURBULKSMS_AUTH_KEY`: auth key from Developer Tools
   - `YOURBULKSMS_SENDER_ID`: approved SMS sender ID
   - `YOURBULKSMS_ROUTE`: route number provided for OTP SMS
   - `YOURBULKSMS_DLT_TEMPLATE_ID`: approved DLT template ID
   - `YOURBULKSMS_OTP_MESSAGE`: exact approved SMS text with `{OTP}` in the code position
3. Keep the existing `DATABASE_URL` and `JWT_SECRET`. Set
   `CANDIDATE_MOBILE_OTP_REQUIRED=true` once the table and provider settings
   are ready, redeploy, and test delivery with a real candidate number.

The integration uses the domestic Send SMS JSON API. Confirm your provider's
success response with a test before using it for live traffic.

## Development

- Frontend: React + Vite
- Backend: Express + TypeScript + Prisma

## Performance indexes

For an existing PostgreSQL installation, run `backend/prisma/performance-indexes.sql` against
the deployment database in autocommit mode. Its concurrent statements add indexes for the
case-insensitive sign-in lookup and the date-ordered admin lists without updating user records.
MongoDB index definitions are in the User and IndustrialTraining models.
