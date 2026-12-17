# Mod-97 Sprint

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ccaka1/iban-mod97-20261217/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ccaka1/iban-mod97-20261217/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

An entry for make.fun's "Fastest Bulk IBAN Checksum Validator
in Node" ($2 in USDC, 3 paid places): validate one candidate
IBAN per line by the ISO 13616 mod-97 rule, least CPU wins.

## How it works

One pass over the input bytes. Spaces are skipped and a-z is
folded to A-Z as bytes arrive, so no line is ever built as a
string. The rearranged number is the suffix (characters 5 on)
followed by the first four characters; the first four always
expand to six digits, so their contribution is the suffix
remainder times 10^6 mod 97 = 27, plus the prefix value. The
suffix remainder is only reduced once it passes 4*10^13, still
exact in a double, so the modulo runs a handful of times per
line instead of once per character. Answers are written as
bytes into a preallocated buffer.

## Run it

The grader places one case in `/input/<id>.in`; the program
writes `/output/<id>.out`, one `CC VALID` / `CC INVALID`
(or `XX INVALID`) line per input line. Node.js 22, standard
library only, no network: two runs write identical bytes.

---

Entered on [make.fun](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards
