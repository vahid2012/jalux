-- Anonymous ad submissions with a private tracking code.
INSERT OR IGNORE INTO users(id,email,full_name,password_hash,password_salt,role,status)
VALUES('guest-submissions','guest-submissions@jalux.invalid','ثبت‌کننده مهمان','!disabled!','!disabled!','user','blocked');
ALTER TABLE ads ADD COLUMN contact_name TEXT NOT NULL DEFAULT '';
ALTER TABLE ads ADD COLUMN contact_email TEXT;
ALTER TABLE ads ADD COLUMN tracking_code TEXT;
UPDATE ads SET tracking_code='JX-' || upper(substr(hex(randomblob(8)),1,12)) WHERE tracking_code IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_ads_tracking_code ON ads(tracking_code);
