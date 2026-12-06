// tool.call results as core hands them to a hook, with the texts copied from
// the Claude Code bundle: 2.1.296's, and below them those 2.1.337 added. A
// refusal at the permission prompt and an Esc are errors to core, told apart
// only by their text.

const REJECTED =
  "The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file)."

// What core answers when it raised the error itself: the text the model
// reads, and the same with "Error: " as the stored result.
export const coreError = (text: string) => ({ ref: 1, isError: true as const, result: `Error: ${text}`, text })

// No (or Esc) at the permission prompt.
export const DECLINED = coreError(`${REJECTED} STOP what you are doing and wait for the user to tell you how to proceed.`)

// No, with a reason typed for Claude.
export const declinedSaying = (reason: string) => coreError(`${REJECTED} To tell you how to proceed, the user said:\n${reason}`)

// A deny rule in the person's settings.
export const RULE_DENIED = coreError('Permission to use Bash with command rm x has been denied.')

// A call the person's Esc dropped before it answered.
export const INTERRUPTED = coreError('[Request interrupted by user for tool use]')

// A Bash command the person's Esc cut while it ran: its own output, then
// Bash's marker.
export const ABORTED_OUTPUT = 'compiling...\n<error>Command was aborted before completion</error>'

// Added in 2.1.337. Calls that never ran or never finished, with nobody's
// refusal: none of them is the tool failing.

// An approval request that expired with no answer.
export const APPROVAL_EXPIRED = coreError(
  "[Tool call not completed: an approval request expired with no answer, so the action awaiting approval did not run. Nobody refused it, so this is not the user's decision; ask again if it is still needed.]",
)

// A message from the person arrived before the call was put to them.
export const NOT_RUN = coreError(
  '[Tool call not run: a message from the user arrived first, so the user was not asked about this call. The call had no effects.]',
)

// A Code Mode script's call made after the script had returned.
export const NOT_MADE = coreError(
  '[Tool call not made: the script that started this code has returned and none of its calls is still running, and after that the code it left behind can make no more calls. Nobody stopped or declined this call. To run these steps, await them inside one script.]',
)

// A session copied from another before that one recorded the call's result.
export const NOT_IN_THIS_COPY = coreError(
  "[Tool call result not in this copy: this session was copied from another session before that session recorded this call's result. The call may have finished there, may still be running there, or may never have run. Check whether it took effect before relying on it or running it again.]",
)

// An agent cut short because the session ended.
export const SESSION_ENDED = coreError(
  '[Request interrupted: the session ended before this agent finished. Nobody asked it to stop.]',
)

// Added in 2.1.337. Calls refused, though not at the permission prompt.

// A safety monitor blocked the turn.
export const SAFETY_MONITOR = coreError(
  'A safety monitor blocked this turn, so this tool call was cancelled. If it had already started, some of its effects may have happened.',
)

// A call that needs the person's answer in a turn they did not open. The
// bundle's template ends with the waiting ask's own message; this one is made up.
export const NEEDS_ANSWER = coreError(
  "This call was denied and did not run. It needs the user's answer, and the user has not written since something other than their message opened a turn, so nobody may be here to give one. You can go on with work that needs no approval. The user reads your reply when they come back: if it says what is waiting, they can tell you whether to go ahead, and after their message you can make the call again. What is waiting: Claude wants to run rm -rf build",
)

// The line 2.1.337 puts before a refusal whose reason quotes content other
// people wrote into an artifact.
export const AUTHORED_BY_OTHERS = '<artifact-content-authored-by-others/>\n'

// A refusal in a session nobody can answer prompts in, as the bundle builds it
// with that line first. Its last words are the ask's own, made up here.
export const NO_APPROVAL_SURFACE_QUOTING_OTHERS = coreError(
  `${AUTHORED_BY_OTHERS}Permission for this tool use was denied. It requires approval, and this session has no approval surface — nobody can answer a permission prompt here — so it was denied automatically. The action was NOT performed; do not claim it succeeded, and do not retry it: this action, and anything else that requires approval, will be denied the same way for the rest of this session. Tell the user what was blocked and why you needed it, then continue with the parts of the task that do not require approval. What required approval: Edit notes.md`,
)
