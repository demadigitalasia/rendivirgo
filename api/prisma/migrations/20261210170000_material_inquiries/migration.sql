-- CreateEnum
CREATE TYPE "MaterialInquiryLine" AS ENUM ('DialPrecision', 'Architectural', 'Wholesale', 'Other');

-- CreateEnum
CREATE TYPE "MaterialInquiryRequestType" AS ENUM ('SampleKit', 'Quotation', 'Question');

-- CreateEnum
CREATE TYPE "MaterialInquiryQuantity" AS ENUM ('Range1to10', 'Range10to50', 'Range50to250', 'Range250plus');

-- CreateEnum
CREATE TYPE "MaterialInquiryTargetDate" AS ENUM ('ASAP', 'OneToThreeMonths', 'ThreeToSixMonths', 'Unknown');

-- CreateEnum
CREATE TYPE "MaterialInquiryStatus" AS ENUM ('New', 'Qualified', 'SampleSent', 'Quoted', 'Won', 'Lost');

-- CreateTable
CREATE TABLE "MaterialInquiry" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "submissionKey" TEXT,
    "line" "MaterialInquiryLine" NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "company" TEXT,
    "website" TEXT,
    "country" TEXT NOT NULL,
    "requestType" "MaterialInquiryRequestType" NOT NULL,
    "formatSize" TEXT,
    "quantity" "MaterialInquiryQuantity",
    "materialPreference" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "targetDate" "MaterialInquiryTargetDate",
    "currency" TEXT,
    "message" TEXT NOT NULL,
    "shippingAddress" TEXT,
    "sourcePath" TEXT,
    "status" "MaterialInquiryStatus" NOT NULL DEFAULT 'New',
    "adminNotes" TEXT,
    "quoteAmount" DECIMAL(12,2),
    "quoteCurrency" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaterialInquiryMedia" (
    "id" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MaterialInquiryMedia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MaterialInquiry_reference_key" ON "MaterialInquiry"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "MaterialInquiry_submissionKey_key" ON "MaterialInquiry"("submissionKey");

-- CreateIndex
CREATE INDEX "MaterialInquiry_status_createdAt_idx" ON "MaterialInquiry"("status", "createdAt");

-- CreateIndex
CREATE INDEX "MaterialInquiry_line_createdAt_idx" ON "MaterialInquiry"("line", "createdAt");

-- CreateIndex
CREATE INDEX "MaterialInquiry_email_idx" ON "MaterialInquiry"("email");

-- CreateIndex
CREATE INDEX "MaterialInquiryMedia_inquiryId_createdAt_idx" ON "MaterialInquiryMedia"("inquiryId", "createdAt");

-- AddForeignKey
ALTER TABLE "MaterialInquiryMedia" ADD CONSTRAINT "MaterialInquiryMedia_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "MaterialInquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
