# SevaLink Backend Table Plan

## Database Tables

### categories
- `category_id` SERIAL PRIMARY KEY
- `name` VARCHAR(100) NOT NULL UNIQUE
- `description` TEXT

Purpose: Worker service categories and job classification.

### users
- `user_id` SERIAL PRIMARY KEY
- `full_name` VARCHAR(150) NOT NULL
- `email` VARCHAR(200) NOT NULL UNIQUE
- `password_hash` VARCHAR(255) NOT NULL
- `role` VARCHAR(20) NOT NULL CHECK (role IN ('client','worker','admin'))
- `status` VARCHAR(20) NOT NULL CHECK (status IN ('active','pending','blocked','rejected','verified'))
- `phone` VARCHAR(30)
- `created_at` TIMESTAMPTZ DEFAULT NOW()
- `updated_at` TIMESTAMPTZ DEFAULT NOW()

Purpose: Authentication and user roles for clients, workers, and administrators.

### worker_profiles
- `worker_profile_id` SERIAL PRIMARY KEY
- `user_id` INT NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE
- `category_id` INT REFERENCES categories(category_id)
- `rating` NUMERIC(3,2) DEFAULT 0.0
- `jobs_completed` INT DEFAULT 0
- `verification_status` VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected'))
- `bio` TEXT
- `joined_at` TIMESTAMPTZ DEFAULT NOW()

Purpose: Worker-specific metadata and verification tracking.

### jobs
- `job_id` SERIAL PRIMARY KEY
- `title` VARCHAR(200) NOT NULL
- `description` TEXT
- `client_id` INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE
- `worker_id` INT REFERENCES users(user_id) ON DELETE SET NULL
- `category_id` INT REFERENCES categories(category_id)
- `status` VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','in_progress','completed','cancelled'))
- `price` NUMERIC(12,2)
- `payment_status` VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','paid','partial','refunded'))
- `scheduled_for` TIMESTAMPTZ
- `accepted_at` TIMESTAMPTZ
- `completed_at` TIMESTAMPTZ
- `created_at` TIMESTAMPTZ DEFAULT NOW()
- `updated_at` TIMESTAMPTZ DEFAULT NOW()

Purpose: Job orders, workflow state, and client-worker assignments.

### chats
- `chat_id` SERIAL PRIMARY KEY
- `job_id` INT UNIQUE REFERENCES jobs(job_id) ON DELETE CASCADE
- `client_id` INT NOT NULL REFERENCES users(user_id)
- `worker_id` INT NOT NULL REFERENCES users(user_id)
- `status` VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','closed','investigating'))
- `risk_level` VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low','medium','high'))
- `created_at` TIMESTAMPTZ DEFAULT NOW()
- `updated_at` TIMESTAMPTZ DEFAULT NOW()

Purpose: Link per-job conversation threads and risk monitoring.

### messages
- `message_id` SERIAL PRIMARY KEY
- `chat_id` INT NOT NULL REFERENCES chats(chat_id) ON DELETE CASCADE
- `sender_id` INT NOT NULL REFERENCES users(user_id)
- `content` TEXT NOT NULL
- `sent_at` TIMESTAMPTZ DEFAULT NOW()
- `is_flagged` BOOLEAN DEFAULT FALSE
- `metadata` JSONB

Purpose: Store chat messages and abuse flags for review.

### complaints
- `complaint_id` SERIAL PRIMARY KEY
- `job_id` INT REFERENCES jobs(job_id) ON DELETE SET NULL
- `reporter_id` INT NOT NULL REFERENCES users(user_id)
- `target_user_id` INT REFERENCES users(user_id)
- `issue_type` VARCHAR(50) NOT NULL
- `priority` VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high'))
- `status` VARCHAR(20) NOT NULL DEFAULT 'investigating' CHECK (status IN ('investigating','resolved','dismissed'))
- `description` TEXT
- `created_at` TIMESTAMPTZ DEFAULT NOW()
- `resolved_at` TIMESTAMPTZ
- `resolution_notes` TEXT

Purpose: Complaints, fraud reports, and admin resolution tracking.

### admin_settings
- `setting_key` VARCHAR(100) PRIMARY KEY
- `setting_value` TEXT
- `updated_at` TIMESTAMPTZ DEFAULT NOW()

Purpose: Store system toggles and settings used by the Settings UI.

## Backend API structure

### Endpoints
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`
- `GET /api/workers`
- `GET /api/workers/:id`
- `PATCH /api/workers/:id/verify`
- `GET /api/jobs`
- `POST /api/jobs`
- `PATCH /api/jobs/:id`
- `GET /api/chats`
- `GET /api/chats/:id/messages`
- `POST /api/chats/:id/messages`
- `GET /api/complaints`
- `PATCH /api/complaints/:id`
- `GET /api/categories`
- `GET /api/settings`
- `PATCH /api/settings/:key`

## Deployment notes

- `sevalink-backend/index.js` is the Express entrypoint.
- `sevalink-backend/db.js` creates the PostgreSQL pool using `DATABASE_URL`.
- `sevalink-backend/migrations/schema.sql` is the full schema file.
- `src/api.js` is the frontend API client wrapper.

## Next step

Run in `sevalink-backend`:

```bash
npm install
```

Then create the database and run the SQL:

```bash
psql -U postgres -c "CREATE DATABASE sevalink;"
psql -U postgres -d sevalink -f sevalink-backend/migrations/schema.sql
```

Then start the backend:

```bash
npm run dev
```
