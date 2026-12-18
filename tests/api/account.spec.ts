// spec: specs/phase3-account.md (API tests)
import { bearer, expectError } from '../../src/api/client';
import { expect, test } from '../../src/fixtures';

const DAY_MS = 24 * 60 * 60 * 1000;

test.describe('AUTH-15 Time zone', () => {
  test(
    'the time zone changes once, a second change within a day is tz_cooldown',
    { tag: ['@REQ-AUTH-15'] },
    async ({ api, user }) => {
      const fresh = await api.account(user.token);
      expect(fresh.timeZone).toBe('Europe/Kyiv');
      expect(fresh.timeZoneLockedUntil).toBeNull();

      const before = Date.now();
      await api.setTimeZone(user.token, 'Asia/Tokyo');
      const changed = await api.account(user.token);
      expect(changed.timeZone).toBe('Asia/Tokyo');
      // Web server and tests share the machine's clock; a minute covers a slow answer.
      expect(Math.abs(changed.timeZoneLockedUntil! - before - DAY_MS)).toBeLessThan(60_000);

      const second = await api.raw.patch('me', {
        data: { timeZone: 'Europe/London' },
        headers: bearer(user.token),
      });
      await expectError(second, 429, 'tz_cooldown');
      expect((await api.account(user.token)).timeZone).toBe('Asia/Tokyo');
    },
  );

  test(
    'the lock holds the zone only: a save that repeats it still changes the name',
    { tag: ['@REQ-AUTH-15'] },
    async ({ api, user }) => {
      await api.setTimeZone(user.token, 'Asia/Tokyo');
      const res = await api.raw.patch('me', {
        data: { timeZone: 'Asia/Tokyo', displayName: 'PW Renamed' },
        headers: bearer(user.token),
      });
      expect(res.status()).toBe(200);
      expect((await api.account(user.token)).displayName).toBe('PW Renamed');
    },
  );

  test(
    'an unknown time zone is refused and does not start the lock',
    { tag: ['@REQ-AUTH-15'] },
    async ({ api, user }) => {
      const res = await api.raw.patch('me', {
        data: { timeZone: 'Mars/Olympus' },
        headers: bearer(user.token),
      });
      await expectError(res, 400, 'bad_request');
      expect(await api.account(user.token)).toMatchObject({
        timeZone: 'Europe/Kyiv',
        timeZoneLockedUntil: null,
      });
    },
  );
});

test.describe('AUTH-17 Name on the leaderboard', () => {
  test(
    'a new account is listed by name and cannot hide it',
    { tag: ['@REQ-AUTH-17'] },
    async ({ api, user }) => {
      expect((await api.account(user.token)).showOnLeaderboard).toBe(true);
      const res = await api.raw.patch('me', {
        data: { showOnLeaderboard: false },
        headers: bearer(user.token),
      });
      await expectError(res, 400, 'bad_request');
      expect((await api.account(user.token)).showOnLeaderboard).toBe(true);
    },
  );
});
