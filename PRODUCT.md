# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners and marketing decision-makers of businesses in Uzbekistan: mostly local small and mid-sized businesses (retail, education, travel, real estate, fashion, personal services), and also larger established brands. They arrive from Instagram, YouTube, Telegram or search, often on a phone, and want to know quickly what The One does, whether it is credible, and how to reach a person.

## Product Purpose

Single-page website for The One, a digital marketing agency in Tashkent. It explains the services and turns visitors into leads. Success means more qualified conversations: a Telegram message (primary action) or a submitted contact form.

## Positioning

Everything in one place: website development, SEO, contextual advertising, marketing and content, and design come from one team, so the client has one contact instead of several contractors.

## Operating Context

- Primary contact: Telegram chat with the head of the agency, https://t.me/dauletbay_joldasbaev.
- Contact form posts to `api/submit-form.js` (Vercel function), which sends the lead to the agency's Telegram chat.
- Phones: +998 (91) 381-03-35, +998 (93) 489-73-93. Email: theonegroupuz@gmail.com.
- Channels: YouTube @theoneuz, Instagram theoneuz_group.

## Capabilities and Constraints

- Services, exact list (the form uses the same five): Веб-разработка, SEO-продвижение, Контекстная реклама (PPC), Маркетинг и контент, Дизайн.
- One static page, `public/index.html`, deployed on Vercel with the `api/` function. Styles are plain hand-written CSS (no Tailwind CDN, no build step).
- Languages: Russian, Uzbek and English are all required. Only Russian copy exists today; Uzbek and English text will come from the owner.
- The hardened form behaviour must keep working: name, phone (+998 and 9 digits) and service required; company, position and "how did you hear" optional; honeypot field; inline errors and status messages. `tests/submit-form.test.mjs` covers the backend.

## Brand Commitments

- The name is written "The One" in all copy.
- Logo files: `public/assets/logos/logo1.png` (white wordmark with mark), `logo.png` (black), `logo_w.png` (the "t/1" mark alone, transparent).
- Brand yellow #f5e41a (also used in the agency showreel); the owner asked for it to be more prominent.
- Voice: plain Russian, direct, no unbacked promises. No "guaranteed", no "best brands" or "industry leaders".

## Evidence on Hand

- Ten client logos (white on black squares) in `public/assets/logos/`: Hermose (client1), DollarsMarkets (client2), Grand Asia Travel & Consulting (client3), Yasmin Gift Shop (client4), Kafolat Visa (client5), Dietolog Tursunboeva (client6), Primus (client7), AN Accessories (client8), Caspian Coast (client9), Blok Repetitor (client10). All confirmed by the owner.
- Portrait of Dauletbay Joldasbaev, head of The One: `Basliq.JPG` and `Bas.jpg` (confirmed for use with name and role).
- Brand photo of The One business card held in a hand on a dark ground: `background.jpg`.
- Showreel `public/assets/videos/video.mp4` (33 MB, shows "THEONE MARKETING AGENCY").
- `111.jpg` is a phone screenshot of an older site version, not content.
- Absent, must not be invented: case studies, metrics, testimonials, pricing, team size, awards.

## Product Principles

1. One team, one contact: the page should make it obvious that the whole job is done by one team.
2. A person, one tap away: Telegram first, the form always close.
3. Show, don't promise: real clients, real work, real people; no guarantees or superlatives.
4. Local and multilingual: written for Uzbekistan and ready for Russian, Uzbek and English.

## Accessibility & Inclusion

WCAG AA contrast, phone-first layouts, keyboard and screen reader friendly controls (visible labels, inline errors, named icon buttons), established during the harden pass.
