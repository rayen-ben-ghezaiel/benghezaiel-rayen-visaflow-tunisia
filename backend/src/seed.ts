import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

/**
 * Demo data. Idempotent: safe to run at every container start.
 * All visa information below is ILLUSTRATIVE and is NOT official.
 */
const DEMO_NOTE = 'Demo information for VisaFlow, not official requirements. Always check the official consular website.';

const PASSPORT = { name: 'Valid passport', description: 'Valid for at least 6 months after the planned return date.', isMandatory: true };
const PHOTO = { name: 'Passport photo', description: 'Recent photo, white background.', isMandatory: true };
const FORM = { name: 'Completed application form', description: 'Signed by the applicant.', isMandatory: true };
const BANK = { name: 'Bank statements', description: 'Last 3 months.', isMandatory: true };
const INSURANCE = { name: 'Travel insurance', description: 'Covers the whole stay.', isMandatory: false };

const COUNTRIES = [
  {
    name: 'France', isoCode: 'FR',
    description: `Short stays, studies and business trips to France. ${DEMO_NOTE}`,
    visaTypes: [
      { category: 'TOURISM', name: 'Short-stay tourist visa', description: 'Stays of up to 90 days for tourism or family visits.', processingDays: 15, feeTnd: 230, docs: [PASSPORT, PHOTO, FORM, BANK, INSURANCE, { name: 'Accommodation proof', description: 'Hotel booking or invitation.', isMandatory: true }] },
      { category: 'STUDY', name: 'Long-stay student visa', description: 'Studies of more than 90 days in a French institution.', processingDays: 45, feeTnd: 150, docs: [PASSPORT, PHOTO, FORM, { name: 'Admission letter', description: 'From the institution.', isMandatory: true }, BANK] },
    ],
  },
  {
    name: 'Germany', isoCode: 'DE',
    description: `Tourism, study and skilled work in Germany. ${DEMO_NOTE}`,
    visaTypes: [
      { category: 'TOURISM', name: 'Schengen tourist visa', description: 'Short stays of up to 90 days.', processingDays: 20, feeTnd: 230, docs: [PASSPORT, PHOTO, FORM, BANK, INSURANCE] },
      { category: 'WORK', name: 'Skilled worker visa', description: 'For qualified professionals with a job offer.', processingDays: 60, feeTnd: 250, docs: [PASSPORT, PHOTO, FORM, { name: 'Employment contract', description: 'Signed by the employer.', isMandatory: true }, { name: 'Diploma recognition', description: 'Degree certificates.', isMandatory: true }] },
    ],
  },
  {
    name: 'Canada', isoCode: 'CA',
    description: `Visitor, study and business travel to Canada. ${DEMO_NOTE}`,
    visaTypes: [
      { category: 'TOURISM', name: 'Visitor visa', description: 'Temporary visits for tourism or family.', processingDays: 30, feeTnd: 280, docs: [PASSPORT, PHOTO, FORM, BANK, { name: 'Travel itinerary', description: 'Planned dates and places.', isMandatory: false }] },
      { category: 'STUDY', name: 'Study permit', description: 'Studies at a designated institution.', processingDays: 60, feeTnd: 450, docs: [PASSPORT, PHOTO, FORM, { name: 'Letter of acceptance', description: 'From a designated institution.', isMandatory: true }, BANK] },
      { category: 'BUSINESS', name: 'Business visitor visa', description: 'Meetings and conferences.', processingDays: 30, feeTnd: 280, docs: [PASSPORT, PHOTO, FORM, { name: 'Invitation letter', description: 'From the host company.', isMandatory: true }] },
    ],
  },
  {
    name: 'Italy', isoCode: 'IT',
    description: `Tourism and business travel to Italy. ${DEMO_NOTE}`,
    visaTypes: [
      { category: 'TOURISM', name: 'Schengen tourist visa', description: 'Short stays of up to 90 days.', processingDays: 15, feeTnd: 230, docs: [PASSPORT, PHOTO, FORM, BANK, INSURANCE] },
    ],
  },
  {
    name: 'Turkey', isoCode: 'TR',
    description: `Tourism and business travel to Turkey. ${DEMO_NOTE}`,
    visaTypes: [
      { category: 'TOURISM', name: 'Tourist visa', description: 'Short tourist stays.', processingDays: 5, feeTnd: 120, docs: [PASSPORT, PHOTO, FORM] },
      { category: 'BUSINESS', name: 'Business visa', description: 'Short business trips.', processingDays: 10, feeTnd: 140, docs: [PASSPORT, PHOTO, FORM, { name: 'Invitation letter', description: 'From the Turkish company.', isMandatory: true }] },
    ],
  },
];

async function main() {
  const prisma = new PrismaClient();
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set (see .env.example)');
    }

    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: 'ADMIN' },
      create: {
        email: adminEmail,
        fullName: 'VisaFlow Admin',
        role: 'ADMIN',
        passwordHash: await bcrypt.hash(adminPassword, 10),
      },
    });

    for (const c of COUNTRIES) {
      const country = await prisma.country.upsert({
        where: { isoCode: c.isoCode },
        update: {},
        create: { name: c.name, isoCode: c.isoCode, description: c.description, isActive: true },
      });
      // Only seed visa types once per country, so admin edits are never overwritten.
      if ((await prisma.visaType.count({ where: { countryId: country.id } })) === 0) {
        for (const v of c.visaTypes) {
          await prisma.visaType.create({
            data: {
              countryId: country.id,
              category: v.category as 'TOURISM' | 'STUDY' | 'WORK' | 'BUSINESS' | 'OTHER',
              name: v.name,
              description: `${v.description} ${DEMO_NOTE}`,
              processingDays: v.processingDays,
              feeTnd: v.feeTnd,
              requiredDocuments: { create: v.docs },
            },
          });
        }
      }
    }
    console.log(`Seed done: admin ${adminEmail}, ${COUNTRIES.length} countries.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
