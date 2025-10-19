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

-- ========================================
-- ONBOARDING MIGRATION
-- ========================================
-- Add onboarding fields to user_credits table
-- Run this SQL in your Supabase SQL Editor: https://supabase.com/dashboard/project/itfmemhnvkilnfqdmaye/sql

-- Add onboarding_completed column (default FALSE for new users)
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;

-- Add payment_method column (stores 'credits' or 'api-key')
ALTER TABLE user_credits ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20) DEFAULT NULL;

-- Add index for faster onboarding status lookups
CREATE INDEX IF NOT EXISTS idx_user_credits_onboarding ON user_credits(user_id, onboarding_completed);

-- Add index for payment method queries
CREATE INDEX IF NOT EXISTS idx_user_credits_payment_method ON user_credits(user_id, payment_method);

-- Add comments for documentation
COMMENT ON COLUMN user_credits.onboarding_completed IS 'TRUE = user completed onboarding, FALSE = onboarding pending';
COMMENT ON COLUMN user_credits.payment_method IS 'Payment method chosen during onboarding: "credits" or "api-key"';

-- View onboarding status for all users
SELECT 
    user_id,
    balance,
    onboarding_completed,
    payment_method,
    stripe_customer_id,
    initial_credit_claimed,
    created_at,
    CASE 
        WHEN onboarding_completed = TRUE THEN 'Completed'
        WHEN onboarding_completed = FALSE THEN 'Pending'
        ELSE 'Unknown'
    END as onboarding_status
FROM user_credits 
ORDER BY created_at DESC;