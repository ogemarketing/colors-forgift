# Expand the Colors hero and social publishing

## What will change

- Add the uploaded sixth video to the homepage showcase.
- Make all six video cards the same larger size and crop, while keeping the current cream editorial style.
- Refine the motion into a balanced six-card orbit: stronger depth, alternating tilt, smooth scroll progression, gentle idle drift, and mobile-safe stacking.
- Keep videos muted and optimized so only nearby cards play.

## Manual Instagram publishing

- Add an email/password admin sign-in page.
- Turn the existing admin area into a protected manager with a clear Instagram posts tab.
- Add a simple form for image upload, Instagram link, caption, date, category, and draft/published status.
- Show existing posts with edit, publish/unpublish, and delete actions.
- Store posts and uploaded images in Lovable Cloud so updates appear across devices in the existing Instagram grid.
- Keep the public feed limited to published posts and preserve admin-only write access.
- Keep the existing browser-local product editor unchanged except for placing it beside the new Instagram manager.

## Pinterest inspiration section

- Add a new section immediately before the Instagram section.
- Use an editorial inspiration-board layout built from existing Colors product imagery, with direct Pinterest discovery links.
- Add bilingual search suggestions for:
  - Polymer clay designs
  - Keychain ideas
  - Tote bag designs
  - Pillow designs
- Open each suggestion as a Pinterest search in a new tab.

## Verification

- Confirm the sixth video loads and all six cards remain equal on desktop and mobile.
- Test sign-in, image upload, draft creation, publishing, editing, unpublishing, and deletion.
- Confirm published posts appear in the public Instagram grid and drafts do not.
- Check Pinterest links, reduced-motion behavior, and responsive layouts.

## Technical details

- The uploaded MP4 will be stored through Lovable Assets and referenced by an asset pointer.
- Admin actions will use authenticated server functions and existing row-level access rules; no private credential is exposed in the browser.
- The Pinterest section will use Pinterest search URLs rather than scraping or requiring Pinterest credentials.
