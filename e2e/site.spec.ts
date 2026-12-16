import { test, expect } from '@playwright/test';

test.describe('southsidediner.net', () => {
  test('home: the hero plays the original film on a loop, with a pause button', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Rise and shine');
    const video = page.locator('[data-hero-video] video');
    await expect(video).toHaveAttribute('poster', '/video/hero-poster.jpg');
    const state = () => video.evaluate((v: HTMLVideoElement) => ({ t: v.currentTime, paused: v.paused, muted: v.muted, loop: v.loop }));
    // Autoplays muted and loops.
    await expect.poll(async () => (await state()).t, { timeout: 10_000 }).toBeGreaterThan(0.5);
    expect(await state()).toMatchObject({ paused: false, muted: true, loop: true });
    // Pause / play.
    await page.getByRole('button', { name: 'Pause the background video' }).click();
    await expect.poll(async () => (await state()).paused).toBe(true);
    await page.getByRole('button', { name: 'Play the background video' }).click();
    await expect.poll(async () => (await state()).paused).toBe(false);
    // The order button and menu link are reachable over the film.
    await expect(page.locator('[data-hero-video] ~ div').getByRole('link', { name: /Order online/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'See the menu' })).toHaveAttribute('href', '/menu');
    expect(errors.filter((e) => !/favicon/i.test(e))).toEqual([]);
  });

  test('desktop cursors are real cursor images (no lag): dot, ring on links, bell on order, handset on phone', async ({ page }) => {
    await page.goto('/');
    const cursorOf = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).cursor);
    expect(await cursorOf('main p')).toContain('/cursors/dot.png');
    expect(await cursorOf('a[href="/menu"]')).toContain('/cursors/link.png');
    expect(await cursorOf('[data-akelt-order]')).toContain('/cursors/bell.png');
    expect(await cursorOf('a[href^="tel:"]')).toContain('/cursors/phone.png');
    // No JavaScript-drawn pointer follows the mouse any more.
    await expect(page.locator('.spatula')).toHaveCount(0);
    for (const f of ['dot', 'link', 'bell', 'phone']) expect((await page.request.get(`/cursors/${f}@2x.png`)).ok()).toBe(true);
  });

  test('home: with reduced motion the film stays still', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    const video = page.locator('[data-hero-video] video');
    await expect(page.getByRole('button', { name: 'Play the background video' })).toBeVisible();
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await ctx.close();
  });

  test('From the kitchen: the strip revolves, takes the arrows, and opens the viewer', async ({ page }) => {
    await page.goto('/');
    const track = page.locator('[data-gallery-track]');
    await track.scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2); // not hovering: it should drift on its own
    const left = () => track.evaluate((e) => e.scrollLeft);
    const a = await left();
    await expect.poll(left, { timeout: 4000 }).toBeGreaterThan(a + 10);

    const b = await left();
    await page.getByRole('button', { name: 'Scroll photos forward' }).click();
    await expect.poll(left, { timeout: 3000 }).toBeGreaterThan(b + 200);

    // Only the real copy is in the accessibility tree (the loop's twins are aria-hidden).
    await expect(page.getByRole('button', { name: /^Pastrami Benedict.*view larger$/ })).toHaveCount(1);
    await page.getByRole('button', { name: /^Pastrami Benedict.*view larger$/ }).click();
    const viewer = page.getByRole('dialog');
    await expect(viewer).toContainText('Pastrami Benedict');
    await expect(viewer).toContainText('7 / 40');
    await page.keyboard.press('ArrowRight');
    await expect(viewer).toContainText('Athenian Breakfast');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(viewer).toContainText('Reuben Tacos');
    await expect(viewer.getByRole('link', { name: /Order/ })).toHaveAttribute('data-akelt-order', '/');
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
  });

  test('phone Back closes the photo viewer and the ordering popup, never the site', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('about:blank'); // stands in for Google / a QR code: nothing else behind the site
    await page.goto('/');
    await page.waitForFunction(() => (window as unknown as { Akelt?: unknown }).Akelt, null, { timeout: 20_000 });
    const plate = page.getByRole('button', { name: /^Pastrami Benedict.*view larger$/ });
    const viewer = page.getByRole('dialog', { name: 'Pastrami Benedict' });
    const ordering = page.getByRole('dialog', { name: /Order online from/ });

    // Back closes the viewer and stays on the page.
    await plate.click();
    await expect(viewer).toBeVisible();
    await page.goBack();
    await expect(viewer).toBeHidden();
    expect(new URL(page.url()).pathname).toBe('/');

    // "Order this" → the ordering popup; Back closes it and stays on the site.
    await plate.click();
    await viewer.getByRole('link', { name: /Order/ }).click();
    await expect(viewer).toBeHidden();
    await expect(ordering).toBeVisible();
    await page.goBack();
    await expect(ordering).toBeHidden();
    expect(new URL(page.url()).pathname).toBe('/');

    // Nothing left behind: one more Back leaves as it normally would.
    await page.goBack();
    expect(page.url()).toBe('about:blank');
    await ctx.close();
  });

  test('Our story links to In the news, which has the awards, video and clippings', async ({ page }) => {
    await page.goto('/story');
    await expect(page.getByRole('heading', { name: /Best Diner 2016/ })).toBeVisible();
    await page.getByRole('link', { name: /In the news/ }).first().click();
    await expect(page).toHaveURL(/\/press$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('In the news');
    await expect(page.getByRole('heading', { name: 'On camera' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Yelp Cleveland/ })).toHaveAttribute('href', /instagram\.com\/reel\//);
    await expect(page.getByRole('heading', { name: 'In print' })).toBeVisible();
    expect(await page.locator('main a[href*="youtube.com"]').count()).toBe(3);
  });

  test('home: story, gallery, visit band with live open state, and receipt all render', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#board-h')).toHaveCount(0); // the split-flap board is gone
    const visit = page.locator('section', { has: page.locator('#visit-h') });
    await expect(visit.getByRole('status')).toContainText(/Open now|Closed|Opens|8 AM/);
    await expect(visit.locator('[data-holidays]')).toHaveText('Closed Easter Sunday, Thanksgiving & Christmas Day');
    // Structured data lists the holiday closures (this year and next) for Google.
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
    const closures = ld.specialOpeningHoursSpecification as { name: string; validFrom: string; opens: string; closes: string }[];
    expect(closures).toHaveLength(6);
    const y = new Date().getFullYear();
    expect(closures).toContainEqual(expect.objectContaining({ name: 'Christmas Day', validFrom: `${y}-12-25`, opens: '00:00', closes: '00:00' }));
    expect(new Set(closures.map((c) => c.name))).toEqual(new Set(['Easter Sunday', 'Thanksgiving', 'Christmas Day']));
    await expect(page.getByRole('heading', { name: 'From the kitchen' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /A real diner/ })).toBeVisible();
    await page.getByLabel('Receipt with address and hours').scrollIntoViewIfNeeded();
    await expect(page.getByLabel('Receipt with address and hours')).toContainText('THANK YOU, COME AGAIN', { timeout: 8000 });
  });

  test('every "Order online" button opens the real ordering page in the popup', async ({ page }) => {
    const akelt = process.env.NEXT_PUBLIC_AKELT_ORIGIN ?? 'http://localhost:3000';
    await page.goto('/');
    await page.waitForFunction(() => (window as unknown as { Akelt?: unknown }).Akelt, null, { timeout: 20_000 });
    // React renders a bare data-akelt-order as "true"; every marker must carry a real path.
    const markers = await page.$$eval('[data-akelt-order]', (els) => els.map((e) => e.getAttribute('data-akelt-order')));
    expect(markers.length).toBeGreaterThan(2);
    expect(markers.every((m) => m === '/')).toBe(true);
    await page.getByRole('banner').getByRole('link', { name: 'Order online' }).click();
    await expect(page.getByRole('dialog', { name: /Order online from/ })).toBeVisible();
    await expect(page.locator('iframe.akelt-frame')).toHaveAttribute('src', `${akelt}/`);
    await expect(page.frameLocator('iframe.akelt-frame').getByRole('heading', { level: 1 })).toContainText('Southside Diner', { timeout: 20_000 });
    expect(page.url()).not.toContain('akelt'); // visitor never left the diner site
  });

  test('menu page renders the Akelt menu with prices', async ({ page }) => {
    await page.goto('/menu');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('The menu');
    await expect(page.getByText('Corned Beef Hash & Eggs').first()).toBeVisible();
    await expect(page.getByText(/\$\d+\.\d{2}/).first()).toBeVisible();
  });

  test('the contact form and job applications land in the Akelt inbox; bad input and bots are refused', async ({ page, request }) => {
    const MOCK = 'http://127.0.0.1:54321';
    const inbox = async (name: string) =>
      (await (await request.get(`${MOCK}/rest/v1/site_messages?select=*&name=eq.${encodeURIComponent(name)}`, { headers: { apikey: 'mock-anon-key' } })).json()) as {
        kind: string; subject: string | null; body: string | null; phone: string | null; fields: Record<string, string>; source: string | null;
      }[];
    const stamp = Date.now();

    // The real form, in a browser.
    await page.goto('/contact');
    await page.getByLabel(/Name/).fill(`E2E Contact ${stamp}`);
    await page.getByLabel(/Phone/).fill('4405551234');
    await page.getByLabel(/Message/).fill('Hello from the test suite');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText("Thanks — we'll get back to you soon.")).toBeVisible();
    const [msg] = await inbox(`E2E Contact ${stamp}`);
    expect(msg).toMatchObject({ kind: 'contact', body: 'Hello from the test suite', phone: '4405551234' });

    // A job application (API, fresh "IP" so the per-IP rate limit from earlier runs doesn't apply).
    const headers = { 'x-forwarded-for': `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` };
    const ok = await request.post('/api/jobs', {
      headers,
      data: { name: `E2E Applicant ${stamp}`, phone: '4405559876', position: 'Cook', schedule: 'Full time', experience: '6 years', why: 'Flat-top master' },
    });
    expect(ok.status()).toBe(200);
    const [app] = await inbox(`E2E Applicant ${stamp}`);
    expect(app).toMatchObject({ kind: 'job', subject: 'Cook', body: 'Flat-top master', fields: { Schedule: 'Full time', Experience: '6 years' } });

    const bad = await request.post('/api/jobs', { headers, data: { name: 'x', phone: '', position: 'CEO' } });
    expect(bad.status()).toBe(400);
    const bot = await request.post('/api/contact', { headers, data: { website: 'spam', name: `Bot ${stamp}`, message: 'y', email: 'a@b.c' } });
    expect((await bot.json()).ok).toBe(true); // honeypot swallowed silently…
    expect(await inbox(`Bot ${stamp}`)).toHaveLength(0); // …and never delivered
  });

  test('old Webflow URLs redirect; sitemap, robots and structured data exist', async ({ request, page }) => {
    for (const [from, to] of [
      ['/gallery', '/story'], ['/reservation', '/contact'], ['/parties', '/contact'],
      ['/blog/we-have-updated-our-overall-menu-enjoy', '/story'], ['/template-information/licensing', '/'],
    ]) {
      const r = await request.get(from, { maxRedirects: 0 });
      expect([301, 308], from).toContain(r.status());
      expect(new URL(r.headers().location, 'http://x').pathname, from).toBe(to);
    }
    expect((await request.get('/sitemap.xml')).ok()).toBe(true);
    expect((await request.get('/robots.txt')).ok()).toBe(true);
    await page.goto('/');
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(ld!)['@type']).toBe('Restaurant');
  });

  test('phone: mobile nav opens; the film sits above the headline, not under it', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
    await page.getByRole('button', { name: 'Close menu' }).click();
    const film = (await page.locator('[data-hero-video]').boundingBox())!;
    const h1 = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    expect(film.width).toBe(390);
    expect(h1.y).toBeGreaterThanOrEqual(film.y + film.height - 1);
    await ctx.close();
  });

  test('phone: Call / Order / Directions bar slides up after the hero', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto('/');
    const bar = page.getByRole('navigation', { name: 'Quick actions' });
    await expect(bar).not.toBeInViewport(); // slid off-screen (and inert) over the hero
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect(bar.getByRole('link', { name: 'Call' })).toHaveAttribute('href', 'tel:+14408426888');
    await expect(bar.getByRole('link', { name: 'Directions' })).toHaveAttribute('href', /google\.com\/maps/);
    await expect(bar.getByRole('link', { name: /Order online/ })).toBeInViewport();
    await expect(page.locator('header .nav-order')).toBeHidden(); // no duplicate Order button
    await ctx.close();
  });

});
