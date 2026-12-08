# Local PostgreSQL setup

This configures a local PostgreSQL schema only. The application continues using
MongoDB until the data migration, backend conversion, and endpoint verification
are completed separately.

1. Start a local PostgreSQL server and create a database named `fastcareers`.
2. Add a local `DATABASE_URL` to `backend/.env`; do not replace the existing
   MongoDB settings. Use the local PostgreSQL user's credentials and do not
   commit them.
3. From `backend`, run:

   ```sh
   npm install --legacy-peer-deps
   npm run prisma:validate
   npm run prisma:generate
   npm run prisma:migrate:dev -- --name init
   ```

The migration command creates the local tables and writes the generated
migration under `prisma/migrations`. It does not import MongoDB records or
change production environment variables.

## Deploy the Enquiries page

If the table is missing, the backend applies the bundled SQL when it first
receives or lists an enquiry. If the runtime database role lacks permission to
create tables, apply `prisma/contact-enquiries.sql` using a database owner
before deploying:

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f prisma/contact-enquiries.sql
```

The script adds the enquiries table and its index. It can be applied more than
once. MongoDB deployments create the collection when the first enquiry is saved.

## Candidate SMS verification

Set the following values in the backend environment to enable verification:

- `CANDIDATE_MOBILE_OTP_REQUIRED=true`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_VERIFY_SERVICE_SID`

Use a Twilio Verify service with six-digit codes and SMS delivery enabled for
India. Candidate login uses the phone number saved on the account. Candidates
without a valid Indian mobile number need an account-data correction before
they can sign in. Release the updated mobile app before enabling verification
if users still sign in or register through the mobile app.
