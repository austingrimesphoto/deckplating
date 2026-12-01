import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

const screenshotsDir = path.join('test-results', 'ui-screenshots');
const browserErrors = new WeakMap<Page, string[]>();
const appOrigin = 'http://127.0.0.1:4173';

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console.error: ${message.text()}`);
  });
  page.on('requestfailed', (request) => {
    const url = new URL(request.url());
    if (url.origin === appOrigin && url.pathname.startsWith('/api/')) {
      errors.push(`request failed: ${request.method()} ${url.pathname} (${request.failure()?.errorText ?? 'unknown error'})`);
    }
  });
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.origin === appOrigin && url.pathname.startsWith('/api/') && response.status() >= 400) {
      errors.push(`API response: ${response.request().method()} ${url.pathname} returned ${response.status()}`);
    }
  });
});

test.afterEach(async ({ page }) => {
  const errors = browserErrors.get(page) ?? [];
  expect.soft(errors, errors.join('\n')).toEqual([]);
});

const workspace = {
  id: '00000000-0000-4000-8000-000000000001',
  slug: 'demo',
  name: 'Demo Workspace',
  installationName: 'Demo Installation',
  mapDefaultLatitude: 24.57,
  mapDefaultLongitude: -81.78,
};

const teamMembers = [
  { id: '11111111-1111-4111-8111-111111111111', name: 'CH Doe', role: 'Chaplain' },
  { id: '22222222-2222-4222-8222-222222222222', name: 'RP Smith', role: 'Religious Program Specialist' },
];

const areas = [
  { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', name: 'Waterfront', sort_order: 1 },
  { id: '99999999-9999-4999-8999-999999999999', name: 'Sigsbee', sort_order: 2 },
];

const locations = [
  {
    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    name: 'Pier Admin',
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: 24.57,
    longitude: -81.78,
    radius_meters: 120,
    active: true,
  },
  {
    id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
    name: 'Trumbo Point Waterfront Operations and Support Annex With Long Location Name',
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: 24.5589,
    longitude: -81.8012,
    radius_meters: 180,
    active: true,
  },
  {
    id: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
    name: 'Boca Chica Flight Line Chaplain Support Corridor',
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: 24.5761,
    longitude: -81.6887,
    radius_meters: 220,
    active: true,
  },
];

const units = [
  {
    id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    name: 'Engineering Department',
    unit_type: 'department',
    visit_interval_days: 30,
    active: true,
    location_id: locations[0].id,
    location_name: locations[0].name,
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: locations[0].latitude,
    longitude: locations[0].longitude,
    radius_meters: locations[0].radius_meters,
    last_visit_at: null,
    last_visitor: null,
    days_since_last_visit: null,
    status: 'gray',
  },
  {
    id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    name: 'Operations Division',
    unit_type: 'division',
    visit_interval_days: 14,
    active: true,
    location_id: locations[0].id,
    location_name: locations[0].name,
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: locations[0].latitude,
    longitude: locations[0].longitude,
    radius_meters: locations[0].radius_meters,
    last_visit_at: new Date().toISOString(),
    last_visitor: 'CH Doe',
    days_since_last_visit: 0,
    status: 'green',
  },
  {
    id: '99999999-9999-4999-8999-999999999999',
    name: 'Expeditionary Maintenance Coordination Department With an Extremely Long Display Name',
    unit_type: 'department',
    visit_interval_days: 21,
    active: true,
    location_id: locations[1].id,
    location_name: locations[1].name,
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: locations[1].latitude,
    longitude: locations[1].longitude,
    radius_meters: locations[1].radius_meters,
    last_visit_at: new Date(Date.now() - 33 * 24 * 60 * 60 * 1000).toISOString(),
    last_visitor: 'RP Smith',
    days_since_last_visit: 33,
    status: 'red',
  },
  {
    id: 'abababab-abab-4aba-8bab-abababababab',
    name: 'Tenant Command Liaison and Family Readiness Support Element',
    unit_type: 'tenant',
    visit_interval_days: 14,
    active: true,
    location_id: locations[1].id,
    location_name: locations[1].name,
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: locations[1].latitude,
    longitude: locations[1].longitude,
    radius_meters: locations[1].radius_meters,
    last_visit_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    last_visitor: 'CH Doe',
    days_since_last_visit: 12,
    status: 'yellow',
  },
  {
    id: 'cdcdcdcd-cdcd-4cdc-8dcd-cdcdcdcdcdcd',
    name: 'Aviation Support Division',
    unit_type: 'division',
    visit_interval_days: 10,
    active: true,
    location_id: locations[2].id,
    location_name: locations[2].name,
    area_id: areas[0].id,
    area_name: areas[0].name,
    latitude: locations[2].latitude,
    longitude: locations[2].longitude,
    radius_meters: locations[2].radius_meters,
    last_visit_at: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    last_visitor: 'RP Smith',
    days_since_last_visit: 18,
    status: 'red',
  },
];

async function mockAppApi(page: import('@playwright/test').Page) {
  await page.route('**/blank-map-style.json', (route) =>
    route.fulfill({
      json: {
        version: 8,
        sources: {},
        layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#dbe4eb' } }],
      },
    }),
  );
  await page.route('**/api/team-members**', (route) =>
    route.fulfill({ json: { organizationId: workspace.id, organization: workspace, teamMembers } }),
  );
  await page.route('**/api/device/register', (route) =>
    route.fulfill({
      json: {
        organizationId: workspace.id,
        organization: workspace,
        deviceId: '33333333-3333-4333-8333-333333333333',
        sessionToken: 'demo-session-token',
      },
    }),
  );
  await page.route('**/api/device/change-pin', (route) =>
    route.fulfill({ json: { changed: true, otherDevicesRevoked: true } }),
  );
  await page.route('**/api/bootstrap', (route) =>
    route.fulfill({
      json: {
        organizationId: workspace.id,
        organization: workspace,
        areas,
        teamMembers,
        units,
        mapTileUrl: '/blank-map-style.json',
        mapDefaultLatitude: 24.57,
        mapDefaultLongitude: -81.78,
        installationName: 'Demo Installation',
        gamificationTone: 'professional',
      },
    }),
  );
  await page.route('**/api/nearby-locations**', (route) =>
    route.fulfill({
      json: {
        matches: locations.map((location, index) => ({
          ...location,
          distance_meters: index === 0 ? 12 : 220 + index * 60,
          status: units.find((unit) => unit.location_id === location.id)?.status ?? 'gray',
          units: units.filter((unit) => unit.location_id === location.id),
        })),
      },
    }),
  );
  await page.route('**/api/leaderboard**', (route) =>
    route.fulfill({
      json: {
        month: '2026-07',
        rows: [
          {
            team_member_id: teamMembers[0].id,
            name: teamMembers[0].name,
            qualifying_checkins: 4,
            distinct_units: 3,
            recovered_units: 2,
            gray_to_green_units: 1,
            coverage_sweep_areas: 0,
            active_days: 3,
            score: 14,
            badges: ['first_rounds', 'recovery_team'],
          },
        ],
        winners: {
          weeks: [
            {
              type: 'week',
              label: 'Jul 1-Jul 5',
              start: '2026-07-01T00:00:00.000Z',
              end: '2026-07-06T00:00:00.000Z',
              final: true,
              winner: {
                team_member_id: teamMembers[0].id,
                name: teamMembers[0].name,
                qualifying_checkins: 2,
                distinct_units: 2,
                recovered_units: 1,
                gray_to_green_units: 1,
                coverage_sweep_areas: 0,
                active_days: 2,
                score: 8,
                badges: ['first_rounds'],
              },
            },
          ],
          month: {
            type: 'month',
            label: 'July 2026',
            start: '2026-07-01T00:00:00.000Z',
            end: '2026-08-01T00:00:00.000Z',
            final: false,
            winner: {
              team_member_id: teamMembers[0].id,
              name: teamMembers[0].name,
              qualifying_checkins: 4,
              distinct_units: 3,
              recovered_units: 2,
              gray_to_green_units: 1,
              coverage_sweep_areas: 0,
              active_days: 3,
              score: 14,
              badges: ['first_rounds', 'recovery_team'],
            },
          },
        },
        summary: {
          units_recovered_this_month: 2,
          distinct_units_covered: 3,
          overdue_remaining: 1,
          never_visited_remaining: 1,
        },
      },
    }),
  );
  await page.route('**/api/admin/login', (route) =>
    route.fulfill({ json: { token: 'demo-admin-token', authMethod: 'organization', organization: workspace } }),
  );
  await page.route('**/api/admin/settings', (route) =>
    route.fulfill({
      json: {
        gamificationTone: 'professional',
        adminAuthMethod: 'organization',
        organizationAdminAvailable: true,
        onboarding: {
          areaCount: 1,
          locationCount: locations.length,
          unitCount: units.length,
          teamMemberCount: 2,
          organizationAdminConfigured: true,
          readyForCheckins: true,
          lastCheckinAt: new Date().toISOString(),
          lastCheckinTeamMemberName: teamMembers[0].name,
          lastCheckinUnitName: units[0].name,
        },
      },
    }),
  );
  await page.route('**/api/admin/locations', (route) =>
    route.fulfill({
      json: {
        areas,
        locations,
        units: units.map((unit) => ({
          id: unit.id,
          name: unit.name,
          unit_type: unit.unit_type,
          visit_interval_days: unit.visit_interval_days,
          location_id: unit.location_id,
          active: unit.active,
        })),
        teamMembers: teamMembers.map((member) => ({ ...member, active: true })),
      },
    }),
  );
  await page.route('**/api/admin/locations/*', (route) =>
    route.fulfill({ json: { deleted: true, locationId: locations[0].id } }),
  );
  await page.route('**/api/admin/units/*', (route) =>
    route.fulfill({ json: { deleted: true, unitId: units[0].id } }),
  );
  await page.route('**/api/admin/checkins**', (route) =>
    route.fulfill({
      json: {
        checkins: [],
        page: { limit: 75, offset: 0, returned: 0, total: 0, hasMore: false },
      },
    }),
  );
}

async function screenshot(page: import('@playwright/test').Page, projectName: string, name: string) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(screenshotsDir, `${projectName}-${name}.png`), fullPage: true });
}

async function seedPendingBatches(page: Page, batches: Array<Record<string, unknown>>) {
  await page.evaluate(async (records) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('deckplate-coverage-offline', 3);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
    try {
      const transaction = database.transaction('pendingBatches', 'readwrite');
      const store = transaction.objectStore('pendingBatches');
      for (const record of records) store.put(record);
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });
    } finally {
      database.close();
    }
  }, batches);
}

async function readOfflineRecords(page: Page, storeName: 'bootstrap' | 'pendingBatches') {
  return page.evaluate(async (name) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('deckplate-coverage-offline', 3);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
    try {
      const transaction = database.transaction(name, 'readonly');
      const request = transaction.objectStore(name).getAll();
      return await new Promise<unknown[]>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } finally {
      database.close();
    }
  }, storeName);
}

function clearExpectedApiError(page: Page, expected: string) {
  const remaining = (browserErrors.get(page) ?? []).filter(
    (entry) => entry !== expected && entry !== 'console.error: Failed to load resource: the server responded with a status of 400 (Bad Request)',
  );
  browserErrors.set(page, remaining);
}

async function expectNoAccessibilityViolations(page: Page, testInfo: import('@playwright/test').TestInfo) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  if (results.violations.length) {
    await testInfo.attach('axe-violations', {
      body: Buffer.from(JSON.stringify(results.violations, null, 2)),
      contentType: 'application/json',
    });
  }
  expect(
    results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => ({
        target: node.target.join(' '),
        html: node.html,
        failureSummary: node.failureSummary,
      })),
    })),
  ).toEqual([]);
}

async function expectNoHorizontalWorkflowLoss(page: Page) {
  const result = await page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - viewportWidth;
    const clippedControls = Array.from(document.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]'))
      .filter((element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0 &&
          (rect.left < -1 || rect.right > viewportWidth + 1);
      })
      .map((element) => element.getAttribute('aria-label') || element.textContent?.trim() || element.tagName);
    return { overflow, clippedControls };
  });
  expect(result).toEqual({ overflow: 0, clippedControls: [] });
}

async function expectMobileTouchTargets(page: Page) {
  const undersized = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('button, a.button, a.link-button'))
    .filter((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.visibility !== 'hidden' && style.display !== 'none' && rect.width > 0 && rect.height > 0 &&
        (rect.width < 44 || rect.height < 44);
    })
    .map((element) => ({ name: element.getAttribute('aria-label') || element.textContent?.trim(), width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height })));
  expect(undersized).toEqual([]);
}

test('passes standards-based accessibility audits on user, kiosk, and admin views', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockAppApi(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Select your name' })).toBeVisible();
  await expectNoAccessibilityViolations(page, testInfo);

  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();
  await expectNoAccessibilityViolations(page, testInfo);

  for (const view of [
    { button: 'Coverage', heading: 'Needs attention first' },
    { button: 'Map', heading: 'Mapped locations' },
    { button: 'Scores', heading: 'Meaningful coverage' },
    { button: 'Account', heading: 'Change PIN' },
  ]) {
    await page.getByRole('button', { name: view.button, exact: true }).click();
    await expect(page.getByRole('heading', { name: view.heading })).toBeVisible();
    await expectNoAccessibilityViolations(page, testInfo);
  }

  await page.getByRole('button', { name: 'Admin', exact: true }).click();
  await page.getByLabel('Local admin passphrase').fill('demo-admin-passphrase');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Quality controls/ })).toBeVisible();
  await expectNoAccessibilityViolations(page, testInfo);

  await page.goto('/?kiosk=1');
  await expect(page.getByRole('heading', { name: 'Demo Installation' })).toBeVisible();
  await expectNoAccessibilityViolations(page, testInfo);
});

test('keeps primary workflows available at effective 200% and 400% zoom', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Desktop viewport reflow represents browser zoom.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockAppApi(page);
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto('/');
  await expectNoHorizontalWorkflowLoss(page);
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();
  await expectNoHorizontalWorkflowLoss(page);

  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalWorkflowLoss(page);
  await page.getByRole('button', { name: 'Coverage' }).click();
  await expect(page.getByRole('heading', { name: 'Needs attention first' })).toBeVisible();
  await expectNoHorizontalWorkflowLoss(page);
  await page.getByRole('button', { name: 'Admin', exact: true }).click();
  await page.getByLabel('Local admin passphrase').fill('demo-admin-passphrase');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Quality controls/ })).toBeVisible();
  await expectNoHorizontalWorkflowLoss(page);

  await page.goto('/?kiosk=1');
  await expect(page.getByRole('heading', { name: 'Demo Installation' })).toBeVisible();
  await expectNoHorizontalWorkflowLoss(page);
});

test('supports keyboard-only identity entry with visible logical focus', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Hardware keyboard sequence is covered in the desktop project.');
  await mockAppApi(page);
  await page.goto('/');
  await page.getByLabel('Team member').focus();
  await expect(page.getByLabel('Team member')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('4-digit PIN')).toBeFocused();
  await page.keyboard.type('2468');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Continue' })).toBeFocused();
  const outline = await page.getByRole('button', { name: 'Continue' }).evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(outline).not.toBe('none');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'Primary navigation' });
  const expectedOrder = ['Check In', 'Coverage', 'Map', 'Scores', 'Admin', 'Account'];
  await expect(navigation.getByRole('button')).toHaveText(expectedOrder);
  const headings: Record<string, string> = {
    'Check In': 'CH Doe',
    Coverage: 'Needs attention first',
    Map: 'Mapped locations',
    Scores: 'Weekly and monthly leaders',
    Admin: 'Admin',
    Account: 'Change PIN',
  };
  for (const label of expectedOrder) {
    const button = navigation.getByRole('button', { name: label, exact: true });
    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: headings[label] })).toBeVisible();
  }

  await navigation.getByRole('button', { name: 'Admin', exact: true }).focus();
  await page.keyboard.press('Enter');
  const adminPassphrase = page.getByLabel('Local admin passphrase');
  await adminPassphrase.focus();
  await page.keyboard.type('demo-admin-passphrase');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Unlock' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: /Quality controls/ })).toBeVisible();
});

test('announces and associates identity form errors', async ({ page }) => {
  await mockAppApi(page);
  await page.unroute('**/api/device/register');
  await page.route('**/api/device/register', (route) => route.fulfill({ status: 403, json: { error: 'PIN does not match.' } }));
  await page.goto('/');
  const pin = page.getByLabel('4-digit PIN');
  await pin.fill('0000');
  await page.getByRole('button', { name: 'Continue' }).click();
  const error = page.getByRole('alert');
  await expect(error).toHaveText('PIN does not match.');
  await expect(pin).toHaveAttribute('aria-invalid', 'true');
  await expect(pin).toHaveAttribute('aria-describedby', 'identity-pin-error');
  clearExpectedApiError(page, 'API response: POST /api/device/register returned 403');
  browserErrors.set(
    page,
    (browserErrors.get(page) ?? []).filter(
      (entry) => entry !== 'console.error: Failed to load resource: the server responded with a status of 403 (Forbidden)',
    ),
  );
});

test('honors reduced motion and mobile touch target minimums', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockAppApi(page);
  await page.goto('/');
  if (testInfo.project.name === 'mobile') await expectMobileTouchTargets(page);
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();
  const motion = await page.locator('.checkin-brief').evaluate((element) => {
    const style = getComputedStyle(element);
    return { animationName: style.animationName, transitionDuration: style.transitionDuration, transform: style.transform };
  });
  expect(motion).toEqual({ animationName: 'none', transitionDuration: '0s', transform: 'none' });
  if (testInfo.project.name === 'mobile') await expectMobileTouchTargets(page);
});

for (const kiosk of [false, true]) {
  test(`fetches live workspace data after PIN refresh with no queued visits (${kiosk ? 'kiosk' : 'main app'})`, async ({ page }) => {
    await mockAppApi(page);
    let refreshUsed = false;
    await page.route('**/api/device/register', async (route) => {
      if (!refreshUsed) return route.fallback();
      await route.fulfill({
        json: {
          organizationId: workspace.id,
          deviceId: '33333333-3333-4333-8333-333333333333',
          sessionToken: 'refreshed-session-token',
        },
      });
    });

    const appPath = kiosk ? '/?kiosk=1' : '/';
    await page.goto(appPath);
    await page.getByLabel('4-digit PIN').fill('2468');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect.poll(async () => (await readOfflineRecords(page, 'bootstrap')).length).toBe(1);
    expect(await readOfflineRecords(page, 'pendingBatches')).toEqual([]);

    await page.route('**/api/bootstrap', async (route) => {
      if (route.request().headers().authorization === 'Bearer refreshed-session-token') return route.fallback();
      await route.fulfill({ status: 403, json: { error: 'Authentication required.' } });
    });
    refreshUsed = true;
    await page.reload();
    const pin = page.getByLabel(kiosk ? 'Current PIN' : 'Enter your current PIN to refresh sync', { exact: true });
    await expect(pin).toBeVisible();
    await pin.fill('2468');
    const liveBootstrap = page.waitForResponse((response) =>
      new URL(response.url()).pathname === '/api/bootstrap' && response.ok() &&
      response.request().headers().authorization === 'Bearer refreshed-session-token',
    );
    await page.getByRole('button', { name: kiosk ? 'Refresh dashboard' : 'Refresh', exact: true }).click();
    await liveBootstrap;
    await expect(pin).toBeHidden();
    if (kiosk) {
      await expect(page.getByText('Live workspace data')).toBeVisible();
      await expect(page.getByTestId('kiosk-map-marker')).toHaveCount(locations.length);
    } else {
      await expect(page.getByRole('status').filter({ hasText: 'Online and synced' })).toBeVisible();
    }
    const expectedErrors = [
      'API response: GET /api/bootstrap returned 403',
      'console.error: Failed to load resource: the server responded with a status of 403 (Forbidden)',
    ];
    browserErrors.set(page, (browserErrors.get(page) ?? []).filter((entry) => !expectedErrors.includes(entry)));
  });
}

test('traps kiosk PIN-refresh focus and restores it after recovery', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Hardware keyboard focus trapping is covered in the desktop project.');
  await mockAppApi(page);
  let sessionExpired = true;
  await page.route('**/api/checkins', async (route) => {
    const body = route.request().postDataJSON() as { clientBatchId: string };
    if (sessionExpired) {
      await route.fulfill({ status: 403, json: { error: 'PIN refresh required.' } });
      return;
    }
    await route.fulfill({
      json: {
        batchId: '71717171-7171-4717-8717-717171717171',
        clientBatchId: body.clientBatchId,
        checkins: [{ id: '72727272-7272-4727-8727-727272727272', score_awarded: 1 }],
        totalScore: 1,
      },
    });
  });
  await page.goto('/?kiosk=1');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Demo Installation' })).toBeVisible();
  const now = new Date().toISOString();
  await seedPendingBatches(page, [{
    clientBatchId: '73737373-7373-4737-8737-737373737373',
    organizationId: workspace.id,
    teamMemberId: teamMembers[0].id,
    teamMemberName: teamMembers[0].name,
    deviceToken: '44444444-4444-4444-8444-444444444444',
    unitIds: [units[0].id],
    unitNames: [units[0].name],
    locationId: locations[0].id,
    locationName: locations[0].name,
    manual: true,
    occurredAt: now,
    confidentialCareProvided: null,
    referralProvided: null,
    syncStatus: 'pending',
    lastSyncError: null,
    createdAt: now,
    updatedAt: now,
  }]);
  const fullscreenButton = page.getByRole('button', { name: 'Fullscreen' });
  await fullscreenButton.focus();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const dialog = page.getByRole('dialog', { name: 'Dashboard session needs PIN refresh' });
  await expect(dialog).toBeVisible();
  const pin = dialog.getByLabel('Current PIN');
  const refresh = dialog.getByRole('button', { name: 'Refresh dashboard' });
  const exit = dialog.getByRole('link', { name: 'Exit dashboard' });
  await expect(pin).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(refresh).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(exit).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(pin).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(exit).toBeFocused();
  sessionExpired = false;
  await pin.fill('2468');
  await refresh.click();
  await expect(dialog).toHaveCount(0);
  await expect(fullscreenButton).toBeFocused();
  clearExpectedApiError(page, 'API response: POST /api/checkins returned 403');
  browserErrors.set(
    page,
    (browserErrors.get(page) ?? []).filter(
      (entry) => entry !== 'console.error: Failed to load resource: the server responded with a status of 403 (Forbidden)',
    ),
  );
});

test('captures core user and admin screens', async ({ page }, testInfo) => {
  await mockAppApi(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Select your name' })).toBeVisible();
  await screenshot(page, testInfo.project.name, '01-name-pin');

  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();
  await screenshot(page, testInfo.project.name, '02-check-in');

  await page.getByRole('button', { name: 'Coverage' }).click();
  await expect(page.getByRole('heading', { name: 'Needs attention first' })).toBeVisible();
  await screenshot(page, testInfo.project.name, '03-coverage');

  await page.getByRole('button', { name: 'Scores' }).click();
  await expect(page.getByRole('heading', { name: 'Weekly and monthly leaders' })).toBeVisible();
  await screenshot(page, testInfo.project.name, '04-mission-winners');

  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByRole('heading', { name: 'Change PIN' })).toBeVisible();
  await page.getByLabel('Current PIN').first().fill('2468');
  await page.getByLabel('New PIN').first().fill('1357');
  await page.getByLabel('Confirm new PIN').fill('1357');
  await page.getByRole('button', { name: 'Change PIN' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'PIN changed' })).toBeVisible();
  await screenshot(page, testInfo.project.name, '05-account-pin');

  await page.getByRole('button', { name: 'Admin', exact: true }).click();
  await page.getByLabel('Local admin passphrase').fill('demo-admin-passphrase');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.getByRole('heading', { name: /Quality controls/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Complete onboarding' })).toHaveCount(0);
  await page.getByLabel('New location name').fill('Unsaved map form location');
  await page.getByLabel('Area for new location').selectOption(areas[0].id);
  await page.getByRole('slider').fill('333');
  await expect(page.locator('.admin-map canvas')).toBeVisible();
  await page.locator('.admin-map').click({ position: { x: 80, y: 80 } });
  await expect(page.getByLabel('New location name')).toHaveValue('Unsaved map form location');
  await expect(page.getByLabel('Area for new location')).toHaveValue(areas[0].id);
  await expect(page.getByRole('slider')).toHaveValue('333');
  await page.getByRole('button', { name: 'Review location' }).click();
  const locationDialog = page.getByRole('dialog', { name: 'Add this location?' });
  await expect(locationDialog).toContainText('Unsaved map form location');
  await expect(locationDialog).toContainText('Waterfront');
  await locationDialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByLabel('New location name')).toHaveValue('Unsaved map form location');
  await page.getByRole('button', { name: 'Review location' }).click();
  await locationDialog.getByRole('button', { name: 'OK, add location' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Location added: Unsaved map form location.' })).toBeVisible();
  await expect(page.getByLabel('New location name')).toHaveValue('');
  await expect(page.getByLabel('Area for new location')).toHaveValue('');
  const locationAreaPatch = page.waitForRequest((request) => {
    if (request.method() !== 'PATCH' || !request.url().endsWith(`/api/admin/locations/${locations[0].id}`)) return false;
    return request.postDataJSON().area_id === areas[1].id;
  });
  await page.getByLabel(`Area assignment for ${locations[0].name}`).selectOption(areas[1].id);
  await locationAreaPatch;
  const locationRadiusPatch = page.waitForRequest((request) => {
    if (request.method() !== 'PATCH' || !request.url().endsWith(`/api/admin/locations/${locations[0].id}`)) return false;
    return request.postDataJSON().radius_meters === 150;
  });
  await page.getByLabel(`Check-in radius in meters for ${locations[0].name}`).fill('150');
  await page.getByLabel(`Check-in radius in meters for ${locations[0].name}`).blur();
  await locationRadiusPatch;
  const savedLocation = page.getByLabel(`Location name for ${locations[0].name}`).locator('xpath=ancestor::article');
  page.once('dialog', (dialog) => dialog.accept());
  await savedLocation.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status').filter({ hasText: `Location deleted: ${locations[0].name}.` })).toBeVisible();
  await page.getByRole('button', { name: /Commands \(/ }).click();
  await expect(page.getByRole('heading', { name: /Commands \(/ })).toBeVisible();
  const commandTypePatch = page.waitForRequest((request) => {
    if (request.method() !== 'PATCH' || !request.url().endsWith(`/api/admin/units/${units[0].id}`)) return false;
    return request.postDataJSON().unit_type === 'tenant';
  });
  await page.getByLabel(`Command type for ${units[0].name}`).selectOption('tenant');
  await commandTypePatch;
  const commandLocationPatch = page.waitForRequest((request) => {
    if (request.method() !== 'PATCH' || !request.url().endsWith(`/api/admin/units/${units[0].id}`)) return false;
    return request.postDataJSON().location_id === locations[1].id;
  });
  await page.getByLabel(`Location assignment for ${units[0].name}`).selectOption(locations[1].id);
  await commandLocationPatch;
  const savedCommand = page.getByLabel(`Unit name for ${units[0].name}`).locator('xpath=ancestor::article');
  page.once('dialog', (dialog) => dialog.accept());
  await savedCommand.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status').filter({ hasText: `Command deleted: ${units[0].name}.` })).toBeVisible();
  await page.getByRole('button', { name: 'Lock Admin' }).click();
  await expect(page.getByRole('button', { name: 'Unlock' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('deckplate.admin'))).toBeNull();
  await screenshot(page, testInfo.project.name, '06-admin-release-note');
});

test('submits a manual check-in with the selected workspace data', async ({ page }) => {
  let submittedBody: Record<string, unknown> | null = null;
  await mockAppApi(page);
  await page.route('**/api/checkins', async (route) => {
    submittedBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      json: {
        batchId: '12121212-1212-4212-8212-121212121212',
        clientBatchId: submittedBody.clientBatchId,
        locationId: submittedBody.locationId,
        checkins: [{ id: '13131313-1313-4313-8313-131313131313', score_awarded: 3 }],
        totalScore: 3,
        indicators: { confidentialCareProvided: null, referralProvided: null },
      },
    });
  });

  await page.goto('/');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();

  const manualLocation = page.getByLabel('Manual check-in location');
  const openManualLookup = page.getByRole('button', { name: /Manual unit lookup|Choose another location or unit/ });
  await expect(manualLocation.or(openManualLookup)).toBeVisible();
  if (!(await manualLocation.isVisible())) await openManualLookup.click();

  const unitSearch = page.getByRole('combobox', { name: 'Search locations and units' });
  await unitSearch.focus();
  const suggestions = page.getByRole('listbox', { name: 'Search locations and units suggestions' });
  await expect(suggestions).toBeVisible();
  await expect(suggestions.getByRole('option', { name: 'Engineering Department' })).toBeVisible();
  await suggestions.getByRole('option', { name: 'Engineering Department' }).click();
  await expect(manualLocation).toHaveValue(locations[0].id);
  await expect(page.getByRole('checkbox', { name: /Engineering Department/ })).toBeChecked();
  await page.getByRole('button', { name: 'Submit Manual Check-In' }).click();

  const confirmationDialog = page.getByRole('dialog', { name: '1 unit checked in' });
  await expect(confirmationDialog).toBeVisible();
  await expect(confirmationDialog).toHaveClass(/location-confirmation-overlay/);
  await expect(confirmationDialog.getByRole('button', { name: 'Done' })).toBeFocused();
  expect(submittedBody).toMatchObject({
    teamMemberId: teamMembers[0].id,
    locationId: locations[0].id,
    unitIds: [units[0].id],
    manual: true,
  });
  await confirmationDialog.getByRole('button', { name: 'Done' }).click();
  await expect(confirmationDialog).toHaveCount(0);
});

test('surfaces complete search suggestions without requiring typed input', async ({ page }, testInfo) => {
  await mockAppApi(page);
  await page.goto('/');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByRole('button', { name: 'Coverage', exact: true }).click();
  const coverageSearch = page.getByRole('combobox', { name: 'Search coverage' });
  await coverageSearch.focus();
  const coverageSuggestions = page.getByRole('listbox', { name: 'Search coverage suggestions' });
  await expect(coverageSuggestions.getByRole('option', { name: 'Engineering Department' })).toBeVisible();
  await expectNoAccessibilityViolations(page, testInfo);
  await coverageSearch.fill('Operations Division');
  await page.keyboard.press('Enter');
  await expect(coverageSearch).toHaveValue('Operations Division');

  await page.getByRole('button', { name: 'Map', exact: true }).click();
  const mapSearch = page.getByRole('combobox', { name: 'Search mapped locations' });
  await mapSearch.focus();
  const mapSuggestions = page.getByRole('listbox', { name: 'Search mapped locations suggestions' });
  await expect(mapSuggestions.getByRole('option', { name: 'Pier Admin' })).toBeVisible();
  await expect(mapSuggestions.getByRole('option', { name: 'Engineering Department' })).toBeVisible();
});

test('warns instead of confirming a same-day duplicate check-in', async ({ page }) => {
  await mockAppApi(page);
  await page.route('**/api/checkins', (route) =>
    route.fulfill({
      status: 409,
      json: { error: "You've already checked in here today. You don't need to check in again." },
    }),
  );

  await page.goto('/');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  const manualLocation = page.getByLabel('Manual check-in location');
  const openManualLookup = page.getByRole('button', { name: /Manual unit lookup|Choose another location or unit/ });
  await expect(manualLocation.or(openManualLookup)).toBeVisible();
  if (!(await manualLocation.isVisible())) await openManualLookup.click();
  await manualLocation.selectOption(locations[0].id);
  await page.getByRole('checkbox', { name: /Engineering Department/ }).check();
  await page.getByRole('button', { name: 'Submit Manual Check-In' }).click();

  await expect(page.getByRole('status').filter({ hasText: "You've already checked in here today" })).toHaveText(
    "You've already checked in here today. You don't need to check in again.",
  );
  await expect(page.getByRole('dialog')).toHaveCount(0);
  clearExpectedApiError(page, 'API response: POST /api/checkins returned 409');
  browserErrors.set(
    page,
    (browserErrors.get(page) ?? []).filter(
      (entry) => entry !== 'console.error: Failed to load resource: the server responded with a status of 409 (Conflict)',
    ),
  );
});

test('continues after a rejected offline visit and lets the user discard the failed item', async ({ page }) => {
  await mockAppApi(page);
  await page.goto('/');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();

  const now = new Date().toISOString();
  const failedBatchId = '41414141-4141-4414-8414-414141414141';
  const successfulBatchId = '42424242-4242-4424-8424-424242424242';
  const baseBatch = {
    organizationId: workspace.id,
    teamMemberId: teamMembers[0].id,
    teamMemberName: teamMembers[0].name,
    deviceToken: '44444444-4444-4444-8444-444444444444',
    locationId: locations[0].id,
    locationName: locations[0].name,
    latitude: undefined,
    longitude: undefined,
    accuracyMeters: undefined,
    manual: true,
    occurredAt: now,
    confidentialCareProvided: null,
    referralProvided: null,
    syncStatus: 'pending',
    lastSyncError: null,
    createdAt: now,
    updatedAt: now,
  };
  await seedPendingBatches(page, [
    { ...baseBatch, clientBatchId: failedBatchId, unitIds: [units[0].id], unitNames: [units[0].name] },
    { ...baseBatch, clientBatchId: successfulBatchId, unitIds: [units[1].id], unitNames: [units[1].name] },
  ]);

  const submittedBatchIds: string[] = [];
  await page.route('**/api/checkins', async (route) => {
    const body = route.request().postDataJSON() as { clientBatchId: string; locationId: string | null };
    submittedBatchIds.push(body.clientBatchId);
    if (body.clientBatchId === failedBatchId) {
      await route.fulfill({ status: 400, json: { error: 'The selected unit is no longer active.' } });
      return;
    }
    await route.fulfill({
      json: {
        batchId: '43434343-4343-4434-8434-434343434343',
        clientBatchId: body.clientBatchId,
        locationId: body.locationId,
        checkins: [{ id: '45454545-4545-4454-8454-454545454545', score_awarded: 1 }],
        totalScore: 1,
        indicators: { confidentialCareProvided: null, referralProvided: null },
      },
    });
  });

  await page.getByRole('button', { name: 'Sync Now' }).click();
  await expect(page.getByText('Saved visits need attention')).toBeVisible();
  await expect(page.getByText(units[0].name)).toBeVisible();
  await expect.poll(() => [...submittedBatchIds]).toEqual([failedBatchId, successfulBatchId]);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Saved visits need attention')).toHaveCount(0);
  await page.getByRole('button', { name: 'Account' }).click();
  await expect(page.getByRole('button', { name: 'Sign out of this account' })).toBeEnabled();
  clearExpectedApiError(page, 'API response: POST /api/checkins returned 400');
});

test('promotes an offline confirmation before undoing the uploaded server visit', async ({ page }) => {
  let failUpload = true;
  let undoBody: Record<string, unknown> | null = null;
  await mockAppApi(page);
  await page.route('**/api/checkins', async (route) => {
    if (failUpload) {
      await route.abort('internetdisconnected');
      return;
    }
    const body = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      json: {
        batchId: '51515151-5151-4515-8515-515151515151',
        clientBatchId: body.clientBatchId,
        locationId: body.locationId,
        checkins: [{ id: '52525252-5252-4525-8525-525252525252', score_awarded: 3 }],
        totalScore: 3,
        indicators: { confidentialCareProvided: null, referralProvided: null },
      },
    });
  });
  await page.route('**/api/checkins/undo', async (route) => {
    undoBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({ json: { undone: 1, coverage: { areas, units } } });
  });

  await page.goto('/');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  const manualLocation = page.getByLabel('Manual check-in location');
  const openManualLookup = page.getByRole('button', { name: /Manual unit lookup|Choose another location or unit/ });
  await expect(manualLocation.or(openManualLookup)).toBeVisible();
  if (!(await manualLocation.isVisible())) await openManualLookup.click();
  await manualLocation.selectOption(locations[0].id);
  await page.getByRole('checkbox', { name: /Engineering Department/ }).check();
  await page.getByRole('button', { name: 'Submit Manual Check-In' }).click();
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();

  failUpload = false;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByText('Check-in saved', { exact: true })).toBeVisible();
  await expect(page.locator('.confirmation-details dd').nth(1)).toHaveText('3');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Undo this check-in' }).click();
  await expect(page.getByText('Check-in undone. Coverage and scores have been refreshed.')).toBeVisible();
  expect(undoBody).toMatchObject({
    teamMemberId: teamMembers[0].id,
    checkinIds: ['52525252-5252-4525-8525-525252525252'],
  });
  const errors = browserErrors.get(page) ?? [];
  browserErrors.set(
    page,
    errors.filter(
      (entry) =>
        !entry.startsWith('request failed: POST /api/checkins') &&
        entry !== 'console.error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED',
    ),
  );
});

test('preserves cached identity and queued visits when a workspace kiosk link cannot resolve', async ({ page }) => {
  await mockAppApi(page);
  await page.goto('/');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'CH Doe' })).toBeVisible();
  await expect.poll(async () => (await readOfflineRecords(page, 'bootstrap')).length).toBeGreaterThan(0);

  const now = new Date().toISOString();
  const pendingId = '61616161-6161-4616-8616-616161616161';
  await seedPendingBatches(page, [{
    clientBatchId: pendingId,
    organizationId: workspace.id,
    teamMemberId: teamMembers[0].id,
    teamMemberName: teamMembers[0].name,
    deviceToken: '44444444-4444-4444-8444-444444444444',
    unitIds: [units[0].id],
    unitNames: [units[0].name],
    locationId: locations[0].id,
    locationName: locations[0].name,
    manual: true,
    occurredAt: now,
    confidentialCareProvided: null,
    referralProvided: null,
    syncStatus: 'pending',
    lastSyncError: null,
    createdAt: now,
    updatedAt: now,
  }]);
  await page.route('**/api/workspaces/resolve**', (route) => route.fulfill({ status: 503, json: { error: 'Temporary outage.' } }));
  await page.route('**/api/bootstrap', (route) => route.fulfill({ status: 503, json: { error: 'Temporary outage.' } }));
  await page.route('**/api/checkins', (route) => route.fulfill({ status: 503, json: { error: 'Temporary outage.' } }));

  await page.goto('/?workspace=demo&kiosk=1');
  await expect(page.getByRole('heading', { name: 'Demo Installation' })).toBeVisible();
  await expect(page.getByText('Cached workspace data')).toBeVisible();
  await expect(page.getByTestId('kiosk-map-marker')).toHaveCount(locations.length);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    window.dispatchEvent(new Event('offline'));
  });
  await expect(page.getByText('Map unavailable offline. Use the priority list.')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('deckplate.identity') ?? 'null')?.teamMemberId)).toBe(teamMembers[0].id);
  await expect.poll(async () => (await readOfflineRecords(page, 'pendingBatches')).some((record: any) => record.clientBatchId === pendingId)).toBe(true);

  const expectedApiErrors = new Set([
    'API response: GET /api/workspaces/resolve returned 503',
    'API response: GET /api/bootstrap returned 503',
    'API response: POST /api/checkins returned 503',
  ]);
  browserErrors.set(
    page,
    (browserErrors.get(page) ?? []).filter(
      (entry) => !expectedApiErrors.has(entry) && entry !== 'console.error: Failed to load resource: the server responded with a status of 503 (Service Unavailable)',
    ),
  );
});

test('captures kiosk dashboard', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'desktop') await page.setViewportSize({ width: 1366, height: 768 });
  await mockAppApi(page);
  await page.goto('/?kiosk=1');
  await page.getByLabel('4-digit PIN').fill('2468');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Demo Installation' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Go here first' })).toBeVisible();
  await expect(page.getByText('Coverage picture')).toBeVisible();
  await expect(page.locator('.kiosk-map-stage')).toHaveAttribute('data-marker-count', String(locations.length));
  await expect(page.getByTestId('kiosk-map-marker')).toHaveCount(locations.length);
  for (const location of locations) {
    const marker = page.locator(`[data-testid="kiosk-map-marker"][data-location-id="${location.id}"]`);
    await expect(marker).toBeVisible();
    await expect(marker.locator('.kiosk-map-pin-count')).not.toHaveText('');
  }
  await expect(page.locator('[data-testid="kiosk-map-marker"][data-location-id="cccccccc-cccc-4ccc-8ccc-cccccccccccc"]')).toHaveClass(/gray/);
  await expect(page.locator('[data-testid="kiosk-map-marker"][data-location-id="eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee"]')).toHaveClass(/red/);
  await expect(page.locator('[data-testid="kiosk-map-marker"][data-location-id="ffffffff-ffff-4fff-8fff-ffffffffffff"]')).toHaveClass(/red/);
  await expect(page.locator('.kiosk-map-marker-label')).toHaveCount(0);
  await expect(page.locator('.kiosk-action')).toHaveCount(3);
  const mapBox = await page.locator('.kiosk-map-stage').boundingBox();
  expect(mapBox?.width ?? 0).toBeGreaterThan(100);
  expect(mapBox?.height ?? 0).toBeGreaterThan(100);
  const canvasFillsMap = await page.locator('.kiosk-map-stage').evaluate((stage) => {
    const stageRect = stage.getBoundingClientRect();
    const canvas = stage.querySelector('canvas');
    if (!canvas) return false;
    const canvasRect = canvas.getBoundingClientRect();
    return canvasRect.width > stageRect.width - 4 && canvasRect.height > stageRect.height - 4;
  });
  expect(canvasFillsMap).toBe(true);
  const markersAreInsideMap = () => page.locator('.kiosk-map-stage').evaluate((stage) => {
    const stageRect = stage.getBoundingClientRect();
    return Array.from(stage.querySelectorAll('[data-testid="kiosk-map-marker"]')).every((marker) => {
      const markerRect = marker.getBoundingClientRect();
      return (
        markerRect.width > 0 &&
        markerRect.height > 0 &&
        markerRect.left >= stageRect.left - 1 &&
        markerRect.right <= stageRect.right + 1 &&
        markerRect.top >= stageRect.top - 1 &&
        markerRect.bottom <= stageRect.bottom + 1
      );
    });
  });
  await expect.poll(markersAreInsideMap).toBe(true);
  const noHorizontalOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 &&
      document.body.scrollWidth <= document.documentElement.clientWidth + 1,
  );
  expect(noHorizontalOverflow).toBe(true);
  const actionsStayInsidePanel = await page.locator('.kiosk-actions-panel').evaluate((panel) => {
    const panelRect = panel.getBoundingClientRect();
    return Array.from(panel.querySelectorAll('.kiosk-action')).every((action) => {
      const actionRect = action.getBoundingClientRect();
      return (
        actionRect.left >= panelRect.left - 1 &&
        actionRect.right <= panelRect.right + 1 &&
        actionRect.top >= panelRect.top - 1 &&
        actionRect.bottom <= panelRect.bottom + 1
      );
    });
  });
  expect(actionsStayInsidePanel).toBe(true);
  if (testInfo.project.name === 'desktop') {
    await page.setViewportSize({ width: 1180, height: 760 });
    await expect(page.getByTestId('kiosk-map-marker')).toHaveCount(locations.length);
    await expect.poll(markersAreInsideMap).toBe(true);
    await page.setViewportSize({ width: 1366, height: 768 });
    await expect.poll(markersAreInsideMap).toBe(true);
  }
  await page.waitForTimeout(800);
  await screenshot(page, testInfo.project.name, '06-kiosk-dashboard');
});

test('captures operator console', async ({ page }, testInfo) => {
  await page.route('**/api/operator/login', (route) => route.fulfill({ json: { token: 'demo-operator-token' } }));
  await page.route('**/api/operator/organizations', (route) =>
    route.fulfill({
      json: {
        organizations: [
          {
            ...workspace,
            active: true,
            created_at: '2026-07-01T00:00:00.000Z',
            updated_at: '2026-07-08T00:00:00.000Z',
            onboarding: {
              areaCount: 1,
              locationCount: 1,
              unitCount: 2,
              teamMemberCount: 2,
              organizationAdminConfigured: true,
              readyForCheckins: true,
              lastCheckinAt: '2026-07-08T00:00:00.000Z',
              lastCheckinTeamMemberName: teamMembers[0].name,
              lastCheckinUnitName: units[0].name,
            },
            setupCodes: [],
            setupCodeSummary: { total: 0, activeUnused: 0, used: 0 },
          },
        ],
      },
    }),
  );
  await page.route('**/api/operator/workspace-requests**', (route) =>
    route.fulfill({
      json: {
        requests: [
          {
            id: '99999999-9999-4999-8999-999999999999',
            installation_or_command: 'Demo Request Command',
            preferred_workspace_slug: 'demo-request',
            lead_name: 'CH Request',
            lead_role: 'Command chaplain',
            official_contact_email: 'request@example.mil',
            rmt_size: 4,
            expected_pilot_start_date: '2026-07-20',
            short_use_case: 'Track routine coverage across departments and tenant commands during a controlled demonstration.',
            safe_use_boundaries_confirmed: true,
            no_sensitive_data_acknowledged: true,
            status: 'pending',
            operator_note: null,
            organization_id: null,
            setup_code_id: null,
            approved_at: null,
            rejected_at: null,
            operator_notified_at: '2026-07-08T00:00:00.000Z',
            requestor_notified_at: null,
            operator_notification_status: 'sent',
            requestor_notification_status: null,
            created_at: '2026-07-08T00:00:00.000Z',
            updated_at: '2026-07-08T00:00:00.000Z',
          },
        ],
        page: { limit: 100, offset: 0, returned: 1, total: 1, hasMore: false },
      },
    }),
  );
  await page.route('**/api/operator/audit-events**', (route) =>
    route.fulfill({
      json: {
        events: [
          {
            id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
            organization_id: workspace.id,
            actor: 'central_operator',
            action: 'workspace_created',
            detail: { slug: workspace.slug },
            created_at: '2026-07-08T00:00:00.000Z',
            organization: workspace,
          },
        ],
        page: { limit: 50, offset: 0, returned: 1, total: 1, hasMore: false },
      },
    }),
  );
  await page.route('**/api/operator/credential-rotation/status', (route) =>
    route.fulfill({
      json: {
        configuration: {
          activeFormat: 'scrypt-v4-keyed',
          dedicatedPepperConfigured: true,
          activeKeyId: 'current-demo',
          previousPepperConfigured: true,
          previousKeyId: 'previous-demo',
          previousKeyLimit: 1,
        },
        inventory: {
          total: 5,
          counts: [
            { credentialType: 'team_member_pin', format: 'scrypt-v4-keyed', keyId: 'current-demo', count: 4 },
            { credentialType: 'organization_admin', format: 'scrypt-v3', keyId: null, count: 1 },
          ],
        },
        preflight: {
          adminSessionSecret: { blockerCount: 1, ready: false, blockerFormats: ['scrypt-v3'] },
          previousCredentialPepper: {
            retiringKeyId: 'previous-demo',
            blockerCount: 0,
            ready: true,
            blockerFormats: ['scrypt-v2', 'scrypt-v4-unkeyed', 'scrypt-v4-keyed:previous-demo'],
          },
        },
      },
    }),
  );

  await page.goto('/?operator=1');
  const operatorPassphrase = page.getByLabel('Central operator passphrase');
  await operatorPassphrase.focus();
  await page.keyboard.type('demo-operator-passphrase');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Unlock operator console' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'System Administration', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Quality controls/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Approval queue' })).toBeVisible();
  await expect(page.getByText('Demo Request Command')).toBeVisible();
  await expectNoAccessibilityViolations(page, testInfo);
  if (testInfo.project.name === 'desktop') {
    await page.setViewportSize({ width: 320, height: 900 });
    await expectNoHorizontalWorkflowLoss(page);
    await page.setViewportSize({ width: 1280, height: 900 });
  }
  await screenshot(page, testInfo.project.name, '07-operator-console');
});
