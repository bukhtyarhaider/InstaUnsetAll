# Chrome Web Store submission checklist

For exact field values and checkbox selections, use `COPY_PASTE.md`.

## Before upload

- [ ] Confirm `manifest.json` version is higher than any version already uploaded for this item.
- [ ] Run `python3 chrome-web-store/build_assets.py`.
- [ ] Run `./chrome-web-store/build_package.sh`.
- [ ] Test the unpacked extension in a reviewer-owned Instagram account.
- [ ] Publish `PRIVACY.md` at the public privacy-policy URL used in the listing.

## Dashboard: Package

- [ ] Select **Add new item** and upload `chrome-web-store/Unsend-This-Chat-for-Instagram-v1.0.0.zip`.
- [ ] Resolve every dashboard package warning before submission.

## Dashboard: Store listing

- [ ] Paste the product details and detailed description from `LISTING.md`.
- [ ] Upload both 1280×800 screenshots from `chrome-web-store/assets/`.
- [ ] Upload `promo-small-440x280.png` as the required small promotional image.
- [ ] Optionally upload `promo-marquee-1400x560.png`.

## Dashboard: Privacy practices

- [ ] Paste the single-purpose statement from `LISTING.md`.
- [ ] Paste the `debugger` permission justification.
- [ ] Paste the Instagram host-access justification.
- [ ] Declare website content, personal communications, and usernames as locally handled user data.
- [ ] Confirm the data is not collected, transmitted, sold, shared, or used outside the disclosed purpose.
- [ ] Enter the public `PRIVACY.md` URL.

## Dashboard: Distribution and testing

- [ ] Select regions and initial visibility. **Unlisted** is recommended for the first review.
- [ ] Add the reviewer steps from `TEST_INSTRUCTIONS.md`.
- [ ] Save every tab, then submit the item for review.

The `debugger` permission is central to this extension and can trigger additional manual review. Do not remove or minimize its disclosure.
