# Security & GitHub Push Rules (Strict Zero-Leakage Policy)

This repository enforces strict security and human-like commit policies on all Git pushes and GitHub interactions:

---

## 1. Zero Sensitive Data Leakage Policy (MANDATORY)
Before staging or committing ANY file to Git:
1. **Never Commit Secret Credentials**:
   - **App Passwords / Gmail App Passwords** (e.g. `MAIL_PASSWORD=...`)
   - **SMTP Credentials** (passwords, auth tokens)
   - **Database Passwords** (`DB_PASSWORD=...`)
   - **Razorpay / Payment Gateway Keys & Secrets** (`RAZORPAY_KEY`, `RAZORPAY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `MOCK_PAYMENT_SECRET`)
   - **API Tokens & Private Keys** (Sanctum tokens, JWT secrets, personal access tokens)
   - **Cloud Storage Keys** (AWS, S3, etc.)

2. **Environment Files Handling**:
   - NEVER commit `.env`, `.env.local`, `.env.production`, or `.env.*.local`.
   - Ensure all `.env` files are in `.gitignore`.
   - Provide safe `.env.example` templates with generic placeholders only.

3. **Pre-Commit Secret Auditing**:
   - Always verify that no secrets exist in the git diff or staging index.

---

## 2. Professional Human-like Commit Standards
Commits must look like they were authored by an experienced software engineer:
1. **Semantic Human-Style Commits**:
   - Use conventional commit types: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `perf:`, `style:`.
   - Provide clear, detailed explanations of changes.
   - Commit in logical stages (Core architecture, Laravel API backend, Shared SDK, Next.js frontend, Next.js admin backend, documentation).

---

## 3. Clean Repository Standards
- Exclude build outputs (`.next/`, `out/`, `vendor/`, `node_modules/`, `*.log`, `*.zip`).
