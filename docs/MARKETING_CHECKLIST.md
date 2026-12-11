# Marketing checklist: steps only you can do

The website side is built: service pages, Google profile data, a sharing image, a sitemap,
Search Console support and visitor statistics. These steps need your own accounts.
Do them **after** the new version is live, in this order.

## 1. Google Search Console (about 10 minutes)

1. Go to https://search.google.com/search-console, sign in, and choose **Add property → URL prefix**.
   Enter `https://ai-kalirasu-personal-website.vercel.app/`.
2. Choose the **HTML tag** method. Copy only the code inside `content="…"`.
3. In Vercel, open **Project → Settings → Environment Variables** and add
   `GOOGLE_SITE_VERIFICATION` = that code, for **Production**. Then **Redeploy**.
4. Back in Search Console, press **Verify**.
5. Open **Sitemaps** and submit `sitemap.xml`.
6. Open **URL inspection**, paste the home page address and press **Request indexing**. Repeat for
   each service page:
   - `/services/hospital-clinic-it-setup`
   - `/services/firewall-vpn`
   - `/services/nas-backup-disaster-recovery`
   - `/services/it-support-amc`
   - `/services/business-automation`
   - `/services/custom-software`
7. After 2–4 weeks, check **Performance** to see which searches show your site.

**Bing (5 minutes, optional).** At https://www.bing.com/webmasters choose **Import from Google
Search Console**. That covers Bing and DuckDuckGo too.

## 2. Visitor statistics (1 minute)

In Vercel, open **Project → Analytics → Enable**. The site already includes the code. It uses no
cookies, so no cookie banner is needed. You will see visits, top pages and the countries visitors
come from.

## 3. Google Business Profile for LevelUp Systems (biggest source of local clients)

1. Go to https://business.google.com, sign in, and add **LevelUp Systems**.
2. Category: **Computer consultant** or **IT services**. Set the service area to **Chennai** and
   nearby districts. You can hide your home address.
3. Add the six services with the same names as the website. Link each one to its service page.
4. Website: the site address. Phone and WhatsApp: +91 88701 46788.
5. Add real photos only, such as your portrait and work you are allowed to show. Avoid any client's
   patient data or private screens.
6. After each finished project, ask the client for a Google review. Reviews are what move you up in
   "near me" searches.

## 4. LinkedIn (needed for recruiters)

- Headline idea, using your own facts: *IT Manager | Healthcare IT, 14-branch hospital network |
  Sophos, VPN, Synology NAS, HMS | Founder, LevelUp Systems | Chennai*.
- Under **Featured**, add the website link and your resume PDF.
- Under **Contact info**, put the website address.
- **Send me your LinkedIn address.** I will add it to the site's Google profile data (`sameAs`) so
  Google connects the two.
- Post a short update when the new site is live. The sharing image appears automatically.

## 5. WhatsApp Business

- Business profile: description from the site tagline, plus the website address.
- **Catalogue:** add the six services, each with its service page link.
- Quick replies: save one per service, using the website's "I need help with: …" wording.

## 6. Later, optional, with a real effect on search

- **Own domain.** A `.vercel.app` address ranks lower and looks less professional than your own
  domain. Options are a domain such as `kalirasu.in` or a subdomain of `levelupsystems.in`. Vercel
  connects either in a few minutes. After switching, add the new address in Search Console.
- **Short case studies.** One page per real project you are allowed to describe: problem, what you
  did, result. Use only results you can stand behind. These pages bring the most enquiries.

## Social profiles (LinkedIn, Instagram, Facebook, YouTube)

The site shows an icon for each profile you set, in the contact footer. The links are also added to
Google's profile data (`sameAs`), and the AI chat can share them. Nothing shows until a link is set.

1. Vercel → your project → **Settings → Environment Variables → Add**.
2. Add any of these (type: Plain text, environment: Production), with the full profile link as the value:
   - `SOCIAL_LINKEDIN_URL`, for example `https://www.linkedin.com/in/your-name`
   - `SOCIAL_INSTAGRAM_URL`
   - `SOCIAL_FACEBOOK_URL`
   - `SOCIAL_YOUTUBE_URL`, for example `https://www.youtube.com/@your-channel`
3. **Deployments → latest → ⋯ → Redeploy.** The links appear after the redeploy finishes.

A link that doesn't point to that platform's own site (for example a typo or another domain) is
ignored, so it can never send visitors to the wrong place.
