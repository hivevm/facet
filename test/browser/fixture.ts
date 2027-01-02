/**
 * A page with every component of facet, as a project would write it: named, with values, and in the
 * states that change what is announced. For the automatic checks of accessibility
 * (test/axe.browser.test.ts). The tree gets its nodes from the script, they cannot be written in
 * HTML.
 */
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z"/></svg>';
const OPTIONS = '<option value="apple">Apple</option><option value="pear">Pear</option><option value="plum" disabled>Plum</option>';

export const EVERY_COMPONENT = `<style>html { background: Canvas; color: CanvasText; }</style>
<main><h1>Every component</h1>
<section aria-label="Actions">
  <h5-button variant="filled">Save</h5-button> <h5-button variant="outlined" disabled>Delete</h5-button>
  <h5-icon-button aria-label="Edit">${ICON}</h5-icon-button> <h5-icon-button aria-label="Favorite" toggle pressed>${ICON}</h5-icon-button>
  <p>${['filled', 'tonal', 'elevated', 'outlined', 'text'].map((v) => `<h5-button variant="${v}" tone="error">Remove</h5-button> <h5-button variant="${v}" toggle pressed>On</h5-button> <h5-button variant="${v}" toggle>Off</h5-button>`).join(' ')}</p>
  <h5-icon-button variant="filled" aria-label="Send">${ICON}</h5-icon-button> <h5-icon-button variant="filled" tone="error" aria-label="Stop">${ICON}</h5-icon-button>
  <h5-icon-button tone="error" aria-label="End">${ICON}</h5-icon-button>
  <h5-tooltip text="Settings"><h5-icon-button aria-label="Settings">${ICON}</h5-icon-button></h5-tooltip>
  <h5-menu><h5-button slot="trigger">Export</h5-button><p>3 files</p><option value="csv" data-shortcut="c" data-end="12 KB">CSV</option><option value="pdf">PDF</option><hr><option value="remove" data-tone="error">Remove</option></h5-menu>
</section>
<section aria-label="Values">
  <h5-field-text label="Name" value="Ada" supporting="As on your passport" required></h5-field-text>
  <h5-field-text label="Postcode" pattern="[0-9]{5}" title="5 digits"></h5-field-text>
  <h5-field-text label="Customer number" value="C-1042" readonly></h5-field-text>
  <h5-field-text aria-label="Search"></h5-field-text>
  <h5-field-text label="Email" error="This address is already used" value="ada@example.org"></h5-field-text>
  <h5-area-text label="Notes" value="First line"></h5-area-text>
  <h5-field-number label="Quantity" value="3" min="0" max="10"></h5-field-number>
  <h5-field-date label="Delivery date" value="2026-12-15"></h5-field-date>
  <h5-field-date-range label="Holidays" start="2026-12-10" end="2026-12-18"></h5-field-date-range>
  <h5-field-time label="Start" value="21:30"></h5-field-time>
  <h5-field-color label="Color" value="#336699"></h5-field-color>
  <h5-field-file label="Attachment"></h5-field-file>
  <h5-area-file label="Documents"></h5-area-file>
  <h5-select label="Fruit" value="apple">${OPTIONS}</h5-select>
  <h5-field-option label="Fruit, searchable">${OPTIONS}</h5-field-option>
  <h5-area-chip label="Fruits" value="apple">${OPTIONS}</h5-area-chip>
  <h5-area-checkbox label="Toppings" value="apple">${OPTIONS}</h5-area-checkbox>
  <h5-area-radio label="Size" value="apple">${OPTIONS}</h5-area-radio>
  <label><h5-checkbox checked></h5-checkbox> Remember me</label>
  <label><h5-switch checked></h5-switch> Notifications</label>
  <h5-slider label="Volume" value="40"></h5-slider>
  <h5-range-slider label="Price" start="10" end="60"></h5-range-slider>
  <h5-segmented-button label="View" value="list">
    <option value="list" label="List">${ICON}</option><option value="grid" label="Grid">${ICON}</option><option value="table">Table</option>
  </h5-segmented-button>
  <span id="size-why">The size is fixed for this product.</span>
  <h5-segmented-button label="Size" value="m" disabled aria-describedby="size-why"><option value="s">S</option><option value="m">M</option></h5-segmented-button>
  <h5-progress aria-label="Uploading" value="3" max="12"></h5-progress> <h5-progress variant="circular" aria-label="Loading"></h5-progress>
</section>
<section aria-label="Views and containers">
  <h5-chip>Filter</h5-chip> <h5-chip selectable selected>Selected</h5-chip> <h5-chip removable>Apple</h5-chip>
  <h5-tag tone="success">Running</h5-tag> <h5-tag tone="error" label="Build: failed">Failed</h5-tag>
  <h5-icon-button aria-label="Messages, 3 new"><h5-badge value="3">${ICON}</h5-badge></h5-icon-button>
  <h5-list label="Plan" value="team"><option value="free" data-supporting="For one person">Free</option><option value="team">Team</option></h5-list>
  <h5-tree label="Files" id="tree"></h5-tree>
  <h5-data-table label="Orders" selectable="multiple" sort-key="customer"
    columns='[{"key": "customer", "label": "Customer"}, {"key": "total", "label": "Total", "type": "number"}]'
    rows='[{"id": "1", "customer": "Lisbon Bakery", "total": 248.5}, {"id": "2", "customer": "Oslo Books", "total": 61.2}]'></h5-data-table>
  <h5-breadcrumbs label="Folder"><a href="#root">/</a><option value="home">home</option><option value="src">src</option></h5-breadcrumbs>
  <h5-breadcrumbs label="Folder, folded" style="width: 160px"><option value="/">/</option><option value="home">home</option><option value="dev">dev</option><option value="brood">brood</option><option value="src">src</option></h5-breadcrumbs>
  <h5-entry-list label="Workspaces"><h5-entry-group label="Running">
    <h5-entry value="brood" current>brood<h5-tag slot="tag" tone="success" active>Running</h5-tag><span slot="supporting">~/dev/brood</span><span slot="figures">CPU 3 %</span>
      <h5-icon-button slot="actions" aria-label="Stop brood">${ICON}</h5-icon-button></h5-entry>
    <h5-entry value="facet" href="#facet">facet<span slot="supporting">~/dev/facet</span></h5-entry></h5-entry-group>
    <h5-entry-group label="brood" foldable open><span slot="count">1/2 running</span><h5-entry value="db">db</h5-entry></h5-entry-group>
    <h5-entry-group label="notes" foldable><span slot="count">2</span><h5-entry value="web" current>web</h5-entry></h5-entry-group></h5-entry-list>
  <h5-entry-list label="Headings"><h5-entry value="a" href="#a" level="1">Usage</h5-entry><h5-entry value="b" href="#b" level="2" current="location">Install</h5-entry></h5-entry-list>
  <h5-tabs label="Account" value="profile"><option value="profile">Profile</option><option value="security">Security</option>
    <div slot="profile">Profile settings</div><div slot="security">Security settings</div></h5-tabs>
  <h5-dialog headline="Rename" id="dialog"><h5-field-text label="New name" value="Report"></h5-field-text><h5-button slot="actions">OK</h5-button></h5-dialog>
  <div layout="anchor" style="height: 160px"><div anchor="top left right">Bar</div><h5-button anchor="bottom:8 right:8">Add</h5-button></div>
  <div layout="column" gap="8" height="80"><p>First</p><h5-button>Second</h5-button><p>Third</p><p>Fourth</p></div>
  <h5-row gap="8"><p columns="12 md:6">First</p><h5-button columns="6">Second</h5-button><p>Third</p></h5-row>
  <h5-snackbar id="snackbar"></h5-snackbar>
  <h5-theme-editor label="Colors"></h5-theme-editor>
</section>
</main>
<script>
  document.title = 'Every component';
  customElements.whenDefined('h5-tree').then(() => {
    const tree = document.querySelector('#tree');
    tree.items = [{ value: 'docs', label: 'Documents', children: [{ value: 'cv', label: 'CV' }] }, { value: 'notes', label: 'Notes', disabled: true }];
    tree.expanded = ['docs'];
  });
</script>`;
