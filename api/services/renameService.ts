import type { RenameRules } from '../../shared/types.js';
import { config } from './config.js';

function sanitizeFilename(name: string): string {
  let result = name.trim();
  result = result.replace(config.ALLOWED_CHARS_REGEX, '_');
  result = result.replace(/_+/g, '_');
  result = result.replace(/^_+|_+$/g, '');
  if (result.length > config.MAX_FILENAME_LENGTH) {
    const extIndex = result.lastIndexOf('.');
    if (extIndex > 0) {
      const namePart = result.slice(0, extIndex);
      const extPart = result.slice(extIndex);
      const maxNameLength = config.MAX_FILENAME_LENGTH - extPart.length;
      result = namePart.slice(0, maxNameLength) + extPart;
    } else {
      result = result.slice(0, config.MAX_FILENAME_LENGTH);
    }
  }
  return result || 'unnamed';
}

function splitNameAndExt(filename: string): { name: string; ext: string } {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot > 0) {
    return {
      name: filename.slice(0, lastDot),
      ext: filename.slice(lastDot),
    };
  }
  return { name: filename, ext: '' };
}

export function applyRenameRules(
  originalName: string,
  rules: RenameRules,
  sequenceIndex: number,
): string {
  let { name, ext } = splitNameAndExt(originalName);

  if (rules.extension.enabled && rules.extension.value) {
    let newExt = rules.extension.value.trim();
    if (!newExt.startsWith('.')) {
      newExt = '.' + newExt;
    }
    ext = newExt;
  }

  if (rules.replace.enabled) {
    const { find, replace, useRegex } = rules.replace;
    if (find) {
      try {
        if (useRegex) {
          const regex = new RegExp(find, 'g');
          name = name.replace(regex, replace);
        } else {
          name = name.split(find).join(replace);
        }
      } catch {
        // Invalid regex, skip replace
      }
    }
  }

  if (rules.sequence.enabled && rules.sequence.position === 'prefix') {
    const seqNum = rules.sequence.start + sequenceIndex * rules.sequence.step;
    const seqStr = seqNum.toString().padStart(rules.sequence.digits, '0');
    name = seqStr + name;
  }

  if (rules.prefix.enabled && rules.prefix.value) {
    name = rules.prefix.value + name;
  }

  if (rules.suffix.enabled && rules.suffix.value) {
    name = name + rules.suffix.value;
  }

  if (rules.sequence.enabled && rules.sequence.position === 'suffix') {
    const seqNum = rules.sequence.start + sequenceIndex * rules.sequence.step;
    const seqStr = seqNum.toString().padStart(rules.sequence.digits, '0');
    name = name + seqStr;
  }

  return sanitizeFilename(name + ext);
}

export function detectConflicts(newNames: string[]): Map<string, number[]> {
  const nameMap = new Map<string, number[]>();
  newNames.forEach((name, index) => {
    const lowerName = name.toLowerCase();
    if (!nameMap.has(lowerName)) {
      nameMap.set(lowerName, []);
    }
    nameMap.get(lowerName)!.push(index);
  });
  return nameMap;
}

export function resolveConflicts(newNames: string[]): { names: string[]; conflicts: boolean[] } {
  const result = [...newNames];
  const conflicts = new Array(newNames.length).fill(false);
  const nameMap = detectConflicts(newNames);

  nameMap.forEach((indices) => {
    if (indices.length > 1) {
      indices.forEach((idx, count) => {
        if (count > 0) {
          conflicts[idx] = true;
          const { name, ext } = splitNameAndExt(result[idx]);
          result[idx] = `${name}(${count})${ext}`;
        }
      });
    }
  });

  return { names: result, conflicts };
}
