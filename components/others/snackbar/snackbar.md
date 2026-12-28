## Purpose
A snackbar briefly tells people what just happened, without interrupting them.

## Usage
- Put one `<h5-snackbar>` at the end of the page and call `show('Copied')`.
- With an action: `show('Theme deleted', { action: 'Undo' })`, then listen to the event `action`.
- Keep the message to one or two lines. Use at most one action.
- Do not use it for errors in a form, they belong to the field, or for anything that people must not
  miss.

Colors, heights and text sizes follow the Material 3 tokens. Width, distance to the window and
duration are our own choice.
