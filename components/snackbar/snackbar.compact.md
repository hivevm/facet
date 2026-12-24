## Purpose
A snackbar briefly tells people what just happened, without interrupting them.

## Usage
- Put one `<h5-compact-snackbar>` at the end of the page and call `show('Copied')`.
- With an action: `show('Theme deleted', { action: 'Undo' })`, then listen to the event `action`.
- Keep the message to one or two lines. Use at most one action.
- Do not use it for errors in a form, they belong to the field, or for anything that people must not miss.
- Use only one snackbar per page, either this one or the Material one. They appear in the same place.
