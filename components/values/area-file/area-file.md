## Purpose
A file area lets people choose files for a form, with a button or by dropping them onto it. The
chosen files are chips in the area, with name and size, each with a button that removes it. For one
file in a line like the other fields, use the [file field](../field-file/field-file.md).

## Usage
- Every file area needs a label.
- Say in the supporting text which files are accepted, for example "PDF, up to 5 MB". The field
  checks `accept` and `max-size` and tells why a file was not added.
- With `multiple`, people add files one after another. Without it, a new file replaces the chosen
  one.
- Material 3 has no file area. Its look follows the outlined text field and the outlined button,
  with a dashed outline for the drop area.

## Files
`accept` works as with a native file input: extensions and types, separated by commas. `max-size` is
in bytes.

```html
<h5-area-file label="Attachments" name="attachments" accept=".pdf, image/*" max-size="5000000" multiple></h5-area-file>
```

The property `files` is an array of the chosen `File` objects. In the form, each of them is an entry
of its own: `formData.getAll('attachments')`. The form has to be sent with
`enctype="multipart/form-data"`, as with a native file input. The application can also set `files`,
for example to empty the field.
