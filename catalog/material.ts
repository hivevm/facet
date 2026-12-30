/**
 * The catalog in Material 3: every component, and the design installed once. A page shows one
 * design only, because the tags are the same in every design.
 */
import './tags';
import { install } from '../components/shared/design';
import { material } from '../designs/material/design';

install(material);
