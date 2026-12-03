# Place catalogue — editing guide

Open **https://trip.null.my/manage.html** to add, edit, hide or remove places using a form. The editor is free and needs no API key. It works on a local browser draft; it does not write directly to GitHub.

## Publish your changes

1. Open the editor and select a place, or click **Add a place**.
2. Fill in the details and click **Save to catalogue draft**. Repeat for other places.
3. Click **Download catalogue**. Keep the downloaded file named **places.json**. If your browser adds `(1)` to the name, rename the downloaded file back to `places.json`.
4. Open [the catalog folder upload page](https://github.com/my-ix/trip/upload/main/catalog), sign in to your GitHub account, and upload that file. It replaces `catalog/places.json`; do not upload it to the repository root.
5. Review the change, enter a short description such as “Update attraction fees”, and commit to `main`. GitHub Pages publishes the updated website after its deployment completes, usually within a few minutes. Refresh the website to see the result.

Anyone can view the public catalogue and use the editor for their own browser draft. Only repository owners/collaborators with write permission can publish changes. No passwords or GitHub tokens are stored in the website. The JSON file is public: use public venue information only.

## Fields

| Field | What to enter |
| --- | --- |
| Name, description | The place name and a useful short description. |
| Type | Food, Accommodation, Historical, Mall, Beach, Mountain, Nature, Attraction, Hangout, Other. |
| Address lines 1–2 | Building, street, locality, or named area. Mark walking routes and broad locations as an area. |
| Postal code | A five-digit Malaysian code, stored as text so a leading zero is preserved. Leave unknown codes blank. |
| City/town, district, state | Separate fields. State/territory is required; leave unconfirmed districts blank. |
| Show on website | Untick to hide a place without deleting its record. |
| Typical visit length | Minutes for sightseeing scheduling (15–480). Accommodation records appear under places to stay, outside timed activities. |
| Latitude, longitude | Optional decimal coordinates. Enter both or neither. Existing coordinates are planning estimates. Missing coordinates use an approximate state reference, with a planner notice. |
| Website, source links | Official public links when available. Source links let visitors check information themselves. |
| Last checked | The date you actually verified information. Blank means no verified date is claimed. |

The editor currently manages one primary type per place. The file format allows additional types; if editing the file directly, put the primary type first. An Accommodation type always keeps a record out of timed activities.

## Entrance fees and accommodation rates

Choose **Not confirmed**, **Free admission for everyone**, or **Add different rates**. Unknown is not the same as free. Every starter record is marked **Not confirmed**; no entrance prices were invented during migration.

For each rate, enter:

- A label, such as “Adult admission” or “Senior concession”.
- Visitor group: all visitors, local/Malaysian, or foreigner.
- Optional minimum and maximum age, inclusive. Leave either blank for an open-ended range.
- Amount in MYR; enter `0` for a free rate within a mixed price list.
- Unit: per person, per night, per room/night, per group, per vehicle or per entry.
- Conditions, such as MyKad requirements, weekend surcharges or advance booking.

Use the overall fee notes for exceptions and restrictions. Add an official fee source link and fee verification date. Rates are displayed as information; the planner does not calculate ticket eligibility or a total trip budget. For accommodation, list a published room/night rate only when you have a source, and explain seasonal conditions. Listings do not check availability or make bookings.

See [example-place.json](example-place.json) for a clearly fictional, hidden record with local/foreign and child/adult/senior rates. It is an example, not part of the live directory.

## Drafts, backups and removals

The editor keeps saved records in this browser's local storage. Unsaved form fields are not part of the saved draft. Download regular backups; clearing browser data or using another device will not carry your unpublished draft over.

**Remove place** deletes a record from the draft, with an Undo option for the latest removal. Hiding a place is useful for temporary closures. Nothing changes on the live site until you upload and commit the catalogue.

GitHub records published changes, so you can restore an earlier `places.json` through its file history. Keep place IDs stable when updating a record; the editor generates a unique ID for new places. Do not recycle a removed ID for a different venue.

The editor checks whether the published catalogue changed while you were editing. If it detects a newer version, it downloads a draft backup instead of a publish-ready file. [Download the current published catalogue](https://trip.null.my/catalog/places.json), import it into the editor and merge your changes. Importing replaces the current browser draft, so download a backup first.

## Repository files

`places.json` is the single source for place details, addresses and fees. `places.schema.json` documents the structure. `../catalogue.mjs` validates it; `../catalogue-tests.mjs` tests validation and catalogue behaviour. Run `node catalogue-tests.mjs` and `node tests.mjs` from the repository root when editing files directly.

The planner reads the catalogue at page load; GitHub commits automatically publish static changes. The AI service reads the published catalogue too, so adding or removing a place does not require a separate AI deployment. Basic planning always works when AI is unavailable.

There is no paid database, paid map API, billing account or new subscription for this catalogue.
