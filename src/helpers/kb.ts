import type { Catalog } from '../api/schemas';

/** Chapters of a topic, in the order the knowledge base lists them. */
export const chaptersOf = (catalog: Catalog, topicId: string): Catalog['chapters'] =>
  catalog.chapters.filter((c) => c.topicId === topicId).sort((a, b) => a.order - b.order);

export const questionsOf = (catalog: Catalog, chapterId: string): Catalog['questions'] =>
  catalog.questions.filter((q) => q.chapterId === chapterId);

export const cardsOf = (catalog: Catalog, chapterId: string): Catalog['recallCards'] =>
  catalog.recallCards.filter((c) => c.chapterId === chapterId);
