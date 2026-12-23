# Agreeing in Public

**X25519 · RFC 7748 · key agreement.** Two strangers who have never met end up holding the same
32 bytes, while an observer who saw every message sent holds nothing.

**Live demo:** https://systemslibrarian.github.io/crypto-lab-agreeing-in-public/

---

## What It Is

A browser-only teaching lab for **X25519 key agreement** as specified in
[RFC 7748](https://www.rfc-editor.org/rfc/rfc7748) — one of the key agreements a browser and server can negotiate
when establishing an HTTPS connection. One real exchange is performed in the page,
with `@noble/curves` doing the curve arithmetic, and the two independently computed shared
secrets are compared byte for byte on screen.

It is written for someone who has not met key agreement before. **The page shows no modulus, no
exponent and no curve equation, and it never uses the words "discrete logarithm"** — plain
language arrives before any hex, and the mathematics underneath is named and handed on to
[DH MITM](https://systemslibrarian.github.io/crypto-lab-diffie-hellman-mitm/) and
[Key Exchange](https://systemslibrarian.github.io/crypto-lab-key-exchange/) rather than taught
here. Simplifying the explanation, not the cryptography: every value on the page is real.

The security model is deliberately small, and the lab says so in the page as well as here.
X25519 key agreement gives two parties the same secret without either sending it. It gives them
**nothing about who they agreed with** — and panel 4 is an exhibit that demonstrates that rather
than a disclaimer that asserts it. There is no authentication here, no key schedule, and no
protocol around the exchange. **This is not production cryptography.**

What is real: the X25519 operations, the key generation (the browser's own CSPRNG), the
byte-for-byte comparison, the RFC 7748 §6.1 all-zero check, and the RFC 7748 §5.2 vector check
that runs in the reader's browser at page load. What is an analogy: the coloured-paint picture
in panel 1, which carries no numbers and is labelled an analogy in the panel itself.

## Exhibits

1. **The picture first.** Two people each start with a colour they keep and one colour everyone
   can see. They mix, send the mixtures in the open, and mix again — and land on the same colour,
   which neither of them sent. Four stages, advanced one press at a time; no numbers anywhere in
   it. The mixing model is equal parts of the base colours, which is the one model that actually
   has the commutativity the story needs. **The panel also says, in the panel, what the picture
   does not show: secrecy.** Averaging is reversible, so a watcher holding the public colour and
   both mixtures can recover the private colours and mix the shared one herself —
   `src/ui/mixing.test.ts` asserts that she can, so the limitation is a measured fact rather than
   a hedge, and it is the precise reason panel 2 is not optional.

2. **The real exchange.** Before anything is pressed, the page runs RFC 7748 §5.2's published
   vectors through the real function in your browser and reports the result — so "this is the
   real thing" is a measurement rather than a promise. Then one press: Alice and Bob each take
   32 random bytes, each computes the value they publish, the two published values cross, and
   each combines the other's with their own. **The two results are compared byte for byte and
   the comparison's own answer is what is rendered.** The two sides are computed in separate
   functions from only what each party knows, so the two identical byte strips on screen are two
   computations rather than one value drawn twice. "Show the working" discloses every value in
   full, states the exchange in RFC 7748 §6.1's own notation, and reports the §6.1 all-zero check.

3. **What the eavesdropper has.** The complete transcript — the starting value and both published
   values — shown as ordinary and complete, and separating what was **already public** (the
   starting value, fixed in the specification) from what was **sent during this exchange** (two
   messages, not three). The private values are named as withheld and are reachable only through
   an explicitly labelled "simulate a leak" disclosure, so the page never shows "here is the
   watcher's record" and both secrets in the same breath. Then you can **try to break it yourself against the real primitive**:
   roll or paste a candidate private value, and the page runs the same X25519 and the same
   comparison, and reports what it measured. The exercise guesses **Alice's** private value
   specifically and pairs each candidate with the value Bob sent, which is the pairing that would
   reproduce the secret; the panel says so rather than implying either private value would do.
   Supply Alice's actual value and the panel reports recovery — the verdict is wired to a
   measurement, not to a constant — and labels it as a leaked input rather than a break of the
   transcript. The framing is honest: not "this is impossible", but that no practical method is
   known, and that this panel explores guessing rather than every possible attack. A separate
   disclosure explains why some *different* candidates recover too: RFC 7748 §5 fixes five bits
   before use, so candidates differing only in those are the same private value.

4. **What the secret is for, and the one thing it is not.** Alice and Bob compute the same 32-byte shared secret.
   The protocol feeds that secret into a key-derivation function to derive symmetric keys. Then the negative claim, built rather than asserted:
   Alice sets out to agree with Bob, somebody else's public value arrives instead, and Alice and
   that somebody land on the same 32 bytes. **Every check the page performs passes, and they are
   all listed so that can be read rather than taken on trust.** There is no failure code, and the
   absence of one is the exhibit. The attack itself is handed on to DH MITM. A real authenticated key exchange must bind both
   parties' identities and this fresh exchange or transcript into what is authenticated. A
   certificate or signature is an ingredient, not a complete fix when it is not bound to this
   exchange.

## When to Use It

- **Use it to see that a shared secret can be built in public**, because the two byte strips are
  computed independently and shown identical, beside a transcript that demonstrably does not
  contain them.
- **Use it as the step between "you have a pair of keys" and "your browser has a secure
  connection"**, because that step is the one a newcomer is usually asked to take on faith.
- **Use it to understand what key agreement does not buy**, because panel 4 reaches a state where
  every check reports success and the reader still does not know who they agreed with.
- **Do NOT use it as a model for real key agreement code.** It has no authentication, derives no
  keys from the shared secret, and has no protocol, transcript binding or replay protection around
  it. It is a demo app and does not provide hardened operational controls.

## Live Demo

https://systemslibrarian.github.io/crypto-lab-agreeing-in-public/

Run the exchange and watch the two byte strips arrive identical. Open "show the working" for every
value in full. Then roll a guess at the eavesdropper's panel and watch the real X25519 refuse it,
and press "Let a stranger answer instead" to reach the state where everything passes and identity
is still unknown. Everything runs in your browser; nothing is sent anywhere, and no key material
is stored.

## What Can Go Wrong

- **Mistaking agreement for authentication.** This is the big one, and it is why panel 4 exists.
  Alice's secret matches the secret held by whoever sent the value she received. Nothing in X25519
  says who that was, and there is no error code when it is not who she expected.
- **Trusting the analogy too far.** Equal-parts paint mixing has the commutativity the story needs
  and none of the one-wayness. A watcher *can* unmix it; the panel says so and a unit test proves
  it. It is labelled an analogy, and panel 2 is the real thing on purpose.
- **Reading the size of the guessing space as the strength of the cipher.** The space of distinct
  private values is 76 digits long; the figure usually quoted for X25519's strength is lower,
  because the best known attacks do better than trying every value. Neither number is on the main
  path, and the expert disclosure says why.
- **A public value of low order.** RFC 7748 §6.1 notes that both parties may check whether the
  resulting value is all-zero and abort. The lab performs that check and reports it;
  `@noble/curves` additionally refuses such a value before an all-zero result could be returned,
  which `src/x25519/agree.test.ts` measures rather than assumes.
- **Reusing a private value forever.** Nothing here rotates anything. Forward secrecy comes from
  generating a fresh pair per session, which is what "ephemeral" means in ECDHE; this lab
  generates a fresh pair per press and says nothing stronger.
- **Reading the shared secret as a key.** In practice it is run through a KDF before anything uses
  it. That step is out of scope here and is not performed.

## Real-World Usage

TLS 1.3 can negotiate X25519. It also supports other groups, and its preshared-key mode can
omit a fresh key exchange. See [RFC 8446 §§2.2 and 4.2.7](https://www.rfc-editor.org/rfc/rfc8446.html).
X25519 is also used in SSH, WireGuard, Signal's X3DH and PQXDH, and the `age` file encryption
format. Panel 2 performs the X25519 operation. The tests reproduce RFC 7748 §6.1's worked example.

## How to Run Locally

```bash
npm install
npm run dev          # http://localhost:5173/crypto-lab-agreeing-in-public/
```

```bash
npm run build        # tsc -b && vite build
npm run preview      # serves dist/ on port 4731
```

## Build & Verify

```bash
npm test             # 70 unit tests, 8 files
npm run test:a11y    # the WCAG 2.1 AA gate and the claims suite, 32 browser tests
npm run test:verdicts # the verdict, claims and marker-coverage suites
npm run test:mutation # applies every recorded mutation and judges each result
```

**Known-answer tests.** `src/x25519/vectors.ts` holds the RFC 7748 numbers, copied by section with
nothing recomputed; `src/x25519/agree.test.ts` runs them. Both §5.2 single-multiplication vectors
pass, as do the iterated results after 1 and after 1,000 iterations — the RFC's 1,000,000-iteration
result is **not** run, because it costs minutes of CI and covers nothing further that this lab
claims, and that omission is recorded in the file rather than left silent. RFC 7748 §6.1's worked
exchange is reproduced end to end, in both directions. The round-trip tests carry a **negative
control** of equal weight: across 50 mismatched pairings the two sides must *not* agree, because a
round-trip test on its own passes against an implementation that returns a constant.

**Accessibility.** `@axe-core/playwright` scans the production build for zero WCAG 2.1 A/AA
violations across every state a reader can reach, at **1280px, 390px and 320px**. The gate asserts
axe's `incomplete` bucket as well as its violations, computes text contrast arithmetically
alongside axe, measures non-text contrast per border side, and sets `prefers-reduced-motion`
through `emulateMedia` before navigation and then asserts from inside the page that it took
effect. Nothing is injected into the page and no panel is revealed from script — every state is
reached by operating the control a reader would operate. `e2e/nontext-baseline.ts` is empty, which
is the terminal state of its ratchet rather than an unrun check.

**Claims.** `e2e/claims.spec.ts` checks that the page tells the truth, by **re-deriving** its
claims from the page's own raw inputs through the library directly rather than by re-running the
source's own expression — a test that only checks the page agrees with itself passes a mutation
that corrupts the maths, because the corrupted value is reported consistently everywhere. It also
covers the §4.1d negative claim: the fixture is reached through the interface, every rendered check
is asserted to report success, and the limitation is asserted to be visible in that same state and
not behind a disclosure.

**Mutation testing.** Every outcome the page renders carries a `data-verdict` marker and every
number it reports about a run carries a `data-claim` marker; `e2e/verdict-coverage.spec.ts` fails
if the page renders a marker no recorded mutation covers, if a mutation names a marker the page
never renders, or if a mutation's anchor no longer matches its source. `node scripts/mutate.mjs
run` applies each mutation in an isolated `git archive HEAD` tree and judges the result against
four rules — the owning test passed unmutated in the same run, the patch changed the file, the
built bundle's hash moved *and* the failure was not a build error or a dead server, and the
failure was that marker's own assertion. **A patch that does not compile is `DOES NOT BUILD` and
is never a kill.** The results in `mutations/EVIDENCE.md` are written by that script from the run
it reports; nothing there is typed. Separately, `e2e/global-teardown.ts` fails the suite when a
kill recorded in the registry never actually executed, so an unperformed record cannot sit there
looking performed.

## Performance

Everything is a handful of curve operations and renders instantly; there is nothing to benchmark.
The one deliberately slow thing is the 1,000-iteration RFC 7748 §5.2 test, which runs in well
under a second.

---

*One of the browser demos in the [Crypto Lab](https://crypto-lab.systemslibrarian.dev/) suite.*

*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

The research papers and specifications behind this lab: where each construction comes from, the attacks and analyses that test it, and the standards it follows. Each note says what that source adds to this lab.

- **Original Curve25519 design.** Daniel J. Bernstein. Curve25519: New Diffie-Hellman Speed Records. Public Key Cryptography – PKC 2006, pp. 207–228, 2006. [doi:10.1007/11745853_14](https://doi.org/10.1007/11745853_14). Explains the design and implementation of the Curve25519 key-agreement function. RFC 7748 below supplies the X25519 encoding and interoperability vectors used here.
- **X25519 key agreement.** A. Langley, M. Hamburg, S. Turner. Elliptic Curves for Security. RFC 7748, RFC Editor, 2016. [doi:10.17487/RFC7748](https://doi.org/10.17487/RFC7748). Defines the X25519 operation, its published vectors and the all-zero shared-secret check used by the exchange exhibit.
- **Original public-channel key agreement.** W. Diffie, M. Hellman. New directions in cryptography. IEEE Transactions on Information Theory 22(6), pp. 644–654, 1976. [doi:10.1109/TIT.1976.1055638](https://doi.org/10.1109/TIT.1976.1055638). The original Diffie–Hellman publication introduces the public-channel key-agreement idea illustrated by the lab. Read it as the construction lineage; RFC 7748 separately defines the concrete X25519 function and encodings.
- **Original elliptic-curve key-agreement proposal.** Victor S. Miller. Use of Elliptic Curves in Cryptography. CRYPTO ’85, LNCS 218, pp. 417–426, 1986. [doi:10.1007/3-540-39799-X_31](https://doi.org/10.1007/3-540-39799-X_31). Miller’s original elliptic-curve key-agreement proposal connects the general Diffie–Hellman idea to curve groups. This historical construction reading precedes Curve25519; the Bernstein paper and RFC 7748 define the lab’s particular curve and function.
- **Man-in-the-middle and the station-to-station protocol.** W. Diffie, P. C. van Oorschot, M. J. Wiener. Authentication and authenticated key exchanges. Designs, Codes and Cryptography 2(2), pp. 107–125, 1992. [doi:10.1007/BF00124891](https://doi.org/10.1007/BF00124891). Explains why an unauthenticated Diffie–Hellman exchange can be taken over by someone sitting in the middle, and introduces the station-to-station protocol, which signs the exchanged values so each side knows who it agreed with: the gap panel 4 shows.
- **Binding identity to the exchange.** Hugo Krawczyk. SIGMA: The ‘SIGn-and-MAc’ Approach to Authenticated Diffie-Hellman and Its Use in the IKE Protocols. CRYPTO 2003, LNCS 2729, pp. 400–425, 2003. [doi:10.1007/978-3-540-45146-4_24](https://doi.org/10.1007/978-3-540-45146-4_24). Shows that signing the Diffie–Hellman values alone can leave a party mistaken about whom it shares the key with, and adds a MAC over the identity under the new key: the binding to this exchange that panel 4 says a full protocol must add.
- **Discrete logarithms faster than trying every value.** Paul C. van Oorschot, Michael J. Wiener. Parallel collision search with application to hash functions and discrete logarithms. 2nd ACM Conference on Computer and Communications Security (CCS ’94), pp. 210–218, 1994. [doi:10.1145/191177.191231](https://doi.org/10.1145/191177.191231). Runs Pollard’s rho and lambda ideas for discrete logarithms in parallel on many machines, with an elliptic-curve example: the kind of attack panel 3’s disclosure means when it says the best known attacks do better than trying every private value.
- **Low-order and invalid-curve point attacks.** Cas Cremers, Dennis Jackson. Prime, Order Please! Revisiting Small Subgroup and Invalid Curve Attacks on Protocols using Diffie-Hellman. IEEE Computer Security Foundations Symposium (CSF 2019), 2019. [doi:10.1109/CSF.2019.00013](https://doi.org/10.1109/CSF.2019.00013). Models how small-subgroup and invalid-curve points let an attacker steer protocols that assume a prime-order Diffie–Hellman group, finds such attacks on deployed protocols, and evaluates defences such as excluding low-order elements: background for the all-zero check the exchange exhibit reports.

<!-- END GENERATED FURTHER READING -->

## Related demos

<!-- BEGIN GENERATED RELATED DEMOS -->

- [DH MITM](https://systemslibrarian.github.io/crypto-lab-diffie-hellman-mitm/)
- [Key Exchange](https://systemslibrarian.github.io/crypto-lab-key-exchange/)
- [HTTPS Padlock](https://systemslibrarian.github.io/crypto-lab-https-padlock/)
- [Locks and Keys](https://systemslibrarian.github.io/crypto-lab-locks-and-keys/)
- [What Is PQC](https://systemslibrarian.github.io/crypto-lab-what-is-pqc/)

<!-- END GENERATED RELATED DEMOS -->

The page and these two lists share `src/reading.json` and `src/related.json`. Run `npm run reading:write` after editing either; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.
