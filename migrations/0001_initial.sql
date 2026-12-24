PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE COLLATE NOCASE,full_name TEXT NOT NULL,phone TEXT,password_hash TEXT NOT NULL,password_salt TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','blocked')),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,token_hash TEXT NOT NULL UNIQUE,expires_at TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
CREATE TABLE IF NOT EXISTS categories(id TEXT PRIMARY KEY,name TEXT NOT NULL,slug TEXT NOT NULL UNIQUE,description TEXT,is_active INTEGER NOT NULL DEFAULT 1,sort_order INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS companies(id TEXT PRIMARY KEY,owner_user_id TEXT NOT NULL REFERENCES users(id),name TEXT NOT NULL,country TEXT,city TEXT,website TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS ads(id TEXT PRIMARY KEY,owner_user_id TEXT NOT NULL REFERENCES users(id),company_id TEXT REFERENCES companies(id),slug TEXT NOT NULL UNIQUE,title TEXT NOT NULL,company_name TEXT NOT NULL,description TEXT NOT NULL,category_id TEXT REFERENCES categories(id),country TEXT NOT NULL,city TEXT,contact_phone TEXT NOT NULL,whatsapp TEXT,payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK(payment_status IN ('unpaid','pending_review','approved','rejected')),approval_status TEXT NOT NULL DEFAULT 'pending' CHECK(approval_status IN ('draft','pending','approved','rejected','expired')),price_amount INTEGER NOT NULL DEFAULT 6000000,currency TEXT NOT NULL DEFAULT 'IRR',published_at TEXT,expires_at TEXT,rejected_reason TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_ads_public ON ads(approval_status,payment_status,expires_at);
CREATE INDEX IF NOT EXISTS idx_ads_owner ON ads(owner_user_id,created_at);
CREATE TABLE IF NOT EXISTS payment_reviews(id TEXT PRIMARY KEY,ad_id TEXT NOT NULL REFERENCES ads(id) ON DELETE CASCADE,reviewed_by TEXT NOT NULL REFERENCES users(id),decision TEXT NOT NULL CHECK(decision IN ('approved','rejected')),note TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS admin_logs(id TEXT PRIMARY KEY,admin_user_id TEXT NOT NULL REFERENCES users(id),action TEXT NOT NULL,entity_type TEXT NOT NULL,entity_id TEXT NOT NULL,details TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS service_requests(id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL,phone TEXT,service_type TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','closed')),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO settings(key,value) VALUES('ad_price_toman','6000000'),('ad_duration_days','365');

CREATE TABLE IF NOT EXISTS request_limits(id TEXT PRIMARY KEY,scope TEXT NOT NULL,ip_hash TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_request_limits_scope_ip ON request_limits(scope,ip_hash,created_at);

INSERT OR IGNORE INTO categories(id,name,slug,description,sort_order) VALUES
('cat-agriculture','کشاورزی و مواد غذایی','agriculture','محصولات کشاورزی، مواد غذایی و صنایع وابسته',1),
('cat-metals','فلزات و مواد معدنی','metals-minerals','فلزات، سنگ معدن و مواد معدنی',2),
('cat-petrochemicals','نفت، گاز و پتروشیمی','oil-gas-petrochemicals','محصولات نفتی، گازی و پتروشیمی',3),
('cat-machinery','ماشین‌آلات و تجهیزات','machinery-equipment','ماشین‌آلات صنعتی و تجهیزات تخصصی',4),
('cat-construction','ساختمان و مصالح','construction-materials','مصالح ساختمانی و محصولات عمرانی',5),
('cat-textiles','نساجی و پوشاک','textiles-apparel','پارچه، منسوجات و پوشاک',6),
('cat-chemicals','مواد شیمیایی','chemicals','مواد شیمیایی صنعتی و تخصصی',7),
('cat-services','خدمات تجاری','business-services','خدمات بازرگانی، لجستیک و پشتیبانی تجارت',8);
