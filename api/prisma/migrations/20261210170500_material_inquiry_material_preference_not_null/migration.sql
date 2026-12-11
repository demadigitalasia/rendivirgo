-- Scalar lists are non-nullable in Prisma models.
ALTER TABLE "MaterialInquiry" ALTER COLUMN "materialPreference" SET NOT NULL;
