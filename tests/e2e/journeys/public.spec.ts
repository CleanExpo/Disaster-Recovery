// J1 lodge a claim, J2 track it, J3 contact form, J4 book a visit (UNI-4216). Each test is one matrix cell.
import type { Page } from '@playwright/test';

import {
  countPosts,
  evidence,
  expect,
  noSidewaysScroll,
  onlyThisMachine,
  pressTwiceAtOnce,
  ready,
  replyFrom,
  seenWithoutScrolling,
  SERVER_WORDS,
  test,
  unreadable,
} from './helpers';

const DAMAGE = 'Burst pipe under the kitchen sink. Water through two rooms.';

async function choose(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

async function openClaim(page: Page) {
  await page.goto('/claim');
  await expect(page.getByLabel('Full Name *')).toBeVisible();
  await ready(page.getByLabel('Full Name *'));
}

async function fillClaimDetails(page: Page, email: string) {
  await page.getByLabel('Full Name *').fill("Sam O'Brien");
  await page.getByLabel('Phone Number *').fill('0400 123 456');
  await page.getByLabel('Email Address *').fill(email);
  await page.getByLabel('Property Address *').fill('12 Example Street');
  await page.getByLabel('Suburb *').fill('Paddington');
  await choose(page, 'State', 'QLD');
  await page.getByLabel('Postcode *').fill('4064');
  await choose(page, 'Property type', 'House');
  await page.getByLabel('Water/Flood Damage').check();
  await page.getByLabel(/Date Damage Occurred/).fill('2026-12-19');
  await choose(page, 'Urgency level', 'Urgent - Within 24 hours');
  await page.getByLabel('Describe the Damage *').fill(DAMAGE);
  await page.getByLabel('Standing water').check();
}

async function toFinalReview(page: Page) {
  await page.getByRole('button', { name: 'Next Step' }).click();
  await page.getByLabel('I have insurance coverage for this damage').check();
  await page.getByLabel('Insurance Company').fill('Example Insurance');
  await page.getByLabel('Excess Amount').fill('750');
  await page.getByRole('button', { name: 'Next Step' }).click();
  await page.locator('#authorizePropertyAccess').check();
  await page
    .getByRole('checkbox', { name: /privacy|collect/i })
    .first()
    .check();
  await page.locator('#understandPlatformRole').check();
  await page.locator('#acceptContractorCommunication').check();
  await page.locator('#agreeToTerms').check();
  await page.getByRole('button', { name: 'Proceed to Final Review' }).click();
  await page.locator('#calloutFeeAcknowledged').check();
}

test('J1 homeowner happy: a claim is saved once, with every answer, and confirmed', async ({
  page,
  db,
  mailbox,
  unique,
}, info) => {
  const email = `j1-${unique}@example.test`;
  await openClaim(page);
  await fillClaimDetails(page, email);
  await noSidewaysScroll(page);
  await toFinalReview(page);
  await pressTwiceAtOnce(page.getByRole('button', { name: 'Submit Claim' }));
  await seenWithoutScrolling(page.getByText('Claim submitted successfully'));
  await evidence(page, `J1-homeowner-${info.project.name}-happy`);

  const rows = await db.rows('Enquiry', 'email', email);
  expect(rows, 'one claim, however fast the button is pressed').toHaveLength(1);
  await expect(page.getByText(String(rows[0].id)).first()).toBeVisible();
  expect(await db.ledger(rows[0].id), 'the compliance ledger has it').toHaveLength(1);
  const { payload } = JSON.parse(String(rows[0].metadata));
  expect(payload).toMatchObject({
    fullName: "Sam O'Brien",
    phone: '0400 123 456',
    propertyAddress: '12 Example Street',
    damageDescription: DAMAGE,
    // Asked for on the form, so they have to reach the contractor.
    propertyType: 'house',
    damageDate: '2026-12-19',
    hazards: ['Standing water'],
    preferredContact: 'phone',
    hasInsurance: true,
    insuranceCompany: 'Example Insurance',
    excessAmount: '750',
    authorizePropertyAccess: true,
    authorizeInsuranceLiaison: false,
    privacyCollectionNotice: true,
    understandPlatformRole: true,
    acceptContractorCommunication: true,
    agreeToTerms: true,
  });
  expect((await mailbox.to(email)).length, 'the customer gets a copy').toBe(1);
  const toStaff = (await mailbox.to('claims-desk@example.test')).filter((m) =>
    m.html.includes(String(rows[0].id)),
  );
  expect(toStaff, 'someone at Disaster Recovery is told').toHaveLength(1);
});

test('J1 homeowner invalid: a bad answer is named in plain words and nothing is saved', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j1i-${unique}@example.test`;
  await openClaim(page);
  await fillClaimDetails(page, email);
  await page.getByLabel('Phone Number *').fill('12');
  await page.getByRole('button', { name: 'Next Step' }).click();
  const alert = page.getByRole('alert').filter({ hasText: /phone/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J1-homeowner-${info.project.name}-invalid`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await expect(page.getByLabel('Describe the Damage *')).toHaveValue(DAMAGE);
  expect(await db.rows('Enquiry', 'email', email)).toHaveLength(0);
});

test('J1 homeowner unexpected: an outage says so, keeps the answers and works on retry', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j1u-${unique}@example.test`;
  await openClaim(page);
  await fillClaimDetails(page, email);
  await toFinalReview(page);
  await db.fail(email);
  const failed = replyFrom(page, '/api/claims/submit');
  await page.getByRole('button', { name: 'Submit Claim' }).click();
  expect((await failed).status()).toBeGreaterThanOrEqual(500);
  const alert = page.getByRole('alert').filter({ hasText: /could not save your claim/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J1-homeowner-${info.project.name}-unexpected`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await db.heal(email);
  await page.getByRole('button', { name: 'Submit Claim' }).click();
  await expect(page.getByText('Claim submitted successfully')).toBeVisible();
  expect(await db.rows('Enquiry', 'email', email)).toHaveLength(1);
});

async function lodgeByApi(page: Page, email: string): Promise<string> {
  const res = await page.request.post('/api/claims/submit', {
    data: {
      fullName: "Sam O'Brien",
      phone: '0400 123 456',
      email,
      propertyAddress: '12 Example Street',
      suburb: 'Paddington',
      state: 'QLD',
      postcode: '4064',
      damageTypes: ['Water/Flood Damage'],
      damageDescription: DAMAGE,
      urgencyLevel: 'urgent',
      calloutFeeAcknowledged: true,
    },
  });
  expect(res.status()).toBe(201);
  return (await res.json()).claimId;
}

test('J2 homeowner happy: the tracking page shows the claim and only what has happened', async ({
  page,
  unique,
}, info) => {
  const id = await lodgeByApi(page, `j2-${unique}@example.test`);
  await page.goto(`/track/${id}`);
  await seenWithoutScrolling(page.getByRole('heading', { name: 'Track Your Claim' }));
  await expect(page.getByText(id)).toBeVisible();
  await expect(page.getByText(/Paddington QLD 4064/)).toBeVisible();
  await expect(page.getByLabel('Complete')).toHaveCount(1); // received; no contractor has been matched
  await noSidewaysScroll(page);
  await evidence(page, `J2-homeowner-${info.project.name}-happy`);
});

test('J2 homeowner invalid: an unknown claim number is explained with a way forward', async ({
  page,
  unique,
}, info) => {
  await page.goto(`/track/no-such-claim-${unique}`);
  await seenWithoutScrolling(page.getByRole('heading', { name: 'Claim not found' }));
  const panel = page.getByRole('heading', { name: 'Claim not found' }).locator('..');
  await seenWithoutScrolling(panel.getByRole('link', { name: 'Lodge a claim' }));
  await evidence(page, `J2-homeowner-${info.project.name}-invalid`);
});

test('J2 homeowner unexpected: a lost connection says so and works on retry', async ({
  page,
  unique,
}, info) => {
  const id = await lodgeByApi(page, `j2u-${unique}@example.test`);
  await page.route('**/api/claims/submit?id=*', (route) => route.abort());
  await page.goto(`/track/${id}`);
  await seenWithoutScrolling(page.getByRole('heading', { name: 'Unable to load claim' }));
  await evidence(page, `J2-homeowner-${info.project.name}-unexpected`);
  await page.unroute('**/api/claims/submit?id=*');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { name: 'Track Your Claim' })).toBeVisible();
});

test('J2 homeowner persistence: days later, on another device, the claim is still there', async ({
  page,
  browser,
  mailbox,
  unique,
}, info) => {
  const email = `j2p-${unique}@example.test`;
  const id = await lodgeByApi(page, email);
  await expect.poll(async () => (await mailbox.to(email)).length).toBe(1);
  expect((await mailbox.to(email))[0].html, 'the customer can find the number again').toContain(id);
  const elsewhere = await browser.newContext({
    ...info.project.use,
    baseURL: info.project.use.baseURL,
  });
  await onlyThisMachine(elsewhere);
  const later = await elsewhere.newPage();
  await later.goto(`/track/${id}`);
  await expect(later.getByText(id)).toBeVisible();
  await later.reload();
  await seenWithoutScrolling(later.getByRole('heading', { name: 'Track Your Claim' }));
  await expect(later.getByText(/Paddington QLD 4064/)).toBeVisible();
  await evidence(later, `J2-homeowner-${info.project.name}-persistence`);
  await elsewhere.close();
});

async function fillContact(page: Page, email: string, urgency = 'Quote Only') {
  await page.goto('/contact');
  const form = page.locator('form').filter({ has: page.locator('[name="message"]') });
  await ready(form);
  await form.locator('[name="name"]').fill("Sam O'Brien");
  await form.locator('[name="email"]').fill(email);
  await form.locator('[name="service"]').selectOption('Water Damage Restoration');
  await form.locator('[name="phone"]').fill('0400 123 456'); // the form's own example
  if (urgency) await form.getByRole('button', { name: urgency }).click();
  await form.locator('[name="message"]').fill(DAMAGE);
  return form;
}

test('J3 visitor happy: an enquiry is saved once, as written, and confirmed', async ({
  page,
  db,
  mailbox,
  unique,
}, info) => {
  const email = `j3-${unique}@example.test`;
  const form = await fillContact(page, email);
  await noSidewaysScroll(page);
  await pressTwiceAtOnce(form.getByRole('button', { name: 'Send Request' }));
  await seenWithoutScrolling(page.getByRole('heading', { name: 'Request Received!' }));
  await evidence(page, `J3-visitor-${info.project.name}-happy`);
  // The way back to the form was green on near-black, about 4.5 to 1 and hard to read at a glance (UNI-4226). Both words are
  // measured, so a button that is covered or off the screen fails too.
  const again = page.getByRole('button', { name: 'Submit Another Request' });
  await again.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect
    .poll(async () => {
      const read = (await unreadable(page, 99)).filter((w) => /: (Submit|Another)$/.test(w));
      return read.length === 2 && read.every((w) => parseFloat(w) >= 7) ? 'readable' : read.join();
    })
    .toBe('readable');
  const rows = await db.rows('Enquiry', 'email', email);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    name: "Sam O'Brien",
    phone: '0400 123 456',
    message: DAMAGE,
    source: 'contact_form',
  });
  expect(await db.ledger(rows[0].id), 'the compliance ledger has it').toHaveLength(1);
  const metadata = JSON.parse(String(rows[0].metadata));
  expect(metadata).toMatchObject({ service: 'water', urgency: 'quote' });
  expect(metadata.propertyType, 'never asked, so never invented').toBeUndefined();
  expect(metadata.hasInsurance, 'never asked, so never invented').toBeUndefined();
  await expect.poll(async () => (await mailbox.to(email)).length).toBe(1);
  // The team is told, without a place the customer never gave.
  const toTeam = (await mailbox.to('team@disasterrecovery.com.au')).filter((m) =>
    m.html.includes(email),
  );
  expect(toTeam).toHaveLength(1);
  expect(toTeam[0].html).not.toContain('QLD 4000');
});

test('J3 visitor invalid: a bad phone number is named in plain words and nothing is saved', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j3i-${unique}@example.test`;
  const form = await fillContact(page, email, '');
  await form.getByRole('button', { name: 'Send Request' }).click();
  await seenWithoutScrolling(page.getByRole('alert').filter({ hasText: /how urgent/i }));
  await form.getByRole('button', { name: 'Quote Only' }).click();
  await form.locator('[name="phone"]').fill('12');
  await form.getByRole('button', { name: 'Send Request' }).click();
  const alert = page.getByRole('alert').filter({ hasText: /phone/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J3-visitor-${info.project.name}-invalid`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await expect(form.locator('[name="message"]')).toHaveValue(DAMAGE);
  expect(await db.rows('Enquiry', 'email', email)).toHaveLength(0);
});

test('J3 visitor unexpected: an outage says so, keeps the answers and works on retry', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j3u-${unique}@example.test`;
  const form = await fillContact(page, email);
  await db.fail(email);
  const failed = replyFrom(page, '/api/contact/submit');
  await form.getByRole('button', { name: 'Send Request' }).click();
  expect((await failed).status()).toBeGreaterThanOrEqual(500);
  const alert = page
    .getByRole('alert')
    .filter({ hasText: /not (been )?s(aved|ent)|could not (save|send)/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J3-visitor-${info.project.name}-unexpected`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await db.heal(email);
  await form.getByRole('button', { name: 'Send Request' }).click();
  await expect(page.getByRole('heading', { name: 'Request Received!' })).toBeVisible();
  expect(await db.rows('Enquiry', 'email', email)).toHaveLength(1);
});

async function fillBooking(
  page: Page,
  email: string,
  phone = '0400 123 456',
  place = { suburb: 'Paddington', state: 'QLD', postcode: '4064', clock: '' },
) {
  await page.goto('/schedule');
  const water = page.getByRole('button', { name: 'Water Damage' });
  await ready(water);
  await water.click();
  await page.getByRole('button', { name: 'Urgent' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page
    .getByRole('button', { name: /^(Mon|Tue|Wed|Thu|Fri)/ })
    .nth(3)
    .click();
  await page.getByRole('button', { name: '09:00' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator('[name="name"]').fill("Sam O'Brien");
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="phone"]').fill(phone);
  await page.locator('[name="address"]').fill('12 Example Street');
  await page.locator('[name="suburb"]').fill(place.suburb);
  await page.locator('[name="state"]').selectOption(place.state);
  await page.locator('[name="postcode"]').fill(place.postcode);
  if (place.clock) {
    await page.getByRole('button', { name: 'Next' }).click();
    await seenWithoutScrolling(page.getByText('Please fill in all required fields'));
    await page.getByLabel('Which clock does the property use?').selectOption(place.clock);
  }
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator('textarea[name="description"]').fill(DAMAGE);
}

test('J4 visitor happy: a booking is saved once, as written, and confirmed', async ({
  page,
  db,
  mailbox,
  unique,
}, info) => {
  const email = `j4-${unique}@example.test`;
  await fillBooking(page, email);
  await noSidewaysScroll(page);
  await pressTwiceAtOnce(page.getByRole('button', { name: 'Request Booking' }));
  await seenWithoutScrolling(page.getByRole('heading', { name: /booking (request )?received/i }));
  await evidence(page, `J4-visitor-${info.project.name}-happy`);
  const rows = await db.rows('Booking', 'clientId', email);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    streetAddress: '12 Example Street',
    serviceSuburb: 'Paddington',
    serviceState: 'QLD',
    servicePostcode: '4064',
    emergencyResponseLevel: 'URGENT',
    status: 'PENDING',
  });
  expect(await db.ledger(rows[0].id), 'the compliance ledger has it').toHaveLength(1);
  expect(String(rows[0].description)).toContain("Sam O'Brien");
  expect(String(rows[0].description)).toContain(DAMAGE);
  await expect.poll(async () => (await mailbox.to(email)).length).toBe(1);

  // Broken Hill keeps South Australian time: 9am there is half an hour after 9am in Sydney.
  const west = `j4w-${unique}@example.test`;
  await fillBooking(page, west, undefined, {
    suburb: 'Broken Hill',
    state: 'NSW',
    postcode: '2880',
    clock: 'Broken Hill time',
  });
  await page.getByRole('button', { name: 'Request Booking' }).click();
  await expect(page.getByRole('heading', { name: /booking (request )?received/i })).toBeVisible();
  const [booked] = await db.rows('Booking', 'clientId', west);
  expect(String(booked.description)).toContain('09:00 local time (Broken Hill time)');
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Australia/Broken_Hill',
    timeStyle: 'short',
  });
  const [{ at }] = await db.storedAsUtc('Booking', 'scheduledDate', 'clientId', west);
  expect(clock.format(new Date(String(at)))).toBe('09:00');
});

test('J4 visitor invalid: a bad phone number is named in plain words and nothing is saved', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j4i-${unique}@example.test`;
  const posts = countPosts(page, '/api/bookings/create');
  await page.goto('/schedule');
  await ready(page.getByRole('button', { name: 'Next' }));
  await page.getByRole('button', { name: 'Next' }).click();
  await seenWithoutScrolling(page.getByText('Please fill in all required fields'));
  expect(posts()).toBe(0);
  await fillBooking(page, email, '12');
  await page.getByRole('button', { name: 'Request Booking' }).click();
  const alert = page.getByRole('alert').filter({ hasText: /phone/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J4-visitor-${info.project.name}-invalid`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  expect(await db.rows('Booking', 'clientId', email)).toHaveLength(0);
});

test('J4 visitor unexpected: an outage says so, keeps the answers and works on retry', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j4u-${unique}@example.test`;
  await fillBooking(page, email);
  await db.fail(email);
  const failed = replyFrom(page, '/api/bookings/create');
  await page.getByRole('button', { name: 'Request Booking' }).click();
  expect((await failed).status()).toBeGreaterThanOrEqual(500);
  const alert = page
    .getByRole('alert')
    .filter({ hasText: /not (been )?s(aved|ent)|could not (save|send)/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J4-visitor-${info.project.name}-unexpected`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await expect(page.locator('textarea[name="description"]')).toHaveValue(DAMAGE);
  await db.heal(email);
  await page.getByRole('button', { name: 'Request Booking' }).click();
  await expect(page.getByRole('heading', { name: /booking (request )?received/i })).toBeVisible();
  expect(await db.rows('Booking', 'clientId', email)).toHaveLength(1);
});
