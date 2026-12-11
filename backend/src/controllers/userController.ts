import { Request, Response } from 'express';
import mongoose from 'mongoose';
import prisma from '../config/prisma';
import User from '../models/User';
import Job from '../models/Job';
import Application from '../models/Application';
import bcrypt from 'bcrypt';
import { candidateMobileOtpRequired, CandidateOtpError, checkCandidateOtp, sendCandidateOtp } from '../utils/candidateMobileOtp';
import generateToken from '../utils/generateToken';
import { createHash, randomBytes, randomInt } from 'crypto';
import { isValidCityForState, isValidState } from '../utils/locationHelper';
import { isEmailDeliveryConfigured, sendPasswordResetOtp, verifyPasswordResetMailTransport } from '../utils/emailService';

import { checkRegistrationEmailOtp, issueRegistrationEmailOtp, normalizeRegistrationEmail, RegistrationEmailOtpError } from '../utils/registrationEmailOtp';

const isValidRegistrationLocation = (state: unknown, city: unknown) =>
  typeof state === 'string' && isValidState(state) &&
  typeof city === 'string' && city !== 'Other' &&
  (state === 'Delhi' ? city === 'Delhi' : isValidCityForState(city, state));

const normalizePhone = (phone: string) => phone.replace(/\D/g, '');

const phoneLookup = (phone: string) => {
  const formattedPhonePattern = `^(?:\\+?91\\D*)?${phone.split('').join('\\D*')}$`;
  return {
    $or: [
      { phoneNormalized: phone },
      { phone: { $regex: formattedPhonePattern } },
      { 'personalDetails.phone': { $regex: formattedPhonePattern } },
    ],
  };
};

const findUserByEmail = async (email: string) => {
  if (prisma) {
    try {
      const pgUser = await prisma.user.findFirst({
        where: { email: { equals: email.trim(), mode: 'insensitive' } }
      });
      if (pgUser) return pgUser;
    } catch (e) {
      if (mongoose.connection.readyState !== 1) throw e;
      console.warn('PostgreSQL account lookup failed; falling back to MongoDB.');
    }
  }
  if (mongoose.connection.readyState === 1) {
    return User.findOne({
      email: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
  }
  return null;
};

const clearPasswordResetState = (user: any) => {
  user.passwordResetOtpHash = undefined;
  user.passwordResetOtpExpires = undefined;
  user.passwordResetOtpSentAt = undefined;
  user.passwordResetOtpAttempts = 0;
  user.passwordResetTokenHash = undefined;
  user.passwordResetTokenExpires = undefined;
};

const loginFields = 'firstName lastName email password role phone resumeUrl linkedinUrl profileCompleted personalDetails caPortfolio qualifications experienceInfo';
const emailCollation = { locale: 'en', strength: 2 } as const;

async function findLoginAccount(email: string) {
  if (prisma) {
    try {
      const [account] = await prisma.$queryRaw<any[]>`
        SELECT id, "firstName", "lastName", email, password, role, phone, "resumeUrl", "linkedinUrl",
               "profileCompleted", "personalDetails", "caPortfolio", qualifications, "experienceInfo"
        FROM users WHERE lower(email) = ${email} LIMIT 1`;
      if (account) return account;
    } catch (error) {
      if (mongoose.connection.readyState !== 1) throw error;
    }
  }
  if (mongoose.connection.readyState === 1) {
    return User.findOne({ email }).collation(emailCollation).select(loginFields);
  }
  return null;
}

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
export const authUser = async (req: Request, res: Response) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password;

  if (!email || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = await findLoginAccount(email);
    if (!user?.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if ((user.role || 'candidate') === 'candidate' && candidateMobileOtpRequired()) {
      res.set('Cache-Control', 'no-store');
      if (req.body.otpChallenge === undefined) {
        return res.status(202).json(await sendCandidateOtp(user, 'candidate-login'));
      }
      await checkCandidateOtp(user, 'candidate-login', req.body.otpChallenge, req.body.otpCode);
    }

    return res.json({
      _id: user.id,
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role || 'candidate',
      phone: user.phone || '',
      resumeUrl: user.resumeUrl,
      linkedinUrl: user.linkedinUrl,
      profileCompleted: user.profileCompleted,
      personalDetails: user.personalDetails,
      caPortfolio: user.caPortfolio,
      qualifications: user.qualifications,
      experienceInfo: user.experienceInfo,
      token: generateToken(user.id, user.email),
    });
  } catch (error) {
    if (error instanceof CandidateOtpError) return res.status(error.status).json({ message: error.message });
    console.error('Error during authentication:', error);
    return res.status(500).json({ message: 'Unable to sign in right now. Please try again.' });
  }
};

import { sendRegistrationWhatsApp } from '../utils/whatsappService';

export const requestRegistrationEmailOtp = async (req: Request, res: Response) => {
  const email = normalizeRegistrationEmail(req.body?.email);
  res.set('Cache-Control', 'no-store');
  if (!email) return res.status(400).json({ message: 'Enter a valid email address.' });

  try {
    if (await findUserByEmail(email)) {
      return res.status(409).json({ message: 'This email address is already registered. Please sign in.' });
    }
    return res.status(202).json(await issueRegistrationEmailOtp(email));
  } catch (error) {
    if (error instanceof RegistrationEmailOtpError) return res.status(error.status).json({ message: error.message });
    return res.status(503).json({ message: 'Registration OTP delivery is temporarily unavailable. Please try again.' });
  }
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
export const registerUser = (req: Request, res: Response) => createAccount(req, res, false);

export const provisionEmployerAccount = (req: Request, res: Response) => {
  req.body.role = 'employer';
  return createAccount(req, res, true);
};

async function createAccount(req: Request, res: Response, adminProvisioning: boolean) {
  const {
    firstName,
    lastName,
    companyName,
    email,
    password,
    role = 'candidate',
    phone,
    currentCity,
    currentState,
    dateOfBirth,
    isFresherCA,
    registrationStep,
    resumeUrl,
    linkedinUrl,
    caFinal,
    caInter,
    experienceInfo,
    articleships,
    articleshipCompletionDate,
    natureOfWork,
    gmcsCompleted,
    industrialTrainee,
    listedCompanyWork,
    cgpaPercentage,
    qualifications,
  } = req.body;

  try {
    const trimmedEmail = normalizeRegistrationEmail(email);

    if (!trimmedEmail) {
      res.status(400).json({ message: 'Enter a valid email address.' });
      return;
    }

    if (role !== 'candidate' && role !== 'employer') {
      return res.status(400).json({ message: 'Select a candidate or employer account.' });
    }

    const normalizedPhone = typeof phone === 'string' ? normalizePhone(phone) : '';
    if ((role === 'candidate' || phone) && normalizedPhone.length !== 10) {
      res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    if (
      typeof firstName !== 'string' || !firstName.trim() ||
      (!adminProvisioning && (typeof lastName !== 'string' || !lastName.trim())) ||
      typeof password !== 'string' || password.length < 4
    ) {
      return res.status(400).json({ message: 'Please complete your basic registration details.' });
    }

    if (role === 'candidate' && registrationStep === 2 && currentState !== undefined &&
      !isValidRegistrationLocation(currentState, currentCity)) {
      return res.status(400).json({ message: 'Please select a city in your current state.' });
    }

    if (role === 'candidate' && registrationStep !== 2 && candidateMobileOtpRequired()) {
      await checkRegistrationEmailOtp(trimmedEmail, req.body.emailOtpChallenge, req.body.emailOtpCode, false);
      const account = { id: trimmedEmail, phone: normalizedPhone };
      res.set('Cache-Control', 'no-store');
      if (req.body.otpChallenge === undefined) {
        return res.status(202).json(await sendCandidateOtp(account, 'candidate-new-account'));
      }
      await checkCandidateOtp(account, 'candidate-new-account', req.body.otpChallenge, req.body.otpCode);
    }

    if (!adminProvisioning) {
      await checkRegistrationEmailOtp(trimmedEmail, req.body.emailOtpChallenge, req.body.emailOtpCode);
    }

    // 1. Try PostgreSQL (Prisma) registration first
    if (prisma) {
      try {
        const [existingPg] = await prisma.$queryRaw<{ id: string }[]>`
          SELECT id FROM users WHERE lower(email) = ${trimmedEmail} LIMIT 1`;
        if (existingPg) {
          return res.status(400).json({
            message: `The email "${trimmedEmail}" is already registered. Please sign in or use another email address.`
          });
        }

        if (normalizedPhone) {
          const existingPgPhone = await prisma.user.findFirst({
            where: {
              OR: [
                { phoneNormalized: normalizedPhone },
                { phone: { contains: normalizedPhone } }
              ]
            },
            select: { id: true },
          });
          if (existingPgPhone) {
            return res.status(400).json({
              message: 'This mobile number is already registered. Please sign in or use a different number.'
            });
          }
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newPgUser = await prisma.user.create({
          data: {
            firstName: firstName?.trim() || '',
            lastName: lastName?.trim() || '',
            companyName: companyName?.trim() || (role === 'employer' ? (`${firstName || ''} ${lastName || ''}`.trim()) : ''),
            email: trimmedEmail,
            password: hashedPassword,
            role: role || 'candidate',
            phone: phone || '',
            phoneNormalized: normalizedPhone || null,
            resumeUrl: resumeUrl || '',
            linkedinUrl: linkedinUrl || '',
            profileCompleted: false,
            personalDetails: {
              phone: phone || '',
              currentCity: currentCity || '',
              ...(typeof currentState === 'string' ? { currentState } : {}),
              dateOfBirth: dateOfBirth || '',
            },
            caPortfolio: {
              isFresherCA: isFresherCA === true || isFresherCA === 'true',
              ...(role === 'candidate' && registrationStep === 2 ? { registrationStep } : {}),
              ...(caFinal ? { caFinal } : {}),
              ...(caInter ? { caInter } : {}),
              ...(articleships && Array.isArray(articleships) && articleships.length > 0 ? { articleships } : {}),
              ...(articleshipCompletionDate ? { articleshipCompletionDate } : {}),
              ...(natureOfWork ? { natureOfWork } : {}),
              ...(gmcsCompleted ? { gmcsCompleted } : {}),
              ...(industrialTrainee ? { industrialTrainee } : {}),
              ...(listedCompanyWork ? { listedCompanyWork } : {}),
              ...(cgpaPercentage ? { cgpaPercentage } : {}),
            },
            ...(experienceInfo ? { experienceInfo } : {}),
            ...(qualifications ? { qualifications } : {})
          }
        });

        if (normalizedPhone) {
          sendRegistrationWhatsApp(normalizedPhone, `${firstName || ''} ${lastName || ''}`.trim())
            .catch(err => console.error('[WhatsApp Registration Trigger Error]:', err));
        }

        return res.status(201).json({
          _id: newPgUser.id,
          id: newPgUser.id,
          firstName: newPgUser.firstName,
          lastName: newPgUser.lastName,
          email: newPgUser.email,
          role: newPgUser.role,
          ...(role === 'candidate' && registrationStep === 2 ? {
            caPortfolio: newPgUser.caPortfolio,
            resumeUrl: newPgUser.resumeUrl,
          } : {}),
          token: generateToken(newPgUser.id, newPgUser.email),
        });
      } catch (pgRegErr: any) {
        console.error('Prisma registration error:', pgRegErr);
        if (pgRegErr?.code === 'P2002') {
          return res.status(400).json({
            message: 'An account with this email or phone number is already registered.'
          });
        }
        if (mongoose.connection.readyState !== 1) {
          return res.status(500).json({
            message: 'Unable to complete registration at this time. Please try again.',
            error: pgRegErr?.message
          });
        }
      }
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Service temporarily unavailable. Please try again.' });
    }

    const userExists = await User.findOne({ email: trimmedEmail });

    if (normalizedPhone) {
      const existingPhone = await User.findOne(phoneLookup(normalizedPhone)).select('_id');
      if (existingPhone) {
        res.status(400).json({
          message: 'This mobile number is already registered. Please sign in or use a different number.',
        });
        return;
      }
    }

    const user = await User.create({
      firstName: firstName?.trim(),
      lastName: lastName?.trim(),
      companyName: companyName?.trim() || (role === 'employer' ? (`${firstName || ''} ${lastName || ''}`.trim()) : ''),
      email: trimmedEmail,
      password,
      role: role || 'candidate',
      phone: phone || '',
      ...(normalizedPhone ? { phoneNormalized: normalizedPhone } : {}),
      resumeUrl: resumeUrl || '',
      linkedinUrl: linkedinUrl || '',
      profileCompleted: false,
      personalDetails: {
        phone: phone || '',
        currentCity: currentCity || '',
        ...(typeof currentState === 'string' ? { currentState } : {}),
        dateOfBirth: dateOfBirth || '',
      },
      caPortfolio: {
        isFresherCA: isFresherCA === true || isFresherCA === 'true',
        ...(role === 'candidate' && registrationStep === 2 ? { registrationStep } : {}),
        ...(caFinal ? { caFinal } : {}),
        ...(caInter ? { caInter } : {}),
        ...(articleships && Array.isArray(articleships) && articleships.length > 0 ? { articleships } : {}),
        ...(articleshipCompletionDate ? { articleshipCompletionDate } : {}),
        ...(natureOfWork ? { natureOfWork } : {}),
        ...(gmcsCompleted ? { gmcsCompleted } : {}),
        ...(industrialTrainee ? { industrialTrainee } : {}),
        ...(listedCompanyWork ? { listedCompanyWork } : {}),
        ...(cgpaPercentage ? { cgpaPercentage } : {}),
      },
      ...(experienceInfo ? { experienceInfo } : {}),
      ...(qualifications ? { qualifications } : {})
    });

    if (user) {
      const candidatePhone = user.phone || user.personalDetails?.phone || phone || '';
      if (candidatePhone) {
        sendRegistrationWhatsApp(candidatePhone, `${user.firstName || ''} ${user.lastName || ''}`.trim())
          .catch(err => console.error('[WhatsApp Registration Trigger Error]:', err));
      }
      res.status(201).json({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        resumeUrl: user.resumeUrl,
        linkedinUrl: user.linkedinUrl,
        profileCompleted: user.profileCompleted,
        personalDetails: user.personalDetails,
        caPortfolio: user.caPortfolio,
        experienceInfo: user.experienceInfo,
        token: generateToken(user._id.toString(), user.email),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data provided.' });
    }
  } catch (error: any) {
    if (error instanceof CandidateOtpError || error instanceof RegistrationEmailOtpError) return res.status(error.status).json({ message: error.message });
    console.error('Registration Error:', error);
    if (error.code === 11000 || error.message?.includes('duplicate key')) {
      if (error.keyPattern?.phoneNormalized || error.keyValue?.phoneNormalized || error.message?.includes('phoneNormalized')) {
        res.status(400).json({
          message: 'This mobile number is already registered. Please sign in or use a different number.',
        });
        return;
      }
      res.status(400).json({ 
        message: 'This email address is already registered in the system. Please sign in to your account or enter a different email.' 
      });
      return;
    }
    res.status(500).json({ message: error.message || 'Server error during registration. Please try again.' });
  }
}

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req: Request, res: Response) => {
  return res.json(req.user);
};

export const requestRegistrationOtp = async (req: Request, res: Response) => {
  if (req.user?.role !== 'candidate' || req.user.caPortfolio?.registrationStep !== 3) {
    return res.status(409).json({ message: 'Continue to the final registration step to verify your mobile number.' });
  }
  res.set('Cache-Control', 'no-store');
  if (!candidateMobileOtpRequired()) return res.json({ otpRequired: false });

  try {
    return res.json(await sendCandidateOtp(req.user, 'candidate-registration'));
  } catch (error) {
    if (error instanceof CandidateOtpError) return res.status(error.status).json({ message: error.message });
    return res.status(503).json({ message: 'Mobile verification is currently unavailable.' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'Authentication required. Please log in again.' });
      return;
    }

    const expectedStep = req.body.expectedRegistrationStep;
    const savingRegistration = expectedStep !== undefined;
    const nextStep = req.body.caPortfolio?.registrationStep;
    const registrationConflict = () => res.status(409).json({
      message: 'Your registration progress changed. Sign in again to continue from the saved step.',
    });

    if (savingRegistration && (req.user?.role !== 'candidate' ||
      (expectedStep !== 2 && expectedStep !== 3) ||
      (nextStep !== 3 && (expectedStep !== 3 || nextStep !== 0)))) {
      return res.status(400).json({ message: 'Invalid registration step.' });
    }

    const storedStep = req.user.caPortfolio?.registrationStep;
    if (candidateMobileOtpRequired() && req.user.role === 'candidate' && (storedStep === 2 || storedStep === 3)) {
      if (req.body.phone !== undefined || req.body.personalDetails?.phone !== undefined) {
        return res.status(400).json({ message: 'Contact FAST Careers to change your registered mobile number during registration.' });
      }
      if ((!savingRegistration || nextStep !== 0) && (req.body.profileCompleted || req.body.qualifications ||
        (!savingRegistration && req.body.caPortfolio !== undefined))) {
        return res.status(409).json({ message: 'Complete registration from the registration page.' });
      }
      if (savingRegistration && storedStep !== expectedStep) return registrationConflict();
    }

    if (savingRegistration && nextStep === 0) {
      const submittedDateOfBirth = req.body.personalDetails?.dateOfBirth;
      const dateOfBirth = submittedDateOfBirth === undefined
        ? req.user.personalDetails?.dateOfBirth
        : submittedDateOfBirth;
      if (typeof dateOfBirth !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ||
        new Date(dateOfBirth).toJSON()?.slice(0, 10) !== dateOfBirth) {
        return res.status(400).json({ message: 'Please select a valid Date of Birth.' });
      }
      const {
        currentState = req.user.personalDetails?.currentState,
        currentCity = req.user.personalDetails?.currentCity,
      } = req.body.personalDetails ?? {};
      if (!isValidRegistrationLocation(currentState, currentCity)) {
        return res.status(400).json({ message: 'Please select a city in your current state.' });
      }
    }

    if (savingRegistration && nextStep === 0 && candidateMobileOtpRequired()) {
      await checkCandidateOtp(req.user, 'candidate-registration', req.body.otpChallenge, req.body.otpCode);
    }

    // 1. Try PostgreSQL (Prisma) first
    if (prisma) {
      try {
        const pgUser = await prisma.user.findUnique({
          where: { id: userId.toString() }
        });

        if (pgUser) {
          if (savingRegistration && (pgUser.caPortfolio as any)?.registrationStep !== expectedStep) {
            return registrationConflict();
          }
          const requestedPhone = req.body.phone !== undefined ? req.body.phone : req.body.personalDetails?.phone;
          let normalizedPhone: string | null = null;
          if (requestedPhone !== undefined) {
            normalizedPhone = typeof requestedPhone === 'string' ? normalizePhone(requestedPhone) : '';
            if (normalizedPhone && normalizedPhone.length !== 10) {
              return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
            }

            if (normalizedPhone) {
              const existingPgPhone = await prisma.user.findFirst({
                where: {
                  id: { not: pgUser.id },
                  OR: [
                    { phoneNormalized: normalizedPhone },
                    { phone: { contains: normalizedPhone } }
                  ]
                }
              });
              if (existingPgPhone) {
                return res.status(400).json({
                  message: 'This mobile number is already registered. Please use a different number.'
                });
              }
            }
          }

          const updateData: any = {};
          if (req.body.firstName) updateData.firstName = req.body.firstName.trim();
          if (req.body.lastName) updateData.lastName = req.body.lastName.trim();
          if (req.body.email) updateData.email = req.body.email.toLowerCase().trim();
          if (req.body.companyName) updateData.companyName = req.body.companyName.trim();
          if (req.body.companyWebsite) updateData.companyWebsite = req.body.companyWebsite.trim();
          if (req.body.headline !== undefined) updateData.headline = req.body.headline;
          if (req.body.resumeUrl !== undefined) updateData.resumeUrl = req.body.resumeUrl;
          if (req.body.linkedinUrl !== undefined) updateData.linkedinUrl = req.body.linkedinUrl;
          if (req.body.skills !== undefined) updateData.skills = req.body.skills;
          if (requestedPhone !== undefined) {
            updateData.phone = requestedPhone;
            if (normalizedPhone) updateData.phoneNormalized = normalizedPhone;
          }
          if (req.body.password) {
            updateData.password = await bcrypt.hash(req.body.password, 10);
          }
          if (req.body.personalDetails !== undefined) {
            updateData.personalDetails = {
              ...((pgUser.personalDetails as any) || {}),
              ...req.body.personalDetails,
              phone: req.body.personalDetails?.phone || req.body.phone || updateData.phone || pgUser.phone || ''
            };
          }
          if (req.body.caPortfolio !== undefined) updateData.caPortfolio = req.body.caPortfolio;
          if (req.body.qualifications !== undefined) updateData.qualifications = req.body.qualifications;
          if (req.body.experienceInfo !== undefined) updateData.experienceInfo = req.body.experienceInfo;
          if (req.body.profileCompleted !== undefined) {
            updateData.profileCompleted = req.body.profileCompleted;
          } else if (req.body.qualifications && (req.body.qualifications.graduation?.completed || req.body.qualifications.graduation?.courseName)) {
            updateData.profileCompleted = true;
          }

          const updatedPgUser = await prisma.user.update({
            where: {
              id: pgUser.id,
              ...(savingRegistration && { caPortfolio: { path: ['registrationStep'], equals: expectedStep } }),
            },
            data: updateData
          });

          return res.json({
            _id: updatedPgUser.id,
            id: updatedPgUser.id,
            firstName: updatedPgUser.firstName,
            lastName: updatedPgUser.lastName,
            email: updatedPgUser.email,
            role: updatedPgUser.role,
            phone: updatedPgUser.phone || '',
            resumeUrl: updatedPgUser.resumeUrl,
            linkedinUrl: updatedPgUser.linkedinUrl,
            profileCompleted: updatedPgUser.profileCompleted,
            personalDetails: updatedPgUser.personalDetails,
            caPortfolio: updatedPgUser.caPortfolio,
            qualifications: updatedPgUser.qualifications,
            experienceInfo: updatedPgUser.experienceInfo,
            token: generateToken(updatedPgUser.id, updatedPgUser.email),
          });
        }
      } catch (pgUpdateErr: any) {
        if (savingRegistration && pgUpdateErr.code === 'P2025') return registrationConflict();
        console.error('Prisma updateUserProfile error:', pgUpdateErr);
        if (mongoose.connection.readyState !== 1) {
          return res.status(400).json({ message: pgUpdateErr.message || 'Error updating profile' });
        }
      }
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(404).json({ message: 'User not found or database unavailable' });
    }

    const user = await User.findById(userId);

    if (user) {
      if (savingRegistration) {
        if (user.caPortfolio?.registrationStep !== expectedStep) return registrationConflict();
        user.$where = { 'caPortfolio.registrationStep': expectedStep };
      }
      const requestedPhone = req.body.phone !== undefined ? req.body.phone : req.body.personalDetails?.phone;
      if (requestedPhone !== undefined) {
        const normalizedPhone = typeof requestedPhone === 'string' ? normalizePhone(requestedPhone) : '';
        if (normalizedPhone && normalizedPhone.length !== 10) {
          res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
          return;
        }

        if (normalizedPhone) {
          const existingPhone = await User.findOne({
            _id: { $ne: user._id },
            ...phoneLookup(normalizedPhone),
          }).select('_id');
          if (existingPhone) {
            res.status(400).json({
              message: 'This mobile number is already registered. Please use a different number.',
            });
            return;
          }
        }

        user.phone = requestedPhone;
        user.phoneNormalized = normalizedPhone || undefined;
      }

      user.firstName = req.body.firstName || user.firstName;
      user.lastName = req.body.lastName || user.lastName;
      user.email = req.body.email || user.email;
      
      if (req.body.resumeUrl !== undefined) user.resumeUrl = req.body.resumeUrl;
      if (req.body.headline !== undefined) user.headline = req.body.headline;
      if (req.body.skills !== undefined) user.skills = req.body.skills;
      if (req.body.phone !== undefined) {
        user.phone = req.body.phone;
      }
      if (req.body.password) user.password = req.body.password;
      
      if (req.body.personalDetails !== undefined) {
        user.personalDetails = {
          ...(user.personalDetails || {}),
          ...req.body.personalDetails,
          phone: req.body.personalDetails?.phone || req.body.phone || user.phone || ''
        };
        if (user.personalDetails?.phone && !user.phone) {
          user.phone = user.personalDetails.phone;
        }
      }
      if (req.body.caPortfolio !== undefined) user.caPortfolio = req.body.caPortfolio;
      if (req.body.qualifications !== undefined) user.qualifications = req.body.qualifications;
      if (req.body.experienceInfo !== undefined) user.experienceInfo = req.body.experienceInfo;
      if (req.body.profileCompleted !== undefined) {
        user.profileCompleted = req.body.profileCompleted;
      } else if (req.body.qualifications && (req.body.qualifications.graduation?.completed || req.body.qualifications.graduation?.courseName)) {
        user.profileCompleted = true;
      }

      const updatedUser = await user.save();

      // Return the updated user object without password, plus token
      const userResponse = updatedUser.toObject();
      delete userResponse.password;
      
      res.json({
        ...userResponse,
        token: generateToken(updatedUser._id.toString(), updatedUser.email),
      });
    } else {
      res.status(404).json({ message: 'User not found. Please log in again.' });
    }
  } catch (error: any) {
    if (error instanceof CandidateOtpError) return res.status(error.status).json({ message: error.message });
    if (req.body.expectedRegistrationStep !== undefined && error instanceof mongoose.Error.DocumentNotFoundError) {
      return res.status(409).json({ message: 'Your registration progress changed. Sign in again to continue from the saved step.' });
    }
    console.error('Error updating user profile:', error);
    res.status(400).json({ message: error.message || 'Server error while saving profile' });
  }
};

import path from 'path';
import fs from 'fs';
import * as xlsx from 'xlsx';
import { seed20 } from '../seed20Candidates';
import { 
  generateCandidatePdfBuffer, 
  fetchOrGenerateResumeBuffer, 
  findCandidateByFilename 
} from '../utils/resumeGenerator';
const archiver = require('archiver');

const sanitizeFilename = (name: string): string => {
  return (name || '').replace(/[/\\?%*:|"<>_]/g, ' ').replace(/\s+/g, ' ').trim();
};

import { seed10AppliedCandidates } from '../seed10AppliedCandidates';

// @desc    Seed 10 new candidate records with PDF resumes and job applications
// @route   GET /api/users/seed-10-candidates
// @access  Public / Admin
export const seed10CandidatesController = async (req: Request, res: Response) => {
  try {
    const result = await seed10AppliedCandidates(false);
    res.json({
      success: true,
      message: 'Successfully seeded 10 new candidate records with PDF resumes and submitted job applications!',
      data: result,
    });
  } catch (error: any) {
    console.error('Error in seed10CandidatesController:', error);
    res.status(500).json({ message: error.message || 'Error seeding 10 candidates' });
  }
};

// @desc    Seed 20 test candidates and resumes to the connected MongoDB database
// @route   GET /api/users/seed-test-candidates
// @access  Public / Admin
export const seedLiveCandidates = async (req: Request, res: Response) => {
  try {
    const result = await seed20(false);
    res.json({
      success: true,
      message: 'Successfully seeded 20 realistic candidate records and generated PDF resumes in database!',
      data: result,
    });
  } catch (error: any) {
    console.error('Error in seedLiveCandidates:', error);
    res.status(500).json({ message: error.message || 'Error seeding candidates' });
  }
};


// @desc    Get all candidates
// @route   GET /api/users/candidates
// @access  Private/Admin or Employer (filtered by permission)
export const getCandidates = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;

    // 1. Try PostgreSQL (Prisma) first
    if (prisma && user?.role === 'admin') {
      try {
        const pgCandidates = await prisma.user.findMany({
          where: { role: 'candidate' },
          orderBy: { createdAt: 'desc' }
        });
        if (pgCandidates && pgCandidates.length > 0) {
          return res.json(pgCandidates.map(c => ({
            ...c,
            _id: c.id
          })));
        }
      } catch (e) {
        console.warn('Prisma getCandidates warning:', e);
      }
    }

    // 2. If MongoDB is connected, query MongoDB
    if (mongoose.connection.readyState === 1) {
      let query: any = { role: 'candidate' };
      let myJobIds: any[] = [];

    // If logged in as an Employer, ONLY return candidates explicitly assigned or associated with jobs shared with/posted by this employer
    if (user?.role === 'employer') {
      const myJobs = await Job.find({
        $or: [
          { postedBy: user._id },
          { targetEmployers: user._id },
          { sharedHrEmails: user.email }
        ]
      }).select('_id');
      myJobIds = myJobs.map((j: any) => j._id);

      const applicantCandidateIds = await Application.distinct('candidate', { job: { $in: myJobIds } });

      query.$or = [
        { assignedEmployers: user._id },
        { _id: { $in: applicantCandidateIds } }
      ];
    }

    const candidates = await User.find(query)
      .populate('assignedEmployers', 'companyName firstName lastName email')
      .sort({ createdAt: -1 })
      .select('-password');

    // Enrich candidates with application status for employer review
    const enrichedCandidates = await Promise.all(
      candidates.map(async (c) => {
        const plain: any = c.toObject();
        let app = null;

        if (user?.role === 'employer' && myJobIds.length > 0) {
          app = await Application.findOne({ candidate: c._id, job: { $in: myJobIds } })
            .populate('job', 'title company')
            .sort({ updatedAt: -1 });
        }

        if (!app) {
          app = await Application.findOne({ candidate: c._id })
            .populate('job', 'title company')
            .sort({ updatedAt: -1 });
          
          // For employers, if candidate was assigned by admin and has no application for employer's specific job,
          // default status MUST be 'applied' (Pending Review) because admin forwarded them, admin didn't shortlist on company's behalf
          if (user?.role === 'employer') {
            plain.applicationId = app?._id;
            plain.applicationStatus = 'applied'; // Default: Pending Review
            plain.appliedJobTitle = (app?.job as any)?.title || '';
            return plain;
          }
        }

        if (app) {
          plain.applicationId = app._id;
          plain.applicationStatus = app.status || 'applied';
          plain.appliedJobTitle = (app.job as any)?.title || '';
        } else {
          plain.applicationStatus = 'applied'; // Default: Pending Review
        }
        return plain;
      })
    );

      return res.json(enrichedCandidates);
    }

    return res.json([]);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

import { sendCandidateSharedEmail, SharedCandidateInfo } from '../utils/emailService';

// @desc    Assign or unassign candidates to a company
// @route   PUT /api/users/candidates/assign-company
// @access  Private/Admin
export const assignCandidatesToCompany = async (req: Request, res: Response) => {
  try {
    const { candidateIds, employerId, action } = req.body;
    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0 || !employerId) {
      res.status(400).json({ message: 'candidateIds array and employerId are required' });
      return;
    }

    if (action === 'unassign') {
      await User.updateMany(
        { _id: { $in: candidateIds }, role: 'candidate' },
        { $pull: { assignedEmployers: employerId } }
      );
    } else {
      await User.updateMany(
        { _id: { $in: candidateIds }, role: 'candidate' },
        { $addToSet: { assignedEmployers: employerId } }
      );

      // Trigger Email Notification to Company HR
      try {
        const employer = await User.findById(employerId);
        if (employer && employer.email) {
          const candidates = await User.find({ _id: { $in: candidateIds } });
          const formattedCandidates: SharedCandidateInfo[] = candidates.map(c => {
            const qual = (c.caPortfolio?.caFinal?.group1Year || c.caPortfolio?.caFinal?.bothGroups1stAttempt)
              ? 'CA Final'
              : (c.caPortfolio?.caInter?.group1Year || c.caPortfolio?.caInter?.bothGroups1stAttempt)
              ? 'CA Inter'
              : 'Graduate Candidate';

            return {
              firstName: c.firstName,
              lastName: c.lastName,
              email: c.email,
              phone: c.phone || c.personalDetails?.phone,
              currentCity: c.personalDetails?.currentCity,
              caQualification: qual,
              jobTitle: c.headline || 'Chartered Accountant Candidate',
            };
          });

          const companyTitle = employer.companyName || `${employer.firstName || ''} ${employer.lastName || ''}`.trim() || 'Company';
          sendCandidateSharedEmail(employer.email, employer.firstName || companyTitle, companyTitle, formattedCandidates);
        }
      } catch (emailErr) {
        console.error('Error sending email notification to HR:', emailErr);
      }
    }

    res.json({ message: `Successfully ${action === 'unassign' ? 'unassigned' : 'assigned'} candidates.` });
  } catch (error) {
    console.error('Error assigning candidates:', error);
    res.status(500).json({ message: 'Server error assigning candidates' });
  }
};

// @desc    Match candidates by uploaded Excel sheet containing emails
// @route   POST /api/users/candidates/match-excel
// @access  Private/Employer/Admin
export const matchCandidatesFromExcel = async (req: Request, res: Response) => {
  try {
    let rawEmails: string[] = [];

    if (req.file && req.file.buffer) {
      // Parse Excel from uploaded file buffer
      let workbook: xlsx.WorkBook;
      try {
        workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
      } catch (parseErr) {
        res.status(400).json({ message: 'Failed to parse Excel file. Please ensure it is a valid .xlsx or .xls file.' });
        return;
      }

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        res.status(400).json({ message: 'Excel file is empty and contains no sheets.' });
        return;
      }

      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = xlsx.utils.sheet_to_json<Record<string, any>>(firstSheet, { defval: '' });

      if (rows.length === 0) {
        res.status(400).json({ message: 'The uploaded Excel sheet contains no data rows.' });
        return;
      }

      // Detect email column header case-insensitively
      const sampleRow = rows[0];
      const columnKeys = Object.keys(sampleRow);
      
      const emailKey = columnKeys.find(key => 
        /^(candidate\s*)?e[-_]?mail(\s*address)?$/i.test(key.trim()) ||
        /email|e-mail/i.test(key.trim())
      );

      if (!emailKey) {
        res.status(400).json({ 
          message: "Could not find an 'Email' column in the Excel file. Please ensure your sheet has a column header named 'Email'." 
        });
        return;
      }

      for (const row of rows) {
        const val = row[emailKey];
        if (val && typeof val === 'string') {
          rawEmails.push(val);
        } else if (val !== undefined && val !== null) {
          rawEmails.push(String(val));
        }
      }
    } else if (req.body.emails && Array.isArray(req.body.emails)) {
      rawEmails = req.body.emails;
    } else {
      res.status(400).json({ message: 'Please upload an Excel file (.xlsx or .xls) with candidate emails.' });
      return;
    }

    // Normalize: trim, lowercase, validate email regex, deduplicate
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const normalizedEmailsSet = new Set<string>();

    for (const item of rawEmails) {
      const clean = item.trim().toLowerCase();
      if (clean && emailRegex.test(clean)) {
        normalizedEmailsSet.add(clean);
      }
    }

    const uniqueEmails = Array.from(normalizedEmailsSet);

    if (uniqueEmails.length === 0) {
      res.status(400).json({ 
        message: 'No valid email addresses found in the uploaded Excel file. Please check the Email column format.' 
      });
      return;
    }

    // Query database with case-insensitive regex for all candidates
    const regexQueries = uniqueEmails.map(email => new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'));

    const user = (req as any).user;
    let excelCandidateQuery: any = {
      role: 'candidate',
      email: { $in: regexQueries },
    };

    if (user?.role === 'employer') {
      const myJobs = await Job.find({
        $or: [
          { postedBy: user._id },
          { targetEmployers: user._id },
          { sharedHrEmails: user.email }
        ]
      }).select('_id');
      const myJobIds = myJobs.map((j: any) => j._id);
      const applicantCandidateIds = await Application.distinct('candidate', { job: { $in: myJobIds } });

      excelCandidateQuery.$or = [
        { assignedEmployers: user._id },
        { _id: { $in: applicantCandidateIds } }
      ];
    }

    const matchedCandidatesList = await User.find(excelCandidateQuery).select('-password');

    // Calculate match statistics - all matched candidates have resumes (either uploaded or generated on-the-fly)
    const totalEmails = uniqueEmails.length;
    const matchedCandidates = matchedCandidatesList.length;
    const resumesAvailable = matchedCandidates;
    const resumesUnavailable = 0;
    const notFound = Math.max(0, totalEmails - matchedCandidates);

    // Format candidate data with hasResume indicator
    const enrichedCandidates = matchedCandidatesList.map(c => {
      const plain = c.toObject();
      return {
        ...plain,
        hasResume: true
      };
    });

    res.json({
      success: true,
      totalEmails,
      matchedCandidates,
      resumesAvailable,
      resumesUnavailable,
      notFound,
      candidates: enrichedCandidates,
    });
  } catch (error: any) {
    console.error('Error in matchCandidatesFromExcel:', error);
    res.status(500).json({ message: error.message || 'Server error while matching candidates from Excel.' });
  }
};

// @desc    Download PDF resumes of selected candidates in a single ZIP file
// @route   POST /api/users/candidates/download-resumes-zip
// @access  Private/Employer/Admin
export const downloadCandidateResumesZip = async (req: Request, res: Response) => {
  try {
    const { candidateIds } = req.body;

    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      res.status(400).json({ message: 'No candidates selected for resume download.' });
      return;
    }

    const user = (req as any).user;
    let zipCandidateQuery: any = {
      _id: { $in: candidateIds },
      role: 'candidate',
    };

    if (user?.role === 'employer') {
      const myJobs = await Job.find({
        $or: [
          { postedBy: user._id },
          { targetEmployers: user._id },
          { sharedHrEmails: user.email }
        ]
      }).select('_id');
      const myJobIds = myJobs.map((j: any) => j._id);
      const applicantCandidateIds = await Application.distinct('candidate', { job: { $in: myJobIds } });

      zipCandidateQuery.$or = [
        { assignedEmployers: user._id },
        { _id: { $in: applicantCandidateIds } }
      ];
    }

    // Verify candidates from database
    const candidates = await User.find(zipCandidateQuery).select('-password');

    if (candidates.length === 0) {
      res.status(400).json({ message: 'No valid candidates found for the selected IDs.' });
      return;
    }

    // Set headers for ZIP file download
    const zipFilename = `FAST_Careers_Resumes_${new Date().toISOString().split('T')[0]}.zip`;
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);

    const archive = typeof archiver === 'function' 
      ? archiver('zip', { zlib: { level: 6 } })
      : new (archiver.ZipArchive || archiver.Archiver)({ zlib: { level: 6 } });

    archive.on('error', (err: any) => {
      console.error('Archiver error:', err);
      if (!res.headersSent) {
        res.status(500).json({ message: 'Error generating ZIP file.' });
      }
    });

    archive.pipe(res);

    // Track duplicate filenames to ensure unique names in the ZIP
    const nameTracker = new Map<string, number>();

    for (const candidate of candidates) {
      const fName = sanitizeFilename(candidate.firstName || '');
      const lName = sanitizeFilename(candidate.lastName || '');
      let baseName = [fName, lName].filter(Boolean).join(' ') || 'Candidate';

      let filename = '';
      if (!nameTracker.has(baseName)) {
        nameTracker.set(baseName, 1);
        filename = `${baseName}.pdf`;
      } else {
        const count = (nameTracker.get(baseName) || 1) + 1;
        nameTracker.set(baseName, count);
        filename = `${baseName} (${count}).pdf`;
      }

      let buffer: Buffer | null = null;
      try {
        buffer = await fetchOrGenerateResumeBuffer(candidate.resumeUrl, candidate);
      } catch (bufErr) {
        console.error(`Error retrieving resume buffer for ${candidate.firstName}:`, bufErr);
        buffer = await generateCandidatePdfBuffer(candidate);
      }

      if (buffer) {
        archive.append(buffer, { name: filename });
      }
    }

    await archive.finalize();
  } catch (error: any) {
    console.error('Error in downloadCandidateResumesZip:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: error.message || 'Server error while generating ZIP.' });
    }
  }
};

// @desc    Download / view single candidate PDF resume (from disk, remote or generated dynamically)
// @route   GET /api/users/candidates/:id/resume
// @access  Public
export const getCandidateResume = async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : (rawId || '');
    let candidate = null;

    if (prisma && id) {
      try {
        candidate = await prisma.user.findUnique({ where: { id } });
      } catch (e) {}
    }

    if (!candidate && id && id.match(/^[0-9a-fA-F]{24}$/) && mongoose.connection.readyState === 1) {
      candidate = await User.findById(id);
    } else if (!candidate && id) {
      candidate = await findCandidateByFilename(id);
    }

    if (!candidate) {
      res.status(404).json({ message: 'Candidate not found' });
      return;
    }

    const buffer = await fetchOrGenerateResumeBuffer(candidate.resumeUrl, candidate);
    if (!buffer) {
      res.status(404).json({ message: 'Could not generate or retrieve resume for this candidate.' });
      return;
    }

    const fName = sanitizeFilename(candidate.firstName || '');
    const lName = sanitizeFilename(candidate.lastName || '');
    const filename = `${[fName, lName].filter(Boolean).join(' ') || 'Candidate'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.end(buffer);
  } catch (error: any) {
    console.error('Error serving candidate resume:', error);
    res.status(500).json({ message: 'Error serving candidate resume' });
  }
};


// First names, Last names, Cities
const firstNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Ayaan", "Krishna", "Ishaan", "Shaurya", "Diya", "Sanya", "Myra", "Anya", "Kiara", "Kriti", "Ananya", "Riya", "Rohan", "Kabir", "Neha", "Pooja", "Rahul", "Karan", "Simran", "Raj", "Nisha", "Vikram", "Sneha", "Rishi", "Tara", "Amit", "Alia", "Varun", "Shruti", "Siddharth", "Tanvi", "Nikhil", "Priya", "Manish", "Divya", "Gaurav", "Isha", "Kunal", "Megha", "Prateek", "Sakshi", "Tarun", "Vidhi", "Yash"];
const lastNames = ["Sharma", "Verma", "Gupta", "Malhotra", "Singh", "Patel", "Joshi", "Deshmukh", "Reddy", "Iyer", "Chauhan", "Agarwal", "Bansal", "Mehta", "Trivedi", "Nair", "Menon", "Kapoor", "Chopra", "Das"];
const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata", "Surat", "Pune", "Jaipur", "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane"];
const states = ["Maharashtra", "Delhi", "Karnataka", "Telangana", "Gujarat", "Tamil Nadu", "West Bengal", "Gujarat", "Maharashtra", "Rajasthan", "Uttar Pradesh", "Uttar Pradesh", "Maharashtra", "Madhya Pradesh", "Maharashtra"];
const companies = ["Deloitte", "KPMG", "EY", "PwC", "Grant Thornton", "BDO", "Tata Motors", "Reliance", "HDFC Bank", "Infosys"];

export const seed50Candidates = async (req: Request, res: Response) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("123456", salt);
    const candidates = [];
    
    for (let i = 0; i < 50; i++) {
      const isExperienced = i < 10;
      const fName = firstNames[i % firstNames.length];
      const lName = lastNames[i % lastNames.length];
      const cityIdx = Math.floor(Math.random() * cities.length);
      const randomCity = cities[cityIdx];
      const randomState = states[cityIdx];
      const randomCompany = companies[Math.floor(Math.random() * companies.length)];
      
      candidates.push({
        firstName: fName,
        lastName: lName,
        email: `${fName.toLowerCase()}.${lName.toLowerCase()}_${Date.now()}@example.com`,
        password: hashedPassword,
        role: "candidate",
        phone: `9${Math.floor(Math.random() * 900000000) + 100000000}`,
        headline: isExperienced ? "Experienced Chartered Accountant" : "Motivated Fresher CA",
        resumeUrl: "", // Empty URL forces the system to dynamically generate a REAL-looking PDF with their data!
        skills: ["Accounting", "Taxation", "Audit", "Financial Modeling", "GST", "Income Tax"].sort(() => 0.5 - Math.random()).slice(0, 4),
        experience: isExperienced ? Math.floor(Math.random() * 5) + 1 : 0,
        personalDetails: {
          alternatePhone: `8${Math.floor(Math.random() * 900000000) + 100000000}`,
          currentAddress: `${Math.floor(Math.random() * 100) + 1}, Civil Lines`,
          currentState: randomState,
          currentCity: randomCity,
          permanentAddressSameAsCurrent: true,
          dateOfBirth: `199${Math.floor(Math.random() * 8) + 1}-05-15`,
          gender: i % 2 === 0 ? "Female" : "Male",
          maritalStatus: "Unmarried",
          preferredCampusCity: ["Mumbai", "Delhi", "Pune", "Bangalore"][Math.floor(Math.random() * 4)]
        },
        caPortfolio: {
          isFresherCA: !isExperienced,
          caInter: {
            bothGroups1stAttempt: Math.random() > 0.5,
            group1Attempts: String(Math.floor(Math.random() * 3) + 1),
            group1Month: "May",
            group1Year: "2018",
            group2Attempts: String(Math.floor(Math.random() * 3) + 1),
            group2Month: "Nov",
            group2Year: "2018",
            ranker: Math.random() > 0.8 ? "Yes" : "No",
            completionSessionMonth: "Nov",
            completionSessionYear: "2018",
            percentage: String(Math.floor(Math.random() * 15) + 55)
          },
          caFinal: {
            bothGroups1stAttempt: Math.random() > 0.7,
            group1Attempts: String(Math.floor(Math.random() * 4) + 1),
            group1Month: "May",
            group1Year: "2021",
            group2Attempts: String(Math.floor(Math.random() * 4) + 1),
            group2Month: "Nov",
            group2Year: "2021",
            ranker: Math.random() > 0.9 ? "Yes" : "No",
            completionSessionMonth: "Nov",
            completionSessionYear: "2021",
            percentage: String(Math.floor(Math.random() * 15) + 50)
          },
          articleships: [{
            type: "Statutory Audit",
            firmType: ["Big4", "Medium", "Small"][Math.floor(Math.random() * 3)],
            firmName: `${lastNames[Math.floor(Math.random() * lastNames.length)]} & Associates`,
            city: randomCity,
            noOfPartners: String(Math.floor(Math.random() * 10) + 2),
            noOfMonths: "36"
          }],
          articleshipCompletionDate: "2021-04-30",
          gmcsCompleted: "Yes",
          big4Articleship: Math.random() > 0.8 ? "Yes" : "No",
          industrialTrainee: Math.random() > 0.9 ? "Yes" : "No",
          listedCompanyWork: Math.random() > 0.6 ? "Yes" : "No",
          natureOfWork: "Audit & Taxation"
        },
        qualifications: {
          graduation: {
            completed: "Yes",
            yearOfCompletion: "2017",
            percentage: String(Math.floor(Math.random() * 20) + 60),
            college: "Local University",
            type: "REGULAR"
          },
          class12: { percentage: String(Math.floor(Math.random() * 20) + 70), year: "2014", board: "CBSE" },
          class10: { percentage: String(Math.floor(Math.random() * 15) + 80), year: "2012", board: "CBSE" }
        },
        experienceInfo: isExperienced ? {
          isExperienced: true,
          experienceYears: String(Math.floor(Math.random() * 5) + 1),
          currentCompanyName: randomCompany,
          currentCTC: String((Math.floor(Math.random() * 5) + 8) * 100000),
          expectedCTC: String((Math.floor(Math.random() * 5) + 12) * 100000),
          currentDesignation: "Chartered Accountant",
          workProfile: "Financial Reporting"
        } : undefined
      });
    }

    await User.insertMany(candidates);
    res.json({ success: true, message: "Successfully added 50 realistic candidates!" });
  } catch (error: any) {
    console.error("Error in seed50Candidates:", error);
    res.status(500).json({ message: error.message || "Error seeding 50 candidates" });
  }
};

export const cleanupDbAndFixResumes = async (req: Request, res: Response) => {
  try {
    // Only delete dummy test candidates specifically with @example.com
    const deleteResult = await User.deleteMany({ email: { $regex: /@example\.com$/i } });

    res.json({
      success: true,
      message: "Test candidates cleanup complete. Real candidates are safe.",
      deletedCount: deleteResult.deletedCount
    });
  } catch (error: any) {
    console.error("Error cleaning up DB:", error);
    res.status(500).json({ message: error.message || "Error cleaning up DB" });
  }
};

export const getEmployers = async (req: Request, res: Response) => {
  const summary = req.query.summary === '1';
  try {
    if (prisma) {
      try {
        const pgEmployers = await prisma.user.findMany({
          where: {
            OR: [
              { role: { equals: 'employer', mode: 'insensitive' } },
              { role: { equals: 'company', mode: 'insensitive' } },
              { companyName: { not: '' } }
            ]
          },
          ...(summary ? { select: { id: true, companyName: true, firstName: true, lastName: true, email: true, createdAt: true } } : {}),
          orderBy: [
            { companyName: 'asc' },
            { firstName: 'asc' }
          ]
        });

        const formattedEmployers = pgEmployers.map((emp) => {
          let companyName = emp.companyName || '';
          if (!companyName.trim()) {
            const hrName = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
            companyName = hrName ? hrName : (emp.email || 'Registered Company');
          }
          return {
            ...emp,
            _id: emp.id,
            companyName
          };
        });

        return res.json(formattedEmployers);
      } catch (e) {
        console.warn('Prisma getEmployers error:', e);
      }
    }

    if (mongoose.connection.readyState === 1) {
      const employers = await User.find({
        $or: [
          { role: { $regex: /^employer$/i } },
          { role: { $regex: /^company$/i } },
          { companyName: { $exists: true, $ne: '' } }
        ]
      }).select(summary ? 'companyName firstName lastName email createdAt' : '-password').sort({ companyName: 1, firstName: 1 });

      const formattedEmployers = employers.map((emp: any) => {
        const plain = emp.toObject();
        if (!plain.companyName || plain.companyName.trim() === '') {
          const hrName = `${plain.firstName || ''} ${plain.lastName || ''}`.trim();
          plain.companyName = hrName ? hrName : (plain.email ? plain.email : 'Registered Company');
        }
        return plain;
      });
      return res.json(formattedEmployers);
    }

    return res.json([]);
  } catch (error) {
    console.error('Error in getEmployers:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Register a new internal employee (Admin only)
// @route   POST /api/users/employees
// @access  Private/Admin
export const createEmployee = async (req: Request, res: Response) => {
  const { firstName, lastName, email, password, phone, designation } = req.body;

  try {
    const trimmedEmail = (email || '').toLowerCase().trim();

    if (!trimmedEmail || !password || !firstName) {
      res.status(400).json({ message: 'First name, email address, and password are required.' });
      return;
    }

    if (prisma) {
      try {
        const existing = await prisma.user.findFirst({
          where: { email: { equals: trimmedEmail, mode: 'insensitive' } }
        });
        if (existing) {
          return res.status(400).json({ message: `The email "${trimmedEmail}" is already registered.` });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newEmployee = await prisma.user.create({
          data: {
            firstName: firstName.trim(),
            lastName: (lastName || '').trim(),
            email: trimmedEmail,
            password: hashedPassword,
            role: 'employee',
            phone: phone || '',
            headline: designation || 'Staff Member',
            profileCompleted: true
          }
        });

        return res.status(201).json({
          _id: newEmployee.id,
          id: newEmployee.id,
          firstName: newEmployee.firstName,
          lastName: newEmployee.lastName,
          email: newEmployee.email,
          role: newEmployee.role,
          phone: newEmployee.phone,
          headline: newEmployee.headline,
          createdAt: newEmployee.createdAt
        });
      } catch (e) {
        console.warn('Prisma createEmployee warning:', e);
      }
    }

    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne({ email: trimmedEmail });
      if (userExists) {
        res.status(400).json({ message: `The email "${trimmedEmail}" is already registered.` });
        return;
      }

      const employee = await User.create({
        firstName: firstName.trim(),
        lastName: (lastName || '').trim(),
        email: trimmedEmail,
        password,
        role: 'employee',
        phone: phone || '',
        headline: designation || 'Staff Member',
        profileCompleted: true
      });

      return res.status(201).json({
        _id: employee._id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        role: employee.role,
        phone: employee.phone,
        headline: employee.headline,
        createdAt: (employee as any).createdAt
      });
    }

    res.status(503).json({ message: 'Database unavailable' });
  } catch (error: any) {
    console.error('Error creating employee:', error);
    res.status(500).json({ message: error.message || 'Server error creating employee' });
  }
};

// @desc    Get all registered internal employees (Admin only)
// @route   GET /api/users/employees
// @access  Private/Admin
export const getEmployees = async (req: Request, res: Response) => {
  try {
    if (prisma) {
      try {
        const employees = await prisma.user.findMany({
          where: { role: 'employee' },
          orderBy: { createdAt: 'desc' }
        });
        return res.json(employees.map(e => ({ ...e, _id: e.id })));
      } catch (e) {
        console.warn('Prisma getEmployees warning:', e);
      }
    }

    if (mongoose.connection.readyState === 1) {
      const employees = await User.find({ role: 'employee' }).select('-password').sort({ createdAt: -1 });
      return res.json(employees);
    }

    res.json([]);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ message: 'Server Error fetching employees' });
  }
};

// @desc    Delete an internal employee (Admin only)
// @route   DELETE /api/users/employees/:id
// @access  Private/Admin
export const deleteEmployee = async (req: Request, res: Response) => {
  try {
    const employeeId = String(req.params.id || '');

    if (prisma && employeeId) {
      try {
        await prisma.user.delete({ where: { id: employeeId } });
        return res.json({ message: 'Employee account removed successfully' });
      } catch (e) {
        console.warn('Prisma deleteEmployee warning:', e);
      }
    }

    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(employeeId)) {
      const employee = await User.findOneAndDelete({ _id: employeeId, role: 'employee' });
      if (!employee) {
        res.status(404).json({ message: 'Employee account not found' });
        return;
      }
      return res.json({ message: 'Employee account removed successfully' });
    }

    res.status(404).json({ message: 'Employee account not found' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ message: 'Server error deleting employee' });
  }
};

// @desc    Update an employer / company account (Admin only)
// @route   PUT /api/users/employers/:id
// @access  Private/Admin
export const updateEmployer = async (req: Request, res: Response) => {
  try {
    const employerId = String(req.params.id || '');
    const { firstName, lastName, companyName, email, password, isActive } = req.body;

    if (!employerId) {
      return res.status(400).json({ message: 'Employer ID is required' });
    }

    const updateFields: any = {};
    if (firstName !== undefined) updateFields.firstName = String(firstName).trim();
    if (lastName !== undefined) updateFields.lastName = String(lastName).trim();
    if (companyName !== undefined) updateFields.companyName = String(companyName).trim();
    if (isActive !== undefined) updateFields.isActive = Boolean(isActive);

    if (email && String(email).trim()) {
      const trimmedEmail = String(email).toLowerCase().trim();
      if (prisma && employerId) {
        try {
          const existing = await prisma.user.findFirst({
            where: { email: trimmedEmail, NOT: { id: employerId } }
          });
          if (existing) {
            return res.status(400).json({ message: 'Email is already in use by another account' });
          }
        } catch (e) {}
      }
      if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(employerId)) {
        const existing = await User.findOne({ email: trimmedEmail, _id: { $ne: employerId } });
        if (existing) {
          return res.status(400).json({ message: 'Email is already in use by another account' });
        }
      }
      updateFields.email = trimmedEmail;
    }

    if (password && String(password).trim()) {
      updateFields.password = await bcrypt.hash(String(password).trim(), 10);
    }

    if (prisma && employerId) {
      try {
        const updated = await prisma.user.update({
          where: { id: employerId },
          data: updateFields
        });
        return res.json({ 
          message: 'Company details updated successfully', 
          employer: { ...updated, _id: updated.id } 
        });
      } catch (e) {
        console.warn('Prisma updateEmployer warning:', e);
      }
    }

    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(employerId)) {
      const updatedUser = await User.findByIdAndUpdate(
        employerId,
        { $set: updateFields },
        { new: true }
      ).select('-password');

      if (!updatedUser) {
        return res.status(404).json({ message: 'Company account not found' });
      }
      return res.json({ message: 'Company details updated successfully', employer: updatedUser });
    }

    return res.status(404).json({ message: 'Company account not found' });
  } catch (error: any) {
    console.error('Error updating company/employer:', error);
    res.status(500).json({ message: error.message || 'Server error updating company' });
  }
};

// @desc    Delete an employer / company account (Admin only)
// @route   DELETE /api/users/employers/:id
// @access  Private/Admin
export const deleteEmployer = async (req: Request, res: Response) => {
  try {
    const employerId = String(req.params.id || '');

    if (!employerId) {
      return res.status(400).json({ message: 'Employer ID is required' });
    }

    if (prisma && employerId) {
      try {
        await prisma.user.delete({ where: { id: employerId } });
        return res.json({ message: 'Company account removed successfully' });
      } catch (e) {
        console.warn('Prisma deleteEmployer warning:', e);
      }
    }

    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(employerId)) {
      const employer = await User.findByIdAndDelete(employerId);
      if (!employer) {
        return res.status(404).json({ message: 'Company account not found' });
      }
      return res.json({ message: 'Company account removed successfully' });
    }

    return res.status(404).json({ message: 'Company account not found' });
  } catch (error: any) {
    console.error('Error deleting company/employer:', error);
    res.status(500).json({ message: error.message || 'Server error deleting company' });
  }
};

// @desc    Delete a candidate (Admin only)
// @route   DELETE /api/users/candidates/:id
// @access  Private/Admin
export const deleteCandidate = async (req: Request, res: Response) => {
  try {
    const candidateId = String(req.params.id || '');
    if (!candidateId) {
      return res.status(400).json({ message: 'Candidate ID is required' });
    }

    if (prisma) {
      try {
        await prisma.application.deleteMany({ where: { candidateId } }).catch(() => {});
        await prisma.assessment.deleteMany({ where: { candidateId } }).catch(() => {});
        await prisma.feedback.deleteMany({ where: { submittedById: candidateId } }).catch(() => {});
        await prisma.referral.deleteMany({ where: { referredById: candidateId } }).catch(() => {});
        await prisma.jobChangeRequest.deleteMany({ where: { requestedById: candidateId } }).catch(() => {});
        await prisma.user.delete({ where: { id: candidateId } });
        return res.json({ message: 'Candidate deleted successfully' });
      } catch (e) {
        console.warn('Prisma deleteCandidate warning:', e);
      }
    }

    if (mongoose.connection.readyState === 1 && mongoose.Types.ObjectId.isValid(candidateId)) {
      await Application.deleteMany({ candidate: candidateId }).catch(() => {});
      const candidate = await User.findByIdAndDelete(candidateId);
      if (!candidate) {
        return res.status(404).json({ message: 'Candidate not found' });
      }
      return res.json({ message: 'Candidate deleted successfully' });
    }

    return res.json({ message: 'Candidate deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting candidate:', error);
    return res.status(500).json({ message: error.message || 'Server error deleting candidate' });
  }
};

// @desc    Check if email already exists
// @route   GET /api/users/check-email
// @access  Public
export const checkEmail = async (req: Request, res: Response) => {
  try {
    const email = ((req.query.email as string) || '').toLowerCase().trim();
    if (!email) {
      res.json({ exists: false });
      return;
    }

    if (prisma) {
      try {
        const [pgUser] = await prisma.$queryRaw<{ id: string }[]>`
          SELECT id FROM users WHERE lower(email) = ${email} LIMIT 1`;
        return res.json({ exists: !!pgUser });
      } catch (e) {
        console.warn('Prisma checkEmail error:', e);
      }
    }

    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne({ email });
      return res.json({ exists: !!userExists });
    }

    return res.json({ exists: false });
  } catch (error) {
    console.error('Error checking email:', error);
    res.status(500).json({ message: 'Error checking email' });
  }
};

// @route   GET /api/users/check-phone
// @access  Public
export const checkPhone = async (req: Request, res: Response) => {
  try {
    const phone = normalizePhone((req.query.phone as string) || '');
    if (phone.length !== 10) {
      res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    if (prisma) {
      try {
        const pgUser = await prisma.user.findFirst({
          where: {
            OR: [
              { phoneNormalized: phone },
              { phone: { contains: phone } }
            ]
          }
        });
        return res.json({ exists: !!pgUser });
      } catch (e) {
        console.warn('Prisma checkPhone error:', e);
      }
    }

    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne(phoneLookup(phone)).select('_id');
      return res.json({ exists: !!userExists });
    }

    return res.json({ exists: false });
  } catch (error) {
    console.error('Error checking phone number:', error);
    res.status(500).json({ message: 'Unable to check this mobile number right now.' });
  }
};

// @route   POST /api/users/forgot-password
// @access  Public
export const requestPasswordResetOtp = async (req: Request, res: Response) => {
  const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  if (!isEmailDeliveryConfigured()) {
    console.warn('Password reset SMTP credentials are missing.');
    res.status(503).json({ message: 'Password reset email is temporarily unavailable. Please try again later.' });
    return;
  }

  try {
    await verifyPasswordResetMailTransport();
  } catch (error: unknown) {
    const code = (error as { code?: string } | undefined)?.code;
    console.warn('Password reset SMTP verification failed:', code || 'SMTP_ERROR');
    res.status(503).json({ message: 'Password reset email is temporarily unavailable. Please try again later.' });
    return;
  }

  const genericResponse = {
    message: 'If this email is registered, check your inbox and spam folder for a verification code.',
  };

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      res.json(genericResponse);
      return;
    }

    const now = new Date();
    const retryCutoff = new Date(now.getTime() - 60_000);
    if (user.passwordResetOtpSentAt && user.passwordResetOtpSentAt > retryCutoff) {
      res.json(genericResponse);
      return;
    }

    const otp = randomInt(0, 10_000).toString().padStart(4, '0');
    const otpHash = await bcrypt.hash(otp, 10);
    const otpState = {
      passwordResetOtpHash: otpHash,
      passwordResetOtpExpires: new Date(now.getTime() + 10 * 60_000),
      passwordResetOtpSentAt: now,
      passwordResetOtpAttempts: 0,
      passwordResetTokenHash: null,
      passwordResetTokenExpires: null,
    };

    const cooldown = [{ passwordResetOtpSentAt: null }, { passwordResetOtpSentAt: { lte: retryCutoff } }];
    const reserved = 'save' in user
      ? (await User.updateOne({
          _id: user._id,
          $or: [{ passwordResetOtpSentAt: null }, { passwordResetOtpSentAt: { $lte: retryCutoff } }],
        }, { $set: otpState })).modifiedCount
      : (await prisma!.user.updateMany({ where: { id: user.id, OR: cooldown }, data: otpState })).count;

    if (reserved) {
      try {
        await sendPasswordResetOtp(user.email, otp);
      } catch (error: unknown) {
        const code = (error as { code?: string } | undefined)?.code;
        console.warn('Password reset SMTP delivery failed:', code || 'SMTP_ERROR');

        // Only clear the attempted code. A later request may already have issued a new one.
        const clearOtp = { passwordResetOtpHash: null, passwordResetOtpExpires: null, passwordResetOtpSentAt: null };
        if ('save' in user) {
          await User.updateOne({ _id: user._id, passwordResetOtpHash: otpHash }, { $set: clearOtp });
        } else {
          await prisma!.user.updateMany({ where: { id: user.id, passwordResetOtpHash: otpHash }, data: clearOtp });
        }
      }
    }

    res.json(genericResponse);
  } catch (error) {
    console.error('Error requesting password reset:', error);
    res.status(500).json({ message: 'Unable to start password reset. Please try again.' });
  }
};

// @route   POST /api/users/verify-password-reset-otp
// @access  Public
export const verifyPasswordResetOtp = async (req: Request, res: Response) => {
  const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
  const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';
  if (!email || !/^\d{4}$/.test(otp)) {
    res.status(400).json({ message: 'Enter the 4-digit verification code sent to your email.' });
    return;
  }

  try {
    const user: any = await findUserByEmail(email);
    const now = new Date();
    if (!user?.passwordResetOtpHash || !user.passwordResetOtpExpires || user.passwordResetOtpExpires <= now) {
      res.status(400).json({ message: 'This verification code is invalid or expired. Please request a new one.' });
      return;
    }

    if ((user.passwordResetOtpAttempts || 0) >= 5) {
      res.status(429).json({ message: 'Too many incorrect codes. Request a new verification code and try again.' });
      return;
    }

    if (!(await bcrypt.compare(otp, user.passwordResetOtpHash))) {
      const newAttempts = (user.passwordResetOtpAttempts || 0) + 1;
      if (prisma && typeof user.save !== 'function' && user.id) {
        await prisma.user.update({
          where: { id: (user as any).id },
          data: { passwordResetOtpAttempts: newAttempts }
        });
      } else if (typeof (user as any).save === 'function') {
        user.passwordResetOtpAttempts = newAttempts;
        await user.save();
      }
      res.status(newAttempts >= 5 ? 429 : 400).json({
        message: newAttempts >= 5
          ? 'Too many incorrect codes. Request a new verification code and try again.'
          : 'The verification code is incorrect. Please check the email and try again.',
      });
      return;
    }

    const resetToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(resetToken).digest('hex');
    const tokenExpires = new Date(now.getTime() + 10 * 60_000);

    if (prisma && typeof user.save !== 'function' && user.id) {
      await prisma.user.update({
        where: { id: (user as any).id },
        data: {
          passwordResetOtpHash: null,
          passwordResetOtpExpires: null,
          passwordResetOtpAttempts: 0,
          passwordResetTokenHash: tokenHash,
          passwordResetTokenExpires: tokenExpires,
        }
      });
    } else if (typeof (user as any).save === 'function') {
      user.passwordResetOtpHash = undefined;
      user.passwordResetOtpExpires = undefined;
      user.passwordResetOtpAttempts = 0;
      user.passwordResetTokenHash = tokenHash;
      user.passwordResetTokenExpires = tokenExpires;
      await user.save();
    }

    res.json({ resetToken });
  } catch (error) {
    console.error('Error verifying password reset code:', error);
    res.status(500).json({ message: 'Unable to verify the code right now. Please try again.' });
  }
};

// @route   POST /api/users/reset-password
// @access  Public
export const resetPassword = async (req: Request, res: Response) => {
  const email = typeof req.body.email === 'string' ? req.body.email.toLowerCase().trim() : '';
  const resetToken = typeof req.body.resetToken === 'string' ? req.body.resetToken : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!email || !resetToken || password.length < 4) {
    res.status(400).json({ message: 'Password must be at least 4 characters long.' });
    return;
  }

  try {
    const tokenHash = createHash('sha256').update(resetToken).digest('hex');
    const user: any = await findUserByEmail(email);
    if (
      !user ||
      user.passwordResetTokenHash !== tokenHash ||
      !user.passwordResetTokenExpires ||
      user.passwordResetTokenExpires <= new Date()
    ) {
      res.status(400).json({ message: 'Password reset session is invalid or expired. Please start again.' });
      return;
    }

    if (prisma && typeof user.save !== 'function' && user.id) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await prisma.user.update({
        where: { id: (user as any).id },
        data: {
          password: hashedPassword,
          passwordResetOtpHash: null,
          passwordResetOtpExpires: null,
          passwordResetOtpSentAt: null,
          passwordResetOtpAttempts: 0,
          passwordResetTokenHash: null,
          passwordResetTokenExpires: null,
        }
      });
    } else if (typeof (user as any).save === 'function') {
      user.password = password;
      clearPasswordResetState(user);
      await user.save();
    }
    res.json({ message: 'Password reset successfully. You can now sign in with your new password.' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ message: 'Unable to reset the password right now. Please try again.' });
  }
};