import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const entries = readdirSync('/input').filter((name) => name.endsWith('.in'));
if (entries.length !== 1) {
  throw new Error(`Expected exactly 1 .in file in /input, found ${entries.length}`);
}

const inputName = entries[0];
const outputName = `${inputName.slice(0, -3)}.out`;
const data = readFileSync(`/input/${inputName}`);

let stack = new Uint8Array(16384);
let top = 0;
let ok = true;

let out = Buffer.allocUnsafe(Math.min(Math.max(64, data.length * 6), 1 << 22));
let pos = 0;

if (data.length > 0) {
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if (b === 0x0a) {
      if (pos + 6 > out.length) {
        const next = Buffer.allocUnsafe(out.length * 2);
        out.copy(next, 0, 0, pos);
        out = next;
      }
      if (ok && top === 0) {
        out[pos++] = 0x74;
        out[pos++] = 0x72;
        out[pos++] = 0x75;
        out[pos++] = 0x65;
        out[pos++] = 0x0a;
      } else {
        out[pos++] = 0x66;
        out[pos++] = 0x61;
        out[pos++] = 0x6c;
        out[pos++] = 0x73;
        out[pos++] = 0x65;
        out[pos++] = 0x0a;
      }
      top = 0;
      ok = true;
    } else if (!ok) {
      const nl = data.indexOf(0x0a, i + 1);
      if (nl === -1) break;
      i = nl - 1;
    } else if (b < 0x28 || b > 0x7d) {
      continue;
    } else if (b === 0x28 || b === 0x5b || b === 0x7b) {
      if (top === stack.length) {
        const next = new Uint8Array(stack.length * 2);
        next.set(stack);
        stack = next;
      }
      stack[top++] = b === 0x28 ? 0x29 : b === 0x5b ? 0x5d : 0x7d;
    } else if (b === 0x29 || b === 0x5d || b === 0x7d) {
      if (top > 0 && stack[top - 1] === b) {
        top--;
      } else {
        ok = false;
      }
    }
  }
}

writeFileSync(`/output/${outputName}`, pos === 0 ? Buffer.alloc(0) : out.subarray(0, pos));
