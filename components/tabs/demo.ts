import './renderers/material';
import './renderers/compact';
import type { TabsElement } from './element';
import { create, demo } from '../../catalog/demo';

const tabs = create<TabsElement>();
tabs.label = 'Account';
tabs.innerHTML = `
  <option value="profile">Profile</option><option value="security">Security</option><option value="billing">Billing</option>
  <div slot="profile">Name and picture</div><div slot="security">Password and devices</div><div slot="billing">Plan and invoices</div>`;
demo(tabs);
