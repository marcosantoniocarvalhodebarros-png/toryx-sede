# Toryx Labs Codebase Analysis

## Project Overview
Multi-component software project "Toryx Labs" with three main products:
- **Toryx Browser**: Electron-based desktop browser with native AI
- **Toryx AI**: Web application with AI chat, image generation, voice features  
- **Toryx Site**: Official marketing website

## Technology Stack

### Toryx Browser
- **Framework**: Electron (Node.js + Chromium)
- **Build**: electron-builder with NSIS for Windows installer
- **Dependencies**: electron-updater, electron@^35.0.0, electron-builder@^25.1.8
- **Icon**: icon.ico (configured in package.json)

### Toryx AI
- **Framework**: Node.js + Express
- **AI Services**: Gemini API, Cloudflare AI (Flux-1 Schnell)
- **Backend**: Supabase (auth + database)
- **Payments**: Mercado Pago Pix integration
- **Dependencies**: express, dotenv, jimp

### Toryx Site
- **Framework**: Plain HTML5/CSS3 (no JavaScript framework)
- **Design**: Dark mode, responsive layout

## Authentication System

### Toryx AI Authentication (`toryx-ai/montar.js`)
- Supabase-based auth flow
- `sb.auth.signUp({email, password})` - account creation
- `sb.auth.signInWithPassword({email, password})` - login
- `sb.auth.signOut()` - logout
- `sb.auth.onAuthStateChange` - auth state listener
- VIP founder emails: `inaciocarvalhodebarros@gmail.com`, `marcosantoniocarvalhodebarros@gmail.com`

### Toryx Browser Authentication (`toryx-browser/browser.html`)
- Account pill with user status display
- `localStorage.getItem("tx_mail_user")` for account tracking
- Menu integration with Toryx Mail feature

## Pricing/Plans

### Toryx AI Plans (from `montar.js`)
- **Semanal (Weekly)**: R$ 10,00 - 7 days
- **Mensal (Monthly)**: R$ 30,00 - 30 days
- **Anual (Annual)**: R$ 50,00 - 365 days
- **VIP/Founder**: Special access for founder accounts

### Payment Flow
1. User selects plan → generates Pix QR code
2. Payment processed via Mercado Pago API
3. Server verifies payment status
4. On approval: `ativarProLocal()` enables Toryx Pro features
5. Features unlocked: unlimited use, fast image generation

### Site References
- `toryx-site/index.html` mentions "plano Toryx Pro" in terms of use
- Download section promotes Toryx Browser 2.0.3

## Key Configuration Files

| File | Purpose |
|------|---------|
| `toryx-ai/.env` | `GEMINI_API_KEY` for AI generation |
| `toryx-browser/package.json` | Electron build config, NSIS settings |
| `toryx-ai/package.json` | Node dependencies |
| `.github/workflows/sede.yml` | GitHub Actions - runs every 5 min |
| `deploy-github.mjs` | Auto-deploy script for all projects |
| `VISAO_CEO.md` | Business vision and rules |
| `AGENTS.md` | Agent coordination rules |
| `SUPERVISOR.md` | Bulletin report format |

## Recent Activity (from DIARIO_DA_SEDE.md)
- Browser v2.0.3: Resources updated with app.asar and elevate.exe
- AI v1.0.0: Operational with login/auth flow
- Site: Version 2.0.3 linked to browser download
- All projects stable, no critical alerts
- Automatic GitHub deployments active for all three projects