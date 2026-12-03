import { Request, Response } from 'express';
import { sendContactEnquiry } from '../utils/emailService';

const cleanField = (value: unknown) => typeof value === 'string' ? value.trim() : '';

export const sendContactEmail = async (req: Request, res: Response) => {
  const name = cleanField(req.body?.name);
  const email = cleanField(req.body?.email);
  const phone = cleanField(req.body?.phone);
  const company = cleanField(req.body?.company);
  const message = cleanField(req.body?.message);

  if (!name || name.length > 100 || email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
      !phone || phone.length > 30 || company.length > 150 || !message || message.length > 3000) {
    res.status(400).json({ message: 'Please provide a name, valid email, phone number and message.' });
    return;
  }

  try {
    await sendContactEnquiry({ name, email, phone, company, message });
    res.status(200).json({ message: 'Enquiry sent successfully.' });
  } catch {
    res.status(503).json({ message: 'Email delivery is unavailable. Please try again later.' });
  }
};
