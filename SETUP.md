# Hosting behind a Fading West sign-in

The calendar shows drafts, unapproved photos and internal notes, so it should only open for people
with a Fading West email. GitHub Pages can't require a sign-in on this plan, so the site is served by
**Cloudflare Pages** (free) with **Cloudflare Access** (free for up to 50 people) in front of it.
Cloudflare deploys straight from this repo, so pushing to `main` still updates the site.

Cloudflare's screens change from time to time, so a label below may read a little differently.

## 1. Make the repo private

GitHub › this repo › **Settings › General › Danger Zone › Change visibility › Private**.
On a free GitHub account this also turns off GitHub Pages, which is what we want: the public
`github.io` address stops working.

## 2. Create the Cloudflare Pages site

1. Sign up or sign in at dash.cloudflare.com with your work email.
2. **Workers & Pages › Create › Pages › Connect to Git.** Authorize GitHub and choose
   `tbfw2026/2027-FadingWest-SocialCalendar`.
3. Settings: production branch `main`, framework preset **None**, build command **empty**,
   build output directory **/**.
4. **Save and Deploy.** The site gets an address like `fw-social-2027.pages.dev`.

## 3. Require a Fading West sign-in

1. In the Cloudflare dashboard open **Zero Trust**. The first time, pick a team name and the
   **Free** plan (Cloudflare may ask for a card even on the free plan).
2. **Access › Applications › Add an application › Self-hosted.**
3. Name: `2027 Social Calendar`. Add two public hostnames: `fw-social-2027.pages.dev` and
   `*.fw-social-2027.pages.dev` (the second covers preview builds). Use your real Pages address.
4. Add a policy: action **Allow**, include **Emails ending in** `@fadingwest.com`.
5. Login method: **One-time PIN** works with no IT setup (people get a code by email). Your IT
   admin can add **Microsoft Entra ID** later so people sign in with their Microsoft account.
6. Save. Open the site in a private window to confirm it asks for a sign-in.

## 4. Share it

Send the team the `pages.dev` link. Anyone with a `@fadingwest.com` email can open it; nobody else can.

## Feedback in Teams

Each post's **Feedback in Teams** button copies the post's link and opens the channel set in
`data/posts.json` (`feedback.url`), currently Marketing › General. Reviewers need to be members of
that team. A dedicated **Social Review** channel keeps feedback in one place: create it in Teams,
copy its link (… › Get link to channel) and swap it into `feedback.url`.
