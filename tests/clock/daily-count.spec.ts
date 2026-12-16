import { day, noon } from '../../src/helpers/clock';
import { expect, test } from '../../src/fixtures';

// spec: specs/phase2-daily.md (the next-day scenario; daily tasks have no UI since 2026-12-03)

test(
  'a count chosen on a started set applies on the next local day',
  { tag: ['@REQ-PROG-02'] },
  async ({ api, catalog, serverClock, user }) => {
    // 1. Clock D0: 4 tasks, one of them started, then the count 5: today's set stays.
    await serverClock(noon(0));
    let token = (await api.login(user)).accessToken;
    const { daily } = await api.setDailyCount(token, 4);
    const task = daily!.tasks.find((t) => t.type === 'CODE_REVIEW');
    const question = catalog.questions.find((q) => task?.params.sectionIds?.includes(q.sectionId));
    await api.checkAnswer(question!.id, await api.correctIndex(question!.id), token);
    const chosen = await api.setDailyCount(token, 5);
    expect(chosen.dailyTaskCount).toBe(5);
    expect(chosen.daily!.tasks).toHaveLength(4);

    // 2. Clock D0+1: a new set of 5, nothing started.
    await serverClock(noon(1));
    token = (await api.login(user)).accessToken;
    const next = (await api.progress(token)).daily!;
    expect(next.date).toBe(day(1));
    expect(next.tasks).toHaveLength(5);
    expect(next.tasks.filter((t) => t.progress > 0)).toEqual([]);
  },
);
