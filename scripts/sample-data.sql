-- Example content for trying the site on your own computer: `npm run db:sample`
-- Only used locally (the npm script passes --local). Never run it on the live database.
-- Each table is filled only if it is empty, so running it twice changes nothing.
-- Event dates are relative to today, so the events are always "upcoming".
-- Delete any of it from the admin area like normal content.

INSERT INTO events (title, date, time, place, type, description, featured)
SELECT * FROM (VALUES
  ('AI for Everyday Work — Hands-on Workshop', date('now', '+7 days'), '10:00 AM – 1:00 PM', 'Town Hall, Dharwad', 'Workshop',
   'Bring your phone or laptop. Learn to use AI tools for letters, reports and planning. Free for registered members.', 1),
  ('Community Meetup: Show What You Built', date('now', '+14 days'), '4:00 PM – 6:00 PM', 'Public Library Hall, Hubballi', 'Meetup',
   'Members share small projects they made with AI. Tea and snacks provided.', 0),
  ('ಕನ್ನಡದಲ್ಲಿ AI — ಆನ್‌ಲೈನ್ ಪರಿಚಯ', date('now', '+21 days'), '7:00 PM – 8:00 PM', 'Online (link shared in the group)', 'Online',
   'ಕನ್ನಡದಲ್ಲಿ AI ಉಪಕರಣಗಳನ್ನು ಹೇಗೆ ಬಳಸುವುದು ಎಂಬ ಸರಳ ಪರಿಚಯ.', 0)
) WHERE NOT EXISTS (SELECT 1 FROM events);

INSERT INTO launches (title, kind, date, author, link, description, spotlight)
SELECT * FROM (VALUES
  ('AI Made Simple', 'Book', date('now', '-10 days'), 'by the Xavi AI Tech team', 'https://example.com',
   'A beginner''s guide to using AI at home, at school and at work, with no technical words.', 1),
  ('Xavi Monthly — Issue 01', 'Magazine', date('now', '+20 days'), 'Issue 01', '',
   'Stories from the community, upcoming events and tips.', 0),
  ('5 Ways Farmers Can Use AI Today', 'Article', date('now', '-3 days'), 'by a community member', 'https://example.com',
   'Weather, crop prices and plant disease checks, all from a phone.', 0)
) WHERE NOT EXISTS (SELECT 1 FROM launches);

INSERT OR IGNORE INTO settings (key, value) VALUES ('group', json_object(
  'platform', 'WhatsApp',
  'groupName', 'Xavi AI Tech Community',
  'waLink', 'https://chat.whatsapp.com/example-invite-link',
  'tgLink', '',
  'qrMode', 'auto',
  'qrImageKey', NULL,
  'message', 'Scan with your phone camera — or, if you are on your phone already, just tap.'
));
