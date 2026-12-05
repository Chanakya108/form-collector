# What the website does, and how to use it

The site has two parts:

- **The website**, for everyone: people register and get the group link, and see upcoming events and new launches.
- **The admin area** at `/admin`, for the Xavi AI Tech team only: see registrations, and manage everything shown on the website.

---

## Part 1: The website (visitors)

### Language

At the top right there is an **English | ಕನ್ನಡ** switch. It changes every label, button and message on the website, and the browser remembers the choice for the next visit.

These stay as they were typed, whichever language is chosen:

- Text the admin types (event titles, descriptions, launch names, the group message), so type it in the language you want people to read.
- State, district and taluka names, which are in English as in the Government's official list.

### Registering

The form asks for:

| Field | Required? | Notes |
| --- | --- | --- |
| Full name | Yes | Any language or script works. |
| Mobile number | Yes | 10-digit Indian mobile (starts with 6, 7, 8 or 9). People can type or paste `+91 98450 12345` or `098450…`; the website cleans it up. |
| Email | No | Checked only if filled in. |
| House, street or village | Yes | |
| State → District → Taluka/Tehsil | Yes | Dropdowns covering all of India. Pick a state and its districts appear; pick a district and its talukas appear. |
| Photo | No | Big phone photos are shrunk automatically before upload, so they work on slow connections. |

If something is missing or wrong, the website shows a message under that field and jumps to the first problem.

### After registering

The form is replaced by:

1. **"You're in, {name}"**, the confirmation.
2. **The group card**: a big **Join on WhatsApp / Telegram** button and the **QR code**, set by the admin (see Part 2). On a phone the button comes first, since people are already on their phone. The QR code is for joining from a different phone.
3. **Register someone else**, which gives an empty form again, handy at events.

If the admin hasn't set a group link yet, the card says *"The group link will be shared here soon."*

**The same mobile number registers again:** the old entry is **updated**, not duplicated. This means one entry per mobile number: if two family members share a phone, the second registration replaces the first.

### Upcoming events

- The **featured** event gets a big card. If none is featured, the soonest event gets it.
- The other events show as cards below it, soonest first.
- Each event has **Add to calendar** (Google Calendar) and **Get directions** (Google Maps, from the place typed in). Online events have no directions button.
- A countdown shows **TODAY**, **TOMORROW** or **5 DAYS TO GO**.
- **Events disappear from the website by themselves** the day after their date (India time). Nothing needs deleting in a hurry.
- The next event also appears as a small card next to the form at the top of the page.

### New launches (books, magazines, articles)

- The **spotlight** launch gets a big card. If none is chosen, the newest one gets it.
- The rest sit **on the shelf**, with filters: All / Books / Magazines / Articles.
- A launch with a future date shows **SOON**; with today's date or earlier, **OUT NOW**.
- **Read more** appears only if a link was added.
- Launches do **not** disappear by themselves. Delete them when you no longer want them shown.

### Footer

The footer has a "Register now" button, links to the sections, contact details, social links and a small **Admin login** link.

Contact details and social links are hidden until they are filled in, in `src/app/site-config.ts` (a developer change, then deploy).

---

## Part 2: The admin area

Go to **`/admin`** on the website (or click **Admin login** in the footer) and enter the password. You stay logged in for **7 days** on that browser. **Log out** is at the bottom of the left menu.

There is one password for the whole team. The person who hosts the site sets and changes it (see [DEPLOY.md](DEPLOY.md), "Changing the admin password"). Changing it logs everyone out.

### Registrations

Everyone who signed up.

- **Numbers at the top:** total sign-ups, sign-ups in the last 7 days, how many districts, and how many added a photo.
- **By district:** one tile per district with its count. Tap a tile to see only that district's people; tap it again to undo.
- **Search** by name, phone number or email.
- **Filter** by **State → District → Taluka**. Each list only shows places people have actually registered from.
- **Sort** by newest, oldest, name, district or taluka. You can also click the NAME, TALUKA, DISTRICT or JOINED column headings.
- **Group by** district or taluka, which shows people in sections with a count for each.
- **Photo:** click a person's photo to open it full size. Visitor photos are private: only a logged-in admin can see them.
- **Call:** click a phone number to call it from a phone.
- **Delete:** click the bin icon, then confirm. The person's photo is deleted too. This cannot be undone.
- **Export to Excel (CSV)** downloads **exactly what you are looking at**. For example, filter to one taluka and export to get a list for that taluka. Kannada and other scripts open correctly in Excel.

### Events & launches

Two tabs: **Upcoming events** and **Launches**.

**To add:** click **Add event** / **Add launch**, fill in the details, then click **Add event** / **Add launch** at the bottom. It is **not saved until you click that button**. Once saved, it is live on the website straight away.

**To edit:** click **Edit** next to an item, change things, then click **Save changes**. If you move away with unsaved changes, it asks first.

**To delete:** click the bin icon and confirm. Its image is deleted too. There is no archive; deleted means gone.

| Event fields | Launch fields |
| --- | --- |
| Title (required) | Title (required) |
| Date (required) | Kind: Book / Magazine / Article |
| Time (free text, e.g. *10:00 AM – 1:00 PM*) | Launch date (optional) |
| Place (free text, used for Google Maps directions) | Author or issue (e.g. *by Asha Rao* / *Issue 02*) |
| Type: Workshop / Meetup / Online / Showcase / Launch | Read or buy link (optional, must start with `https://`) |
| Short description | Short description |
| Photo (optional) | Cover image (optional) |
| **Feature on homepage** switch | **Spotlight this launch** switch |

Good to know:

- **No image?** The website draws a cover in the brand colours with the date or title. It still looks finished.
- **Only one featured event and one spotlight launch.** Turning it on for one item turns it off for the previous one.
- **Past events** stay in the admin list, marked **DATE PASSED · HIDDEN FROM WEBSITE**, so you can delete them when convenient.
- Images can be JPG, PNG or WebP. Big ones are shrunk automatically.

### Group link & QR

This is what people see **right after they register**.

1. **Which app:** WhatsApp, Telegram, or **Both** (shows two buttons).
2. **Group name:** shown on the card.
3. **Invite link(s):** paste the link from the app, then click **Test** to check it opens the right group.
   - WhatsApp: open the group → **Invite via link** → **Copy link**.
   - Telegram: open the group → tap its name → **Invite link** → **Copy**.
4. **QR code:**
   - **Make it from the link** (recommended): the website draws the QR itself, so it always matches the link.
   - **Upload my own**: use the QR image from WhatsApp or Telegram. A screenshot works.
   - With **Both**, the QR opens the **WhatsApp** group.
5. **Message under the QR:** a short line shown under the card on computers (hidden on phones to keep it short). If you leave the built-in message, Kannada visitors see it in Kannada; a message you write is shown as typed.
6. Click **Publish to website**. The right side shows a **live preview** of what people will see.

**If you reset the WhatsApp invite link** (for example to stop old links working), paste the new link here and publish again, otherwise new registrations get a dead link.

---

## Limits and things the site does not do

- **Images:** up to 5 MB after automatic shrinking. Photos straight from a phone are fine.
- **Text lengths:** name 100 characters, street 200, event description 2,000.
- **One admin password** shared by the team. There are no separate user accounts.
- **Admin pages are in English only.** The public website is English and Kannada.
- **Not included:** PDF downloads, emails or SMS to people who register, an archive of old events, and online payments.

## Where things are stored

- Registrations, events, launches and group settings are in the **Cloudflare D1** database.
- Images are in **Cloudflare R2**. Event images, covers and the QR are public; visitor photos are admin-only.
- Backups: see [DEPLOY.md → Backups](DEPLOY.md#backups).
