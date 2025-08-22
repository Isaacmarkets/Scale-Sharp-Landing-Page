```markdown
# Scale Sharp — Static Landing + Calendly-connected Contact Form

This repo contains the Scale Sharp static landing page and a protected contact form that opens Calendly for scheduling.

What this package does
- Static landing page (index.html) with hero, video, and a "Book a call" CTA.
- Protected contact form (contact.html) reachable via the homepage CTA (contact.html?access=1) or a short-lived localStorage token.
- Contact form collects: Full Name, Preferred Email, Business model, and a short notes field.
- On valid submit the contact page opens your Calendly scheduling link in a new tab and pre-fills name & email where supported.
- Full-page animated starfield background on both pages.

How to edit
- To change the Calendly link, edit contact.html and update the scheduleLinkBase variable.
- To change the VSL, replace the iframe src in index.html.

Deployment
- Upload these files to your hosting (GitHub Pages, Netlify, Vercel) or create a new GitHub repository and push the files.
- For GitHub Pages: create a repo (e.g., scalesharp-landing), push these files to the main branch, then enable Pages in repository settings (choose branch main / root).

Notes
- Contact page protection is client-side only (query param + localStorage). It prevents casual discovery but is not a secure server-side gate.
- If you want form responses saved server-side (so you have a record regardless of Calendly booking), I can add a serverless endpoint to accept the application before redirecting to Calendly.
```
