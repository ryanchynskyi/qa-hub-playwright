// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { readGuest } from '../../src/helpers/guest-storage';
import { findGroup } from '../../src/helpers/recall';

test.describe('REC-07 Session result', () => {
  test(
    'finishing early shows the counts, XP, weak cards and the AI-soon row',
    { tag: ['@REQ-REC-07'] },
    async ({ page, api, recall }) => {
      // 1. Guest: goto recall
      await recall.goto();
      await expect(recall.setup).toBeVisible();
      await expect(recall.aiSoon).toHaveCount(0);

      // 2. Click start
      await recall.start.click();
      await expect(recall.card).toBeVisible();
      await expect(recall.aiSoon).toHaveCount(0);

      // 3. Rate K=5, P=3, D=1; the AI row is not on the card's back either
      const k = await recall.currentCardId();
      await recall.showAnswer();
      await expect(recall.aiSoon).toHaveCount(0);
      await recall.rateCard(5);
      const p = await recall.rateNext(3);
      const d = await recall.rateNext(1);
      await expect(recall.finish).toBeVisible();
      await expect(recall.finish).toBeEnabled();

      // 4. Click finish
      await recall.finish.click();
      await expect(recall.doneCount).toHaveAttribute('data-value', '3');
      await expect(recall.knowCount).toHaveAttribute('data-value', '1');
      await expect(recall.knowCount).toHaveAttribute('data-total', '3');
      for (const key of ['know', 'partly', 'dontknow'] as const) {
        await expect(recall.scale(key)).toHaveAttribute('data-value', '1');
        await expect(recall.scale(key)).toHaveAttribute('data-total', '3');
      }
      await expect(recall.average).toHaveAttribute('data-value', '3.0');
      const total = ((await readGuest(page))?.xpLog ?? []).reduce((sum, e) => sum + e.amount, 0);
      await expect(recall.xpGain).toHaveAttribute('data-value', String(total));
      await expect(recall.aiSoon).toBeVisible();

      // 5. The weak rows
      await expect(recall.lowRows).toHaveCount(2);
      await expect(recall.lowRow(k)).toHaveCount(0);
      await expect(recall.lowRow(p)).toHaveAttribute('data-value', '3');
      await expect(recall.lowRow(p)).toHaveAttribute('data-state', 'partly');
      // «Частково · повернеться через 3 дні»: the only number after the rating's name
      await expect(recall.lowRow(p)).toContainText(/· \D+3 \D/);
      await expect(recall.lowRow(d)).toHaveAttribute('data-value', '1');
      await expect(recall.lowRow(d)).toHaveAttribute('data-state', 'dont');
      const cards = await api.recallCards();
      for (const id of [p, d]) {
        const card = cards.find((c) => c.id === id)!;
        await expect(recall.lowTheory(id)).toHaveAttribute(
          'href',
          `/kb/${card.topicId}/${card.chapterId}`,
        );
      }
    },
  );

  test(
    'after the last card the result counts a returned card once; no redo without weak cards',
    { tag: ['@REQ-REC-07'] },
    async ({ api, recall }) => {
      // 1. Guest: a chapter with exactly 1 card
      const chapter = findGroup(await api.recallCards(), 'chapterId', (c) => c.length === 1);
      const x = chapter.cards[0]!.id;
      await recall.goto(`ch/${chapter.id}`);
      await recall.start.click();
      await expect(recall.card).toHaveAttribute('data-key', x);

      // 2. Rate 1: the same card comes back
      await recall.rateNext(1);
      await expect(recall.card).toHaveAttribute('data-key', x);
      await expect(recall.card).toHaveAttribute('data-state', 'front');

      // 3. Rate 5, without clicking finish
      await recall.rateNext(5);
      await expect(recall.done).toBeVisible();
      await expect(recall.finish).toHaveCount(0);
      await expect(recall.doneCount).toHaveAttribute('data-value', '1');
      await expect(recall.knowCount).toHaveAttribute('data-value', '1');
      await expect(recall.knowCount).toHaveAttribute('data-total', '1');
      await expect(recall.scale('know')).toHaveAttribute('data-value', '1');
      await expect(recall.scale('partly')).toHaveAttribute('data-value', '0');
      await expect(recall.scale('dontknow')).toHaveAttribute('data-value', '0');
      await expect(recall.lowRows).toHaveCount(0);
      await expect(recall.redo).toHaveCount(0);
      await expect(recall.again).toBeVisible();
    },
  );

  test(
    'the verdict follows the share of «Знаю» at the 50 % and 80 % borders',
    { tag: ['@REQ-REC-07'] },
    async ({ recall }) => {
      const expectKnow = async (known: number, total: number): Promise<void> => {
        await expect(recall.knowCount).toHaveAttribute('data-value', String(known));
        await expect(recall.knowCount).toHaveAttribute('data-total', String(total));
      };
      const nextSession = async (ratings: number[]): Promise<void> => {
        await recall.again.click();
        await recall.nextNew.click();
        await recall.session(ratings);
      };

      // 1. Guest: one card rated 3 (0 of 1)
      await recall.goto();
      await recall.start.click();
      await recall.session([3]);
      await expectKnow(0, 1);
      const low = await recall.verdict.innerText();

      // 2. 1 of 2
      await nextSession([5, 3]);
      await expectKnow(1, 2);
      await expect(recall.verdict).not.toHaveText(low);
      const mid = await recall.verdict.innerText();

      // 3. 1 of 1
      await nextSession([5]);
      await expectKnow(1, 1);
      await expect(recall.verdict).not.toHaveText(low);
      await expect(recall.verdict).not.toHaveText(mid);
      const high = await recall.verdict.innerText();

      // 4. 4 of 5
      await nextSession([5, 5, 5, 5, 3]);
      await expectKnow(4, 5);
      await expect(recall.verdict).toHaveText(high);

      // 5. 3 of 4
      await nextSession([5, 5, 5, 3]);
      await expectKnow(3, 4);
      await expect(recall.verdict).toHaveText(mid);
    },
  );

  test(
    'redo takes the weak cards only; «Ще сесія» and «До дашборду» leave the result',
    { tag: ['@REQ-REC-07'] },
    async ({ page, recall, shell }) => {
      // 1. Guest: K=5, P=3, D=1
      await recall.goto();
      await recall.start.click();
      const [, p, d] = await recall.session([5, 3, 1]);
      await expect(recall.redo).toBeVisible();
      await expect(recall.redo).toHaveAttribute('data-value', '2');

      // 2. Click redo
      await recall.redo.click();
      await expect(recall.card).toBeVisible();
      await expect(recall.progress).toHaveAttribute('data-total', '2');
      await expect(recall.card).toHaveAttribute('data-key', new RegExp(`^(${p}|${d})$`));

      // 3. Rate both 5
      const ids = await recall.session([5, 5]);
      expect(ids.sort()).toEqual([p, d].sort());
      await expect(recall.redo).toHaveCount(0);

      // 4. Click again
      await recall.again.click();
      await expect(recall.caughtUp).toBeVisible();
      await expect(recall.done).toHaveCount(0);

      // 5. Next new cards, to the dashboard and back to Recall
      await recall.nextNew.click();
      await recall.session([3]);
      await recall.toDashboard.click();
      await expect(page).toHaveURL('dash');
      await shell.link('recall').click();
      await expect(recall.caughtUp).toBeVisible();
      await expect(recall.done).toHaveCount(0);
    },
  );
});
