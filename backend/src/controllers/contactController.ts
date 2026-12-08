import { Request, Response } from 'express';
import mongoose from 'mongoose';
import prisma from '../config/prisma';
import ContactEnquiry from '../models/ContactEnquiry';
import { Prisma } from '@prisma/client';
import { withContactEnquiryStorage } from '../utils/contactEnquiryStorage';
import { sendContactEnquiry } from '../utils/emailService';

const cleanField = (value: unknown) => typeof value === 'string' ? value.trim() : '';

export const sendContactEmail = async (req: Request, res: Response) => {
  const name = cleanField(req.body?.name);
  const email = cleanField(req.body?.email);
  const phone = cleanField(req.body?.phone);
  const company = cleanField(req.body?.company);
  const message = cleanField(req.body?.message);
  const type: 'employer' | 'contact' = req.body?.type === 'employer' ? 'employer' : 'contact';

  if (!name || name.length > 100 || email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
      !phone || phone.length > 30 || company.length > 150 || !message || message.length > 3000) {
    res.status(400).json({ message: 'Please provide a name, valid email, phone number and message.' });
    return;
  }

  if (type === 'employer' && !company) {
    res.status(400).json({ message: 'Please provide your organization name.' });
    return;
  }

  const enquiry = { name, email, phone, company, message, type };
  try {
    if (prisma) {
      await withContactEnquiryStorage(() => prisma.contactEnquiry.create({ data: enquiry }));
    } else {
      if (mongoose.connection.readyState !== 1) throw new Error('Database unavailable');
      await ContactEnquiry.create(enquiry);
    }
  } catch (error) {
    console.error('Contact enquiry storage failed', error instanceof Prisma.PrismaClientKnownRequestError ? error.code : 'unavailable');
    res.status(503).json({ message: 'Could not save your enquiry. Please try again later.' });
    return;
  }

  void sendContactEnquiry(enquiry).catch(() => {
    console.warn('A saved contact enquiry could not be emailed.');
  });
  res.status(201).json({ message: 'Enquiry received successfully.' });
};

export const listContactEnquiries = async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const pageSize = 25;
  const offset = (page - 1) * pageSize;

  if (!Number.isSafeInteger(page) || page < 1 || offset > 2_147_483_647) {
    res.status(400).json({ message: 'Invalid page number.' });
    return;
  }

  try {
    if (!prisma && mongoose.connection.readyState !== 1) throw new Error('Database unavailable');
    const rows = prisma
      ? await withContactEnquiryStorage(() => prisma.contactEnquiry.findMany({
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          skip: offset,
          take: pageSize + 1,
        }))
      : await ContactEnquiry.find()
          .select('name email phone company message type createdAt')
          .sort({ createdAt: -1, _id: -1 })
          .skip(offset)
          .limit(pageSize + 1)
          .lean()
          .then(documents => documents.map(({ _id, ...enquiry }) => ({ ...enquiry, id: String(_id) })));

    res.set('Cache-Control', 'no-store');
    res.json({ enquiries: rows.slice(0, pageSize), hasNextPage: rows.length > pageSize });
  } catch (error) {
    console.error('Contact enquiry storage failed', error instanceof Prisma.PrismaClientKnownRequestError ? error.code : 'unavailable');
    res.status(503).json({ message: 'Could not load enquiries. Please try again later.' });
  }
};
