-- Database migration to add approval functionality to waitlist table
-- Run this SQL in your Supabase SQL Editor: https://supabase.com/dashboard/project/itfmemhnvkilnfqdmaye/sql

-- Add approved column to waitlist table
ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS approved BOOLEAN DEFAULT NULL;

-- Add index for faster approval lookups
CREATE INDEX IF NOT EXISTS idx_waitlist_email_approved ON waitlist(email, approved);

-- Add index for pending approvals
CREATE INDEX IF NOT EXISTS idx_waitlist_pending_approvals ON waitlist(approved) WHERE approved IS NULL;

-- Add comment to the table
COMMENT ON COLUMN waitlist.approved IS 'NULL = pending, TRUE = approved, FALSE = rejected';

-- Example: Approve specific users (uncomment and modify as needed)
-- UPDATE waitlist SET approved = TRUE WHERE email = 'ahmedatefabdelaziz62@gmail.com';
-- UPDATE waitlist SET approved = TRUE WHERE email = 'andresortiz89007@gmail.com';
-- UPDATE waitlist SET approved = TRUE WHERE email = 'ccodenube@gmail.com';

-- View current waitlist status
SELECT 
    id,
    email,
    use_case,
    approved,
    created_at,
    CASE 
        WHEN approved IS NULL THEN 'Pending'
        WHEN approved = TRUE THEN 'Approved'
        WHEN approved = FALSE THEN 'Rejected'
    END as status
FROM waitlist 
ORDER BY created_at DESC;




