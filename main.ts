// Mod-97 Sprint: a bulk IBAN checksum validator in Node.
//
// One pass over the input bytes. Spaces are skipped and a-z is
// folded to A-Z as bytes arrive, so no line is ever built as a
// string. The rearranged number is the suffix (characters 5 on)
// followed by the first four characters; the first four always
// expand to six digits (two letters worth two digits each, then
// the two check digits), so their contribution is the suffix
// remainder times 10^6 mod 97 = 27, plus the prefix value. That
// lets the suffix remainder accumulate in the same single pass
// instead of revisiting the start of the line.
//
// The remainder is only reduced once it passes 4*10^13: a letter
// multiplies it by 100, so even then it stays below 2^53 (where
// double integers stop being exact), and the modulo runs a
// handful of times per line instead of once per character.
//
// Answers are written as bytes into a preallocated buffer that
// grows only if a test of very short lines needs more room than
// the input itself took.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
const buf = readFileSync('/input/' + name);
let out = Buffer.allocUnsafe(buf.length + 1024);
let cap = out.length;
let pos = 0;

// Per-line state, reset at every newline.
let count = 0; // non-space characters seen
let a1 = 0; // first character as an uppercase byte, 0 if not A-Z
let a2 = 0; // second character, same
let check = 0; // the two check digits as a number
let rem = 0; // suffix remainder, reduced lazily
let bad = 0; // pattern broken somewhere in the line

function emit() {
  if (pos + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2 + 1024);
    out.copy(bigger, 0, 0, pos);
    out = bigger;
    cap = out.length;
  }
  const lead = a1 !== 0 && a2 !== 0;
  out[pos] = lead ? a1 : 88; // 'X'
  out[pos + 1] = lead ? a2 : 88;
  out[pos + 2] = 32; // ' '
  // Prefix value: (v1 * 100 + v2) * 100 + check, v = byte - 55.
  const valid =
    lead &&
    bad === 0 &&
    count >= 15 &&
    count <= 34 &&
    ((rem % 97) * 27 + (a1 - 55) * 10000 + (a2 - 55) * 100 + check) % 97 === 1;
  if (valid) {
    out[pos + 3] = 86; // V
    out[pos + 4] = 65; // A
    out[pos + 5] = 76; // L
    out[pos + 6] = 73; // I
    out[pos + 7] = 68; // D
    out[pos + 8] = 10;
    pos += 9;
  } else {
    out[pos + 3] = 73; // I
    out[pos + 4] = 78; // N
    out[pos + 5] = 86; // V
    out[pos + 6] = 65; // A
    out[pos + 7] = 76; // L
    out[pos + 8] = 73; // I
    out[pos + 9] = 68; // D
    out[pos + 10] = 10;
    pos += 11;
  }
  count = 0;
  a1 = 0;
  a2 = 0;
  check = 0;
  rem = 0;
  bad = 0;
}

const total = buf.length;
for (let i = 0; i < total; i++) {
  const b = buf[i];
  if (b > 32) {
    count++;
    if (count > 4) {
      const digit = b - 48;
      if (digit >= 0 && digit <= 9) {
        rem = rem * 10 + digit;
      } else {
        const folded = b | 32;
        if (folded >= 97 && folded <= 122) rem = rem * 100 + folded - 87;
        else bad = 1;
      }
      if (rem > 4e13) rem %= 97;
    } else if (count > 2) {
      const digit = b - 48;
      if (digit >= 0 && digit <= 9) check = check * 10 + digit;
      else bad = 1;
    } else {
      // A letter iff folding bit 5 lands in a-z; that admits
      // exactly A-Z and a-z, never '[' or '{'.
      const folded = b | 32;
      const upper = folded >= 97 && folded <= 122 ? b & 223 : 0;
      if (count === 1) a1 = upper;
      else a2 = upper;
      if (upper === 0) bad = 1;
    }
  } else if (b === 10) {
    emit();
  }
  // Anything else at or below 32 is a space, the only other
  // whitespace in the tests, and spaces are stripped.
}
// The last line ends with an LF in the tests; answer it anyway
// if a file ever arrives without one.
if (buf.length > 0 && buf[buf.length - 1] !== 10) emit();

writeFileSync('/output/' + name.slice(0, -3) + '.out', out.subarray(0, pos));
