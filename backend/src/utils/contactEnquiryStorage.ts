import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';

let schemaRecovery: Promise<void> | undefined;

function recoverContactEnquirySchema() {
  schemaRecovery ??= (async () => {
    const sql = await readFile(path.join(__dirname, '../../prisma/contact-enquiries.sql'), 'utf8');
    const statements = sql.split(';').map(statement => statement.trim()).filter(Boolean);

    await prisma.$transaction(async transaction => {
      // Serialize table creation when several app instances receive requests at once.
      await transaction.$queryRaw`
        SELECT 1 AS locked FROM pg_advisory_xact_lock(1447836226, 1)
      `;
      for (const statement of statements) {
        // Prisma executes one statement at a time. Only the bundled SQL is used here.
        await transaction.$executeRawUnsafe(statement);
      }
    });
  })().finally(() => {
    schemaRecovery = undefined;
  });
  return schemaRecovery;
}

export async function withContactEnquiryStorage<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2021') throw error;
    await recoverContactEnquirySchema();
    return operation();
  }
}
