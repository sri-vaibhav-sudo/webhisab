# Product Sale Tracker

A web application for tracking product sales with authentication, built with Supabase (PostgreSQL + Auth) and deployed to GitHub Pages.

## Features

- 🔐 **Authentication** - Email/password signup and sign-in with Supabase Auth
- 📊 **Add Entries** - Track sales with cost price, sell price, cashback, profit calculations
- 📋 **View Records** - Filterable, sortable table with edit/delete functionality
- 📈 **Analytics Dashboard** - Charts for profit trends, profit type breakdown, monthly summaries, top cards, and customer pending amounts
- 💾 **Excel Export** - Export records to Excel format
- 🌙 **Dark Mode** - Beautiful glassmorphism UI with dark theme
- 🔒 **Row Level Security** - Data isolation per user via Supabase RLS

## GitHub Pages Deployment

### 1. Repository Setup
1. Create a new GitHub repository
2. Push this code to the 'main' branch
3. Go to Settings > Pages
4. Set Source to 'Deploy from a branch'
5. Select 'main' branch and '/ (root)' folder
6. Save

### 2. Supabase Configuration

Create a Supabase project and run the following SQL in the SQL Editor:

```sql
-- Create records table
CREATE TABLE records (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  customer_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  card_name TEXT NOT NULL,
  purchased_from TEXT NOT NULL CHECK (purchased_from IN ('flipkart', 'amazon', 'others')),
  cost_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  sell_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  cashback_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  cashback_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  profit_type TEXT NOT NULL CHECK (profit_type IN ('Comission', 'Cashback', 'Both')),
  profit NUMERIC(12,2) NOT NULL DEFAULT 0,
  amount_received NUMERIC(12,2) NOT NULL DEFAULT 0,
  amount_pending NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE records ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own records
CREATE POLICY "Users can view own records"
  ON records FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own records
CREATE POLICY "Users can insert own records"
  ON records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own records
CREATE POLICY "Users can update own records"
  ON records FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete their own records
CREATE POLICY "Users can delete own records"
  ON records FOR DELETE
  USING (auth.uid() = user_id);

-- Index for better query performance
CREATE INDEX idx_records_user_id ON records(user_id);
CREATE INDEX idx_records_date ON records(date);
```

### 3. Update Supabase Credentials

Edit 'js/auth.js' and 'js/db.js' with your Supabase project credentials:

```javascript
// In both files, update:
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';
```

### 4. Enable Email Auth

In Supabase Dashboard:
1. Go to Authentication > Providers
2. Enable 'Email' provider
3. Disable 'Confirm email' for easier testing (or configure email templates)

### 5. Clean URLs

This project uses folder-based 'index.html' structure for clean URLs:
- '/' - Login page
- '/login/' - Add Entry page
- '/records/' - View Records page
- '/analytics/' - Analytics dashboard

The '404.html' provides SPA fallback routing for GitHub Pages.

### 6. .nojekyll

The '.nojekyll' file prevents GitHub Pages from processing files with Jekyll, ensuring clean URLs work correctly.

## Local Development

Serve the project with any static file server:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve .

# PHP
php -S localhost:8000
```

Then open 'http://localhost:8000'

## File Structure

```
├── index.html           # Login page (root)
├── 404.html             # SPA fallback for GitHub Pages
├── .nojekyll            # Disable Jekyll processing
├── style.css            # All styles
├── js/
│   ├── auth.js          # Supabase Auth wrapper
│   ├── db.js            # Supabase Database wrapper
├── login/
│   └── index.html       # Add Entry page
├── records/
│   └── index.html       # View Records page
└── analytics/
    └── index.html       # Analytics dashboard
```

## Browser Support

- Chrome/Edge 88+
- Firefox 78+
- Safari 14+
- Modern mobile browsers

## License

MIT