import { applyRenameRules, resolveConflicts } from './api/services/renameService.js';
import type { RenameRules } from './shared/types.js';
import { defaultRenameRules } from './shared/types.js';

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✅ ${name}`);
  } catch (error) {
    console.log(`❌ ${name}`);
    console.log(error);
    process.exit(1);
  }
}

function assertEqual(actual: string, expected: string, message: string) {
  if (actual !== expected) {
    throw new Error(`${message}: expected "${expected}", got "${actual}"`);
  }
}

// Test 1: Prefix
test('Prefix rule', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    prefix: { enabled: true, value: 'IMG_' },
  };
  const result = applyRenameRules('photo.jpg', rules, 0);
  assertEqual(result, 'IMG_photo.jpg', 'Prefix not applied correctly');
});

// Test 2: Suffix
test('Suffix rule', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    suffix: { enabled: true, value: '_final' },
  };
  const result = applyRenameRules('document.pdf', rules, 0);
  assertEqual(result, 'document_final.pdf', 'Suffix not applied correctly');
});

// Test 3: Sequence - prefix position
test('Sequence rule (prefix position)', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    sequence: { enabled: true, start: 1, step: 1, digits: 3, position: 'prefix' },
  };
  const result = applyRenameRules('file.txt', rules, 0);
  assertEqual(result, '001file.txt', 'Sequence prefix not applied correctly');
});

// Test 4: Sequence - suffix position
test('Sequence rule (suffix position)', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    sequence: { enabled: true, start: 10, step: 5, digits: 2, position: 'suffix' },
  };
  const result = applyRenameRules('file.txt', rules, 1);
  assertEqual(result, 'file15.txt', 'Sequence suffix not applied correctly');
});

// Test 5: Replace
test('Replace rule', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    replace: { enabled: true, find: 'old', replace: 'new', useRegex: false },
  };
  const result = applyRenameRules('my_old_file.txt', rules, 0);
  assertEqual(result, 'my_new_file.txt', 'Replace not applied correctly');
});

// Test 6: Extension
test('Extension rule', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    extension: { enabled: true, value: 'png' },
  };
  const result = applyRenameRules('image.jpg', rules, 0);
  assertEqual(result, 'image.png', 'Extension not applied correctly');
});

// Test 7: Special characters
test('Special characters sanitization', () => {
  const rules: RenameRules = { ...defaultRenameRules };
  const result = applyRenameRules('file:with*special?chars.txt', rules, 0);
  assertEqual(result, 'file_with_special_chars.txt', 'Special chars not sanitized correctly');
});

// Test 8: Combined rules
test('Combined rules (prefix + suffix + sequence)', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    prefix: { enabled: true, value: 'PHOTO_' },
    suffix: { enabled: true, value: '_vacation' },
    sequence: { enabled: true, start: 1, step: 1, digits: 2, position: 'suffix' },
  };
  const result = applyRenameRules('beach.jpg', rules, 5);
  assertEqual(result, 'PHOTO_beach_vacation06.jpg', 'Combined rules not applied correctly');
});

// Test 9: Conflict resolution
test('Conflict resolution', () => {
  const names = ['file.jpg', 'file.jpg', 'file.png', 'file.jpg'];
  const { names: resolved, conflicts } = resolveConflicts(names);
  
  assertEqual(resolved[0], 'file.jpg', 'First file should keep name');
  assertEqual(resolved[1], 'file(1).jpg', 'Second file should have (1)');
  assertEqual(resolved[2], 'file.png', 'Different extension should not conflict');
  assertEqual(resolved[3], 'file(2).jpg', 'Third file should have (2)');
  
  if (conflicts[0] !== false) throw new Error('First should not be marked as conflict');
  if (conflicts[1] !== true) throw new Error('Second should be marked as conflict');
  if (conflicts[2] !== false) throw new Error('Different ext should not be conflict');
  if (conflicts[3] !== true) throw new Error('Third should be marked as conflict');
});

// Test 10: No extension file
test('File without extension', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    prefix: { enabled: true, value: 'README_' },
  };
  const result = applyRenameRules('Makefile', rules, 0);
  assertEqual(result, 'README_Makefile', 'No extension handling failed');
});

// Test 11: Multiple dots in filename
test('Multiple dots in filename', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    extension: { enabled: true, value: 'tar.gz' },
  };
  const result = applyRenameRules('archive.tar.bz2', rules, 0);
  assertEqual(result, 'archive.tar.tar.gz', 'Multiple dots handling failed');
});

// Test 12: Regex replace
test('Regex replace', () => {
  const rules: RenameRules = {
    ...defaultRenameRules,
    replace: { enabled: true, find: '\\d+', replace: 'X', useRegex: true },
  };
  const result = applyRenameRules('photo123_456.jpg', rules, 0);
  assertEqual(result, 'photoX_X.jpg', 'Regex replace not applied correctly');
});

// Test 13: Leading/trailing spaces
test('Leading/trailing spaces trim', () => {
  const rules: RenameRules = { ...defaultRenameRules };
  const result = applyRenameRules('  my file  ', rules, 0);
  assertEqual(result, 'my file', 'Spaces not trimmed correctly');
});

// Test 14: Filename too long
test('Long filename truncation', () => {
  const rules: RenameRules = { ...defaultRenameRules };
  const longName = 'a'.repeat(300) + '.txt';
  const result = applyRenameRules(longName, rules, 0);
  if (result.length > 255) {
    throw new Error(`Filename too long: ${result.length} > 255`);
  }
  if (!result.endsWith('.txt')) {
    throw new Error('Extension should be preserved during truncation');
  }
});

console.log('\n🎉 All tests passed!');
