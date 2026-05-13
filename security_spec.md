# Security Specification - StrataFlow AI

## Data Invariants
1. `Enquiry` documents must have a non-empty `content`, `subject`, and `clientEmail`.
2. `Enquiry` urgency must be one of ['low', 'medium', 'high', 'emergency'].
3. `Enquiry` status must be one of ['new', 'processing', 'resolved', 'archived'].
4. Only members of the `staff` collection can read or update enquiries.
5. Standard users (clients) can only `create` enquiries but cannot `read` or `list` them.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: Attempt to create an enquiry with a future timestamp or spoofed status.
2. **Privilege Escalation**: Attempt to read the `/enquiries` collection without being in the `staff` collection.
3. **Ghost Fields**: Adding `isApproved: true` to an enquiry.
4. **ID Poisoning**: Using a 2KB string as an enquiry ID.
5. **Schema Gap**: Sending `urgency: 'critically-urgent'` (invalid enum).
6. **Immutable Breach**: Attempting to change `clientEmail` after the enquiry is created.
7. **Mass Deletion**: Trying to delete the entire `/enquiries` collection.
8. **Staff Spoofing**: Attempting to create a document in `/staff` with your own UID and role: 'admin'.
9. **Query Scraping**: Attempting to `list` enquiries without a specific filter.
10. **Data Injection**: Sending a 2MB string in the `content` field.
11. **Action Bypass**: Updating `aiDraft` without being a staff member.
12. **Status Skipping**: Moving an enquiry from `new` to `resolved` without it ever being `processing` (if we enforce state transitions).

## Test Cases (Logic)
- `create` enquiry: ALLOW (Public)
- `read` enquiry (non-staff): REJECT
- `read` enquiry (staff): ALLOW
- `update` enquiry (non-staff): REJECT
- `update` status (staff): ALLOW
- `update` clientEmail (staff): REJECT (Immutable)
