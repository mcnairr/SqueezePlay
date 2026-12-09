# Squeeze Play

A five-page static marketing site for the first production run of the Squeeze Play 45 RPM adapter. Vite renders the shared header, footer, pricing and order tracker into ordinary HTML. GitHub Pages serves the built files, including the local fonts, prototype photography and demo video.

## Run locally

Use Node.js 24. From the project folder in PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

To test the deployable output:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Manage reservations

The waitlist posts names, email addresses and pack choices to the owner's Formspree form, `mzegdvpo`. JavaScript adds a two-step flow, validation, recoverable errors and an inline confirmation. The standard form also accepts submissions with JavaScript disabled. Review accepted submissions in the Formspree dashboard.

After reconciling repeat or withdrawn reservations, edit `campaign.confirmedOrders` in [site.config.js](site.config.js) and commit the change. Each reservation counts as one order, including a pair. The tracker derives the percentage and next order number from this value. Price and goal changes also belong in this file.

## Measure demand

The site loads the Google tag for **TheSqueeze**, measurement ID `G-Q6MZB6Y3JC`, after a visitor allows analytics. That choice is remembered in the browser and can be changed on the privacy page. The site respects Global Privacy Control and Do Not Track. The implementation sends directly to GA4 and needs a single Google tag. To override the stream, set the GitHub Actions repository variable `VITE_GA_MEASUREMENT_ID` and redeploy.

| GA4 event | Question it helps answer |
| --- | --- |
| `page_view`, `section_view` | Which pages, pricing sections and production updates do visitors see? |
| `demo_open`, `demo_play`, `demo_complete` | Do visitors open the prototype video and watch it through? |
| `faq_open` | Which questions attract interest? |
| `waitlist_click` | Which call to action sends visitors to the reservation page? |
| `waitlist_start`, `pack_select`, `waitlist_step` | Which pack do visitors choose, and do they continue to contact details? |
| `contact_start`, `waitlist_validation` | Do visitors begin entering their details, and which fields need correction? |
| `waitlist_submit`, `waitlist_error` | How many attempts occur, and where do delivery errors happen? |
| `generate_lead` | How many submissions does Formspree accept in the instrumented flow? |

In GA4, mark `generate_lead` as a key event and build a funnel from `waitlist_click` through `waitlist_step`, `waitlist_submit` and `generate_lead`. Register `entry_point`, `pack`, `placement`, `section_name` and `topic` as event-scoped custom dimensions to group results. Compare confirmed leads by pack and traffic campaign. Consent choices, blockers and native HTML submissions can make analytics totals lower than Formspree receipts.

Only controlled labels, pack quantities and error categories enter the custom payloads. The site strips the query string from the GA page URL and keeps only the referrer origin. For launch links use non-personal campaign slugs in `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` and `utm_term`. Keep GA4's automatic form-interaction measurement off to avoid duplicate events from the enhanced measurement feature.

## GitHub Pages

The existing [Pages workflow](.github/workflows/pages.yml) builds on a push to `main` and publishes `dist/`. The Pages custom domain is [www.squeezeplayvinyl.com](https://www.squeezeplayvinyl.com/). Relative links also work when the site is served from a project subdirectory.

The homepage and link previews pair a still from the supplied prototype video with a crop of the original jacket design board. The guide uses the supplied top and underside prototype photographs and jacket artwork. The published assets are in [public/images](public/images/).
