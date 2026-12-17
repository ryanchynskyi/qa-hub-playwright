// spec: specs/phase3-account.md
import { bearer, expectError } from '../../src/api/client';
import { day, noon } from '../../src/helpers/clock';
import { expect, test } from '../../src/fixtures';

test(
  'the time zone lock ends exactly a day after the change',
  { tag: ['@REQ-AUTH-15'] },
  async ({ api, serverClock, user }) => {
    // 1. Clock D0 12:00 Kyiv: the first change.
    await serverClock(noon(0));
    await api.setTimeZone((await api.login(user)).accessToken, 'Asia/Tokyo');

    // 2. A minute before the day is over: still locked.
    await serverClock(`${day(1)}T09:59:00Z`);
    let token = (await api.login(user)).accessToken;
    const early = await api.raw.patch('me', {
      data: { timeZone: 'Europe/London' },
      headers: bearer(token),
    });
    await expectError(early, 429, 'tz_cooldown');

    // 3. A minute after: the lock is off and the zone changes again.
    await serverClock(`${day(1)}T10:01:00Z`);
    token = (await api.login(user)).accessToken;
    expect((await api.account(token)).timeZoneLockedUntil).toBeNull();
    await api.setTimeZone(token, 'Europe/London');
    expect((await api.account(token)).timeZone).toBe('Europe/London');
  },
);
