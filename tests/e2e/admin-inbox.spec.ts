// spec: specs/phase2-admin-tabs.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { uniqueText } from '../../src/helpers/data';

test.describe('Admin inbox', () => {
  test(
    'bugs, feedback and comments are one list, newest first',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, user, catalog }) => {
      // 1. Create bug A, feedback B, comment C, bug D, in this order, each with the marker
      const marker = uniqueText('inbox');
      const a = await api.sendBugReport(`${marker} a`);
      const b = await api.sendFeedback(4, undefined, `${marker} b`);
      const c = await api.postComment(user.token, catalog.questions[0]!.id, `${marker} c`);
      const d = await api.sendBugReport(`${marker} d`);

      // 2. Open the inbox narrowed to the marker
      await admin.openInbox(marker);
      await expect
        .poll(() => admin.rowKeys())
        .toEqual([`bug:${d.id}`, `comment:${c.id}`, `feedback:${b.id}`, `bug:${a.id}`]);
    },
  );

  test(
    'each type chip shows only its kind',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, user, catalog }) => {
      // 1. Create one marked bug, feedback and comment; open the inbox
      const marker = uniqueText('inbox');
      const bug = await api.sendBugReport(marker);
      const feedback = await api.sendFeedback(4, undefined, marker);
      const comment = await api.postComment(user.token, catalog.questions[0]!.id, marker);
      await admin.openInbox(marker);
      await expect(admin.inboxRows).toHaveCount(3);
      await expect(admin.filter('all')).toHaveAttribute('data-state', 'active');

      // 2. Click each kind's chip
      const kinds = [
        ['bug', bug.id],
        ['feedback', feedback.id],
        ['comment', comment.id],
      ] as const;
      for (const [kind, id] of kinds) {
        await admin.filter(kind).click();
        await expect(admin.page).toHaveURL((url) => url.searchParams.get('type') === kind);
        await expect(admin.filter(kind)).toHaveAttribute('data-state', 'active');
        await expect.poll(() => admin.rowKeys()).toEqual([`${kind}:${id}`]);
      }

      // 3. Click the all chip
      await admin.filter('all').click();
      await expect(admin.page).toHaveURL((url) => !url.searchParams.has('type'));
      await expect(admin.inboxRows).toHaveCount(3);
    },
  );

  test(
    'chip counts are the rows of each kind in the current status',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, adminToken, user, catalog }) => {
      // 1. Create an open bug, a closed bug, a feedback and a comment; scope the lists to the marker
      const marker = uniqueText('inbox');
      await api.sendBugReport(`${marker} open`);
      const closed = await api.sendBugReport(`${marker} closed`);
      await api.setBugStatus(adminToken, closed.id, 'done');
      await api.sendFeedback(4, undefined, marker);
      await api.postComment(user.token, catalog.questions[0]!.id, marker);
      await admin.scopeInboxTo(marker);
      await admin.openInbox(marker);
      await expect.poll(() => admin.chipCounts()).toEqual([3, 1, 1, 1, 0]);

      // 2. Select the closed status
      await admin.status.selectOption('done');
      await expect.poll(() => admin.chipCounts()).toEqual([1, 1, 0, 0, 0]);

      // 3. Select every status
      await admin.status.selectOption('all');
      await expect.poll(() => admin.chipCounts()).toEqual([4, 2, 1, 1, 0]);
    },
  );

  test(
    'the status select defaults to Відкриті and narrows the list',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, adminToken }) => {
      // 1. Create an open bug O and a closed bug X; open the inbox without touching the select
      const marker = uniqueText('inbox');
      const o = await api.sendBugReport(`${marker} o`);
      const x = await api.sendBugReport(`${marker} x`);
      await api.setBugStatus(adminToken, x.id, 'done');
      await admin.openInbox(marker);
      await expect(admin.status).toHaveValue('open');
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${o.id}`]);

      // 2. Select the closed status
      await admin.status.selectOption('done');
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${x.id}`]);
      await expect(admin.row('bug', x.id).head).toHaveAttribute('data-state', 'done');

      // 3. Select every status
      await admin.status.selectOption('all');
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${x.id}`, `bug:${o.id}`]);
    },
  );

  test(
    'a row expands to its body and the actions of its kind',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, user, catalog }) => {
      // 1. Create a two-line bug, feedback and comment; every row starts collapsed, one line shown
      const marker = uniqueText('inbox');
      const second = uniqueText('body');
      const text = `${marker}\n${second}`;
      const bug = await api.sendBugReport(text);
      const feedback = await api.sendFeedback(4, undefined, text);
      const comment = await api.postComment(user.token, catalog.questions[0]!.id, text);
      await admin.openInbox(marker);
      const bugRow = admin.row('bug', bug.id);
      const feedbackRow = admin.row('feedback', feedback.id);
      const commentRow = admin.row('comment', comment.id);
      await expect(admin.inboxRows).toHaveCount(3);
      for (const row of [bugRow, feedbackRow, commentRow]) {
        await expect(row.item).toContainText(marker);
        await expect(row.item).not.toContainText(second);
        await expect(row.toggle).toHaveAttribute('aria-expanded', 'false');
      }

      // 2. Expand the bug
      await bugRow.toggle.click();
      await expect(bugRow.toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(bugRow.item).toContainText(second);
      await expect(admin.bugToggle(bug.id)).toBeVisible();

      // 3. Expand the feedback: the bug collapses
      await feedbackRow.toggle.click();
      await expect(feedbackRow.item).toContainText(second);
      await expect(admin.feedbackToggle).toBeVisible();
      await expect(bugRow.toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(admin.bugToggle(bug.id)).toHaveCount(0);

      // 4. Expand the comment
      await commentRow.toggle.click();
      await expect(commentRow.item).toContainText(second);
      await expect(admin.commentContext).toBeVisible();
      await expect(admin.commentDelete).toBeVisible();
      await expect(admin.commentDelete).toHaveAttribute('data-state', 'idle');
      await expect(admin.commentBan).toBeVisible();
      await expect(admin.commentBan).toHaveAttribute('data-state', 'idle');

      // 5. Click the comment's toggle again: it collapses
      await commentRow.toggle.click();
      await expect(commentRow.toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(admin.commentDelete).toHaveCount(0);
    },
  );

  test(
    'the search narrows the list by text and shows the empty note on no match',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin }) => {
      // 1. Create a marked bug and a marked feedback; open the inbox
      const marker = uniqueText('inbox');
      const bug = await api.sendBugReport(`${marker} alpha`);
      const feedback = await api.sendFeedback(4, undefined, `${marker} bravo`);
      await admin.openInbox(marker);
      await expect
        .poll(() => admin.rowKeys())
        .toEqual([`feedback:${feedback.id}`, `bug:${bug.id}`]);

      // 2. Search for the bug's text in upper case
      await admin.search.fill(`${marker} alpha`.toUpperCase());
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${bug.id}`]);

      // 3. Search for a text no row has
      await admin.search.fill(`${marker} no-such-row`);
      await expect(admin.inboxEmpty).toBeVisible();
      await expect(admin.inboxRows).toHaveCount(0);
    },
  );

  test(
    'the search also matches the route and the author',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, user }) => {
      // 1. Send a bug as a user with a unique name, from a unique route; neither is in the text
      const author = uniqueText('author');
      const route = `/${uniqueText('route')}`;
      await api.updateDisplayName(user.token, author);
      const bug = await api.sendBugReport(uniqueText('plain'), user.token, route);

      // 2. Search by the route
      await admin.openInbox(route);
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${bug.id}`]);

      // 3. Search by the author
      await admin.search.fill(author);
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${bug.id}`]);
    },
  );

  test(
    '«Закрити вибрані» closes the ticked bug and feedback, nothing else',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin }) => {
      // 1. Create a bug and a feedback to tick and a bug U that is never ticked
      const marker = uniqueText('inbox');
      const bug = await api.sendBugReport(`${marker} take`);
      const feedback = await api.sendFeedback(4, undefined, `${marker} take`);
      const untouched = await api.sendBugReport(`${marker} take untouched`);
      await admin.openInbox(marker);
      await expect
        .poll(() => admin.rowKeys())
        .toEqual([`bug:${untouched.id}`, `feedback:${feedback.id}`, `bug:${bug.id}`]);
      await expect(admin.closeSelected).toBeDisabled();

      // 2. Tick the bug and the feedback
      await admin.row('bug', bug.id).select.click();
      await admin.row('feedback', feedback.id).select.click();
      await expect(admin.closeSelected).toBeEnabled();

      // 3. Click «Закрити вибрані»: only U stays in the open list
      await admin.closeSelected.click();
      await expect.poll(() => admin.rowKeys()).toEqual([`bug:${untouched.id}`]);

      // 4. Show every status: the ticked two are done, U is open
      await admin.status.selectOption('all');
      await expect(admin.row('bug', bug.id).head).toHaveAttribute('data-state', 'done');
      await expect(admin.row('feedback', feedback.id).head).toHaveAttribute('data-state', 'done');
      await expect(admin.row('bug', untouched.id).head).toHaveAttribute('data-state', 'open');
    },
  );

  test(
    'deleting a comment needs a second click',
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, user, catalog }) => {
      // 1. Post a marked comment and expand its row
      const marker = uniqueText('inbox');
      const questionId = catalog.questions[0]!.id;
      const comment = await api.postComment(user.token, questionId, marker);
      const texts = async () => (await api.comments(questionId)).map((item) => item.text);
      await admin.openInbox(marker);
      const row = admin.row('comment', comment.id);
      await row.toggle.click();
      await expect(admin.commentDelete).toHaveAttribute('data-state', 'idle');

      // 2. Click delete once: it only asks for confirmation
      await admin.commentDelete.click();
      await expect(admin.commentDelete).toHaveAttribute('data-state', 'confirm');
      expect(await texts()).toContain(marker);

      // 3. Load the inbox again: the comment is still there, so the first click sent nothing
      await admin.openInbox(marker);
      await expect(row.head).toBeVisible();
      await row.toggle.click();
      await expect(admin.commentDelete).toHaveAttribute('data-state', 'idle');

      // 4. Click delete twice: the comment is gone from the list and from the API
      await admin.commentDelete.click();
      await expect(admin.commentDelete).toHaveAttribute('data-state', 'confirm');
      await admin.commentDelete.click();
      await expect(row.head).toHaveCount(0);
      await expect.poll(texts).not.toContain(marker);
    },
  );

  test(
    "banning a comment's author needs a second click",
    { tag: ['@REQ-ADM-08'] },
    async ({ api, admin, adminToken, user, catalog }) => {
      // 1. Post a marked comment and expand its row
      const marker = uniqueText('inbox');
      const comment = await api.postComment(user.token, catalog.questions[0]!.id, marker);
      const bannedEmails = async () => (await api.chatBans(adminToken)).map((ban) => ban.email);
      await admin.openInbox(marker);
      const row = admin.row('comment', comment.id);
      await row.toggle.click();
      await expect(admin.commentBan).toHaveAttribute('data-state', 'idle');

      // 2. Click ban once: it only asks for confirmation
      await admin.commentBan.click();
      await expect(admin.commentBan).toHaveAttribute('data-state', 'confirm');
      expect(await bannedEmails()).not.toContain(user.email);

      // 3. Load the inbox again: the author is not banned, so the first click sent nothing
      await admin.openInbox(marker);
      await row.toggle.click();
      await expect(admin.commentBan).toHaveAttribute('data-state', 'idle');

      // 4. Click ban twice: the author is banned
      await admin.commentBan.click();
      await expect(admin.commentBan).toHaveAttribute('data-state', 'confirm');
      await admin.commentBan.click();
      await expect(admin.commentBan).toHaveAttribute('data-state', 'done');
      await expect.poll(bannedEmails).toContain(user.email);
    },
  );
});
