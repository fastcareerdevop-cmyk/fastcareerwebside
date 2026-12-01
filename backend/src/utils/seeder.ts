import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import User from '../models/User';
import prisma from '../config/prisma';

export const seedAdmin = async () => {
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD;
  if (!email || !password) return;

  const profile = { firstName: 'System', lastName: 'Admin', email, role: 'admin' as const, profileCompleted: true };
  try {
    if (prisma) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (!existing) {
        await prisma.user.create({ data: { ...profile, password: await bcrypt.hash(password, 10) } });
      }
    } else if (mongoose.connection.readyState === 1 && !await User.exists({ email })) {
      await User.create({ ...profile, password });
    }
  } catch (error) {
    console.error('Unable to provision the configured administrator:', error);
  }
};
