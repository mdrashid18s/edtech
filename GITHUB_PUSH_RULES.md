# GitHub Push & Security Guidelines

## ⚠️ Sensitive Data Protection Policy
All code pushed to GitHub must adhere to this strict zero-leakage security policy:

1. **Excluded Secrets**:
   - Gmail / SMTP App Passwords (`MAIL_PASSWORD`)
   - Database Passwords (`DB_PASSWORD`)
   - Razorpay Keys & Secrets (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `MOCK_PAYMENT_SECRET`)
   - Production API Keys and Sanctum Bearer Tokens

2. **Environment Files Excluded**:
   - `.env`, `.env.local`, `.env.production` are strictly ignored in `.gitignore`.
   - Setup references must use `.env.example` templates with generic placeholders.

3. **Professional Commit Quality**:
   - Commits are structured logically with clear semantic explanations (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`).
