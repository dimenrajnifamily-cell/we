// This file is kept as a re-export shim so any leftover imports don't break.
// All actual backend work now uses @insforge/sdk via src/lib/insforge.js
export { insforge as supabase } from './insforge';
