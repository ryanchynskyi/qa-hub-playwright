import type { ApiClient } from '../api/client';
import type { Catalog, CommentView } from '../api/schemas';

/**
 * The owner's comment, named or anonymous, on a question no test comments on. Posted once per
 * database and left there: the owner is one account for every test, and an account may post only 5
 * comments a minute. Read it, try to ban or vote on it, never delete it.
 */
export async function ownerComment(
  api: ApiClient,
  adminToken: string,
  catalog: Catalog,
  { anonymous = false } = {},
): Promise<{ questionId: string; comment: CommentView }> {
  const questionId = catalog.questions.at(-50)!.id;
  const { items } = await api.commentList(questionId, { token: adminToken });
  const posted = items.find((item) => item.mine && (item.author === null) === anonymous);
  const comment =
    posted ?? (await api.postComment(adminToken, questionId, 'From the owner', { anonymous }));
  return { questionId, comment };
}
