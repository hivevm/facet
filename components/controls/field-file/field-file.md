## Purpose
A file field takes one file for a form. It is a field like the others: the chosen file is a chip in
the place of the value, the button after it chooses the file, and the clear button removes it, see
[Fields](../fields.md). For several files, or a large area to drop them onto, use the
[file area](../area-file/area-file.md).

## Usage
- Every file field needs a label.
- Say in the supporting text which files are accepted, for example "PDF, up to 5 MB". The field
  checks `accept` and `max-size` and tells why a file was not taken.
- A new file replaces the chosen one. A file can also be dropped onto the field, or chosen with a
  press into it.
- The chip shows the name of the file, its size is its title.
- **Icon**: `<svg slot="leading-icon">` explains the field. The clear button appears with a file,
  unless the field is `required`.
- **filled** is the default in forms, **outlined** for many fields or a colored background.
- Material 3 has no file field. Its look follows the text field, with an input chip for the file.

## File
`accept` works as with a native file input: extensions and types, separated by commas. `max-size` is
in bytes.

## Attributes
`accept` and `max-size`, besides `name`, `label`, `supporting`, `error`, `required`, `disabled` and
`variant`. It has no `readonly`, as a native file input. See [Fields](../fields.md) and
[CMP-read-only-and-hints](../../../docs/adr/CMP-read-only-and-hints.md).

```html
<h5-field-file label="Contract" name="contract" accept=".pdf" max-size="5000000"></h5-field-file>
```

The property `file` is the chosen `File`, or `null`. It is the entry of the field in the form:
`formData.get('contract')`. The form has to be sent with `enctype="multipart/form-data"`, as with a
native file input. The application can also set `file`, for example to `null` to empty the field.
