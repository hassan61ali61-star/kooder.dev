-- Migration: Add referral_source and project_type columns to waitlist table
-- Date: 2025-10-08
-- Description: Enhances waitlist form with additional tracking fields

-- Add referral_source column (nullable to support existing records)
ALTER TABLE waitlist 
ADD COLUMN IF NOT EXISTS referral_source VARCHAR(50);

-- Add project_type column (nullable to support existing records)
ALTER TABLE waitlist 
ADD COLUMN IF NOT EXISTS project_type VARCHAR(50);

-- Add comments for documentation
COMMENT ON COLUMN waitlist.referral_source IS 'Source where user heard about Kooder: linkedin, x-twitter, product-hunt, hacker-news';
COMMENT ON COLUMN waitlist.project_type IS 'Type of project user will work on: new-project, existing-project, both';

-- Optional: Create indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_waitlist_referral_source ON waitlist(referral_source);
CREATE INDEX IF NOT EXISTS idx_waitlist_project_type ON waitlist(project_type);
