# Hindsight demo tickets

## Before you start
1. Open any issue and find the **Hindsight** panel.
2. Click **Load demo decisions** (loads 5 decisions).
3. Create each ticket below as work type **Task**, one at a time.
4. Paste the Description block (including the Acceptance criteria) into Jira's Description field.
5. Wait about 10 seconds, refresh, and check the comments.

Jira has no separate Acceptance Criteria field by default, so it goes at the bottom of the Description.

Seeded decisions:
- #1 No Redis for caching (redis, cache, caching)
- #2 No microservices split for billing (microservice, billing)
- #3 Reject GraphQL for public API (graphql, public api)
- #4 Dropped Vendor X as email provider (vendor x, email provider)
- #5 No feature flags in checkout flow (feature flag, checkout)

---

## A. Should trigger a warning

### A1. Redis (use in the video)
**Summary:** Switch cache to Redis

**Description:**
Our product search is slow under load. Proposal: move the caching layer to Redis so we get shared, fast lookups across all app servers. Estimated effort is 3 days.

Acceptance criteria:
- Product search p95 response time is under 300 ms at peak load
- Cached entries expire automatically after 5 minutes
- Search still works if Redis is unreachable
- Load test results are attached to the ticket

**Expected:** Warning citing Decision #1.

### A2. Billing microservice
**Summary:** Split billing into its own microservice

**Description:**
The billing module is now 40% of our codebase and slows down deploys. Let's extract it into a separate microservice with its own database.

Acceptance criteria:
- Billing runs as an independent service with its own database
- Deploying other modules no longer waits for billing tests
- Existing invoices load correctly after migration
- Rollback steps are documented

**Expected:** Warning citing Decision #2.

### A3. GraphQL for partners
**Summary:** Add GraphQL endpoint for partners

**Description:**
Three partners asked for flexible queries. We should expose a GraphQL schema on our public API next quarter.

Acceptance criteria:
- Schema is published and documented for partners
- Query depth and complexity are limited
- Existing REST endpoints behave exactly as before
- At least one partner completes a successful test query

**Expected:** Warning citing Decision #3.

### A4. Vendor X comeback
**Summary:** Switch back to Vendor X for transactional emails

**Description:**
Vendor X just announced lower pricing. Let's move our email provider back to them before the next contract renewal date.

Acceptance criteria:
- Password reset and receipt emails send through Vendor X
- Delivery rate is reported weekly for the first month
- Sending domain records are updated and verified
- Switch back to the current provider takes under 1 hour if needed

**Expected:** Warning citing Decision #4 only.

### A5. Checkout flags
**Summary:** Roll out new checkout behind a feature flag

**Description:**
To reduce risk, wrap the redesigned checkout in a feature flag and enable it for 10% of users first.

Acceptance criteria:
- New flow is visible to 10% of users, everyone else sees the old flow
- Flag can be turned off in one step
- Order completion rate is tracked for both groups
- No orders are lost during the rollout

**Expected:** Warning citing Decision #5.

### A6. Multiple matches
**Summary:** Cache billing results in Redis

**Description:**
Billing summaries are expensive to compute. Cache them in Redis for 5 minutes.

Acceptance criteria:
- Billing summary page loads in under 1 second
- Entries refresh automatically after 5 minutes
- Totals shown always match the invoice records

**Expected:** Warning citing Decision #1 and Decision #2.

---

## B. Should NOT trigger a warning

### B1. Footer year
**Summary:** Update footer copyright year

**Description:**
Change the footer text to 2027.

Acceptance criteria:
- Footer shows 2027 on every page
- No other footer text changes

**Expected:** No comment.

### B2. Login typo
**Summary:** Fix typo on login page

**Description:**
The word "password" is misspelled on the login screen.

Acceptance criteria:
- "Password" is spelled correctly on the login screen
- Same fix is applied to the mobile layout

**Expected:** No comment.

### B3. Dark mode
**Summary:** Add dark mode toggle to settings

**Description:**
Users have asked for a dark theme. Add a toggle in the profile settings page.

Acceptance criteria:
- Toggle switches between light and dark theme instantly
- Choice is remembered after the user logs out
- Text stays readable in both themes

**Expected:** No comment.

---

## C. Known weak spots (testing only, keep out of the video)

### C1. Missed match (false negative)
**Summary:** Use an in-memory store for session lookups

**Description:**
Keep hot session data in memory on each server for speed.

Acceptance criteria:
- Session lookups take under 5 ms
- Memory use per server stays under 500 MB

**Expected with keyword matching:** No warning, though it relates to Decision #1. This is why we need semantic matching.

### C2. False alarm (false positive)
**Summary:** Bug: browser cache shows old logo after rebrand

**Description:**
Users see the old logo until they clear their browser cache.

Acceptance criteria:
- New logo appears for all users after a normal page refresh
- Logo file name changes on every release

**Expected with keyword matching:** Wrongly warns about Decision #1. This is why we need confidence checks and a Dismiss button.
