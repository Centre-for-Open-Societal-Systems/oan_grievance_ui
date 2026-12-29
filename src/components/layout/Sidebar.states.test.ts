import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

describe('state cues that must not rely on a fill alone', () => {
  const sidebar = read('src/components/layout/Sidebar.tsx');

  it('marks the active sidebar link with aria-current', () => {
    expect(sidebar).toMatch(/aria-current=\{isActive \? "page" : undefined\}/);
  });

  it('draws the unchecked filter checkbox with the control border (3:1 on white)', () => {
    const table = read('src/features/all-grievances/components/GrievanceTable.tsx');
    const checkbox = table.slice(table.indexOf('function AnimatedCheckbox'));
    expect(checkbox).toMatch(/border border-control/);
    expect(checkbox).not.toMatch(/border-gray-300/);
  });
});
