import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import prisma from '../config/prisma';
import User from '../models/User';
import IndustrialTraining from '../models/IndustrialTraining';

const missingCompany = ['', 'N/A', 'NA', 'NONE', 'NOT APPLICABLE', 'N.A.', 'NULL'];

// Match the legacy dashboard's classification, including flags on older Mongo records.
function isExperienced(candidate: any) {
  const info = candidate.experienceInfo ?? {};
  if (candidate.caPortfolio?.isFresherCA === true || candidate.isFresherCA === true ||
      info.isExperienced === false || candidate.isExperienced === false) return false;
  if (info.isExperienced === true || candidate.isExperienced === true ||
      candidate.workExperience?.isExperienced === true) return true;
  if (!missingCompany.includes(String(info.currentCompanyName ?? '').trim().toUpperCase())) return true;
  const years = String(info.experienceYears || '').trim();
  if (years && !['0', '0-1 Years', '0-1 Year'].includes(years) && !years.toLowerCase().includes('fresher') &&
      ((info.currentDesignation && !String(info.currentDesignation).toLowerCase().includes('fresher')) ||
       (typeof candidate.experience === 'number' && candidate.experience > 0))) return true;
  return (Array.isArray(candidate.experience) && candidate.experience.length > 0) ||
    ((candidate.caPortfolio?.isFresherCA === false || candidate.isFresherCA === false) &&
      typeof candidate.experience === 'number' && candidate.experience > 0);
}

const pgExperience = Prisma.sql`
  CASE
    WHEN "caPortfolio"->'isFresherCA' = 'true'::jsonb
      OR "experienceInfo"->'isExperienced' = 'false'::jsonb THEN false
    WHEN "experienceInfo"->'isExperienced' = 'true'::jsonb THEN true
    WHEN upper(btrim(coalesce("experienceInfo"->>'currentCompanyName', ''))) NOT IN (${Prisma.join(missingCompany)}) THEN true
    WHEN btrim(coalesce("experienceInfo"->>'experienceYears', '')) NOT IN ('', '0', '0-1 Years', '0-1 Year')
      AND lower("experienceInfo"->>'experienceYears') NOT LIKE '%fresher%'
      AND ((coalesce("experienceInfo"->>'currentDesignation', '') <> ''
        AND lower("experienceInfo"->>'currentDesignation') NOT LIKE '%fresher%') OR experience > 0) THEN true
    WHEN "caPortfolio"->'isFresherCA' = 'false'::jsonb AND experience > 0 THEN true
    ELSE false
  END
`;

const candidateColumns = Prisma.sql`id, "firstName", "lastName", email, phone, "resumeUrl",
  "personalDetails", "caPortfolio", qualifications, "experienceInfo", "createdAt",
  experience, "linkedinUrl", headline, skills`;

const mongoFields = 'firstName lastName email phone resumeUrl personalDetails caPortfolio qualifications experienceInfo createdAt experience linkedinUrl headline skills isFresherCA isExperienced workExperience';
const classificationFields = 'caPortfolio.isFresherCA experienceInfo.isExperienced experienceInfo.currentCompanyName experienceInfo.currentDesignation experienceInfo.experienceYears experience isFresherCA isExperienced workExperience.isExperienced';

function matchesSearch(candidate: any, search: string) {
  return [
    `${candidate.firstName || ''} ${candidate.lastName || ''}`, candidate.email,
    candidate.personalDetails?.currentCity, candidate.experienceInfo?.currentCompanyName,
    candidate.experienceInfo?.currentDesignation,
  ].some(value => String(value ?? '').toLowerCase().includes(search));
}

export async function getAdminCandidatePage(req: Request, res: Response) {
  const search = typeof req.query.search === 'string' ? req.query.search.toLowerCase() : '';
  const experienced = req.query.track === 'experienced';
  const all = req.query.export === '1';
  const page = Math.max(1, Math.min(1_000_000, Number.parseInt(String(req.query.page), 10) || 1));
  const offset = (page - 1) * 10;
  try {
    if (prisma && req.user?.role === 'admin') {
      try {
        const where = Prisma.sql`role = 'candidate' AND (${pgExperience}) = ${experienced}
          AND (${search} = '' OR strpos(lower(concat(coalesce("firstName", ''), ' ', coalesce("lastName", ''))), ${search}) > 0
            OR strpos(lower(email), ${search}) > 0 OR strpos(lower("personalDetails"->>'currentCity'), ${search}) > 0
            OR strpos(lower("experienceInfo"->>'currentCompanyName'), ${search}) > 0
            OR strpos(lower("experienceInfo"->>'currentDesignation'), ${search}) > 0)`;
        const limit = all ? Prisma.empty : Prisma.sql`LIMIT 10 OFFSET ${offset}`;
        const [rows, counts] = await Promise.all([
          prisma.$queryRaw<{ id: string }[]>`SELECT ${candidateColumns} FROM users WHERE ${where} ORDER BY "createdAt" DESC, id DESC ${limit}`,
          all ? null : prisma.$queryRaw<{ count: number }[]>`SELECT count(*)::int AS count FROM users WHERE ${where}`,
        ]);
        const total = counts?.[0].count ?? rows.length;
        if (total || mongoose.connection.readyState !== 1 ||
            await prisma.user.findFirst({ where: { role: 'candidate' }, select: { id: true } })) {
          res.json({ data: rows.map(row => ({ ...row, _id: row.id })), total });
          return;
        }
      } catch (error) {
        if (mongoose.connection.readyState !== 1) throw error;
      }
    }

    const ids: mongoose.Types.ObjectId[] = [];
    let total = 0;
    if (mongoose.connection.readyState === 1) {
      const cursor = User.find({ role: 'candidate' }).select(
        classificationFields + ' firstName lastName email personalDetails.currentCity'
      ).sort({ createdAt: -1, _id: -1 }).lean().cursor();
      for await (const row of cursor) {
        if (isExperienced(row) !== experienced || !matchesSearch(row, search)) continue;
        if (all || (total >= offset && ids.length < 10)) ids.push(row._id);
        total++;
      }
    }
    const rows = ids.length ? await User.find({ _id: { $in: ids }, role: 'candidate' })
      .select(mongoFields).sort({ createdAt: -1, _id: -1 }).lean() : [];
    res.json({ data: rows, total });
  } catch (error) {
    console.error('Unable to load admin candidates:', error);
    res.status(500).json({ message: 'Failed to load candidates.' });
  }
}

async function loadCandidateCounts(usePostgres: boolean) {
  if (prisma && usePostgres) {
    try {
      const [counts] = await prisma.$queryRaw<{ freshers: number; experienced: number }[]>`
        SELECT count(*) FILTER (WHERE NOT (${pgExperience}))::int AS freshers,
               count(*) FILTER (WHERE (${pgExperience}))::int AS experienced
        FROM users WHERE role = 'candidate'`;
      if (counts.freshers || counts.experienced) return counts;
    } catch (error) {
      if (mongoose.connection.readyState !== 1) throw error;
    }
  }
  const counts = { freshers: 0, experienced: 0 };
  if (mongoose.connection.readyState === 1) {
    for await (const row of User.find({ role: 'candidate' }).select(classificationFields).lean().cursor()) {
      counts[isExperienced(row) ? 'experienced' : 'freshers']++;
    }
  }
  return counts;
}

async function loadDashboardCounts(role: string) {
  const mongoConnected = mongoose.connection.readyState === 1;
  const employers = prisma ? prisma.user.count({
    where: { OR: [
      { role: { equals: 'employer', mode: 'insensitive' } },
      { role: { equals: 'company', mode: 'insensitive' } },
      { companyName: { not: '' } },
    ] },
  }) : null;
  const industrial = prisma ? prisma.industrialTraining.count() : null;
  const [candidateCounts, employerCount, industrialCount] = await Promise.all([
    loadCandidateCounts(role === 'admin'),
    employers?.catch(() => null) ?? null,
    industrial?.catch(() => null) ?? null,
  ]);
  const [resolvedEmployers, resolvedIndustrial] = await Promise.all([
    employerCount ?? (mongoConnected ? User.countDocuments({ $or: [
      { role: /^employer$/i }, { role: /^company$/i }, { companyName: { $exists: true, $ne: '' } },
    ] }) : 0),
    industrialCount ?? (mongoConnected ? IndustrialTraining.countDocuments() : 0),
  ]);
  return { ...candidateCounts, employers: resolvedEmployers, industrial: resolvedIndustrial };
}

const summaryCache = new Map<string, { expires: number; result: ReturnType<typeof loadDashboardCounts> }>();

export async function getAdminDashboardCounts(req: Request, res: Response) {
  const role = req.user.role;
  try {
    let entry = summaryCache.get(role);
    if (req.query.refresh === '1' || !entry || entry.expires <= Date.now()) {
      const pending = { expires: Date.now() + 15_000, result: loadDashboardCounts(role) };
      summaryCache.set(role, pending);
      void pending.result.catch(() => { if (summaryCache.get(role) === pending) summaryCache.delete(role); });
      entry = pending;
    }
    res.json(await entry.result);
  } catch (error) {
    console.error('Unable to load admin dashboard counts:', error);
    res.status(500).json({ message: 'Failed to load dashboard counts.' });
  }
}
