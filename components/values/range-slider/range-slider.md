## Purpose
A range slider chooses a range between two values, for example a price from and to. Each end has its
own handle.

## Usage
- Use it to filter by a range, when seeing the effect matters more than the exact numbers. For exact
  numbers, use two number fields.
- Show the effect at once, with the event `input`.
- The `label` is only read. Each handle adds whether it is the minimum or the maximum, for example
  "Price, minimum".
- `unit` is added to both values, for example `" €"`.
- `step` decides which values are possible. With `0` it is every value.
- The handles cannot pass each other. Both can stand on the same value.
- In a form, both values are sent under the `name`, first the start: `price=20&price=80`.

```html
<h5-range-slider label="Price" name="price" start="20" end="80" unit=" €"></h5-range-slider>
```

Track, handles and values follow the Material 3 range slider, with the same sizes as the slider.
