# Fix Index.html UI

The mobile navigation menu on the ClassDesk landing page had two visible problems that made it look broken on phones and tablets.

First, tapping the hamburger icon didn't open a proper dropdown — it inserted the menu into the normal page flow, which shoved the entire hero section (logo, headline, and call-to-action buttons) downward. This created a jarring layout jump every time the menu was opened or closed, since users expect a mobile nav to appear as an overlay on top of the page rather than displacing everything below it. There was already a leftover media-query rule for landscape orientation that assumed the menu behaved as an overlay, which was a strong sign this was an oversight rather than the intended design.

Second, the links inside that mobile menu (Plans, Features, Contact, Open app) were missing their color and underline styling, so they rendered in the browser's default blue, underlined link style instead of matching the site's navy-and-gold theme used everywhere else on the page.

While verifying the fix across mobile, tablet, and desktop screen sizes, the same missing-style issue was found in the footer, where "Control panel" and "Registration" links also showed up as default blue underlined text instead of the site's gold accent color.

All three issues are now fixed: the mobile menu opens as a floating panel below the header without moving any other content, and every link on the page consistently uses the site's intended color scheme. The fix was verified visually at mobile (390px), tablet (800px), and desktop (1440px) widths, with the menu open and closed, and no console errors were introduced.
