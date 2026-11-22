import {
  MAX_CONTENT_LENGTH,
  MAX_GUEST_HISTORY_TURNS,
  MAX_MODEL_TURN_LENGTH,
} from "@/lib/limits";

const fits = ({ role, content }) =>
  typeof content === "string" &&
  content.trim().length > 0 &&
  content.length <=
    (role === "user" ? MAX_CONTENT_LENGTH : MAX_MODEL_TURN_LENGTH);

/**
 * The prior turns to send with a guest message: the most recent completed
 * turns that fit the limits POST /api/chat enforces, as `{ role, content }`.
 *
 * Walks back from the newest turn and stops at the turn limit or at the first
 * turn that is too long, then drops a leading model turn so the window starts
 * with "user". The thread only holds completed exchanges (user, model, ...),
 * so the result alternates and ends with "model". Older turns stay visible in
 * the thread; they just leave the AI's context.
 *
 * @param {{ role: "user" | "model", content: string, pending?: boolean }[]} thread
 * @returns {{ role: "user" | "model", content: string }[]}
 */
export function selectGuestHistory(thread) {
  const turns = thread
    .filter((turn) => !turn.pending)
    .map(({ role, content }) => ({ role, content }));

  let start = turns.length;
  while (
    start > 0 &&
    turns.length - start < MAX_GUEST_HISTORY_TURNS &&
    fits(turns[start - 1])
  ) {
    start--;
  }
  if (start < turns.length && turns[start].role !== "user") start++;

  return turns.slice(start);
}
