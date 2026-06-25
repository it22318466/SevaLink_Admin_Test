-- SevaLink PostgreSQL schema

CREATE TABLE categories (
  category_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE users (
  user_id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('client','worker','admin')),
  status VARCHAR(20) NOT NULL CHECK (status IN ('active','pending','blocked','rejected','verified')),
  phone VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE worker_profiles (
  worker_profile_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  category_id INT REFERENCES categories(category_id),
  rating NUMERIC(3,2) DEFAULT 0.0,
  jobs_completed INT DEFAULT 0,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected')),
  bio TEXT,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE jobs (
  job_id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  client_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  worker_id INT REFERENCES users(user_id) ON DELETE SET NULL,
  category_id INT REFERENCES categories(category_id),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','in_progress','completed','cancelled')),
  price NUMERIC(12,2),
  payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','partial','refunded')),
  scheduled_for TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE chats (
  chat_id SERIAL PRIMARY KEY,
  job_id INT UNIQUE REFERENCES jobs(job_id) ON DELETE CASCADE,
  client_id INT NOT NULL REFERENCES users(user_id),
  worker_id INT NOT NULL REFERENCES users(user_id),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','closed','investigating')),
  risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low','medium','high')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE messages (
  message_id SERIAL PRIMARY KEY,
  chat_id INT NOT NULL REFERENCES chats(chat_id) ON DELETE CASCADE,
  sender_id INT NOT NULL REFERENCES users(user_id),
  content TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB
);

CREATE TABLE complaints (
  complaint_id SERIAL PRIMARY KEY,
  job_id INT REFERENCES jobs(job_id) ON DELETE SET NULL,
  reporter_id INT NOT NULL REFERENCES users(user_id),
  target_user_id INT REFERENCES users(user_id),
  issue_type VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  status VARCHAR(20) NOT NULL DEFAULT 'investigating' CHECK (status IN ('investigating','resolved','dismissed')),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT
);

CREATE TABLE admin_settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO categories (name, description) VALUES
  ('Plumbing', 'Plumbing repairs and installation'),
  ('Electrical', 'Electrical work and wiring'),
  ('Cleaning', 'House cleaning services'),
  ('Carpentry', 'Woodwork and furniture'),
  ('Painting', 'Painting and surface finishing');

-- Grant privileges to `sevalink_user` so the application can read/write tables
-- Run the SQL below as a superuser (psql -U postgres -d sevalink -f schema.sql) or execute the GRANT commands separately.
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO sevalink_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO sevalink_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO sevalink_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO sevalink_user;
