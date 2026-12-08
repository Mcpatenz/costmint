-- AlterTable
ALTER TABLE "Project" ALTER COLUMN "currency" SET DEFAULT 'PHP';

-- Existing projects should use Philippine peso
UPDATE "Project" SET "currency" = 'PHP';
