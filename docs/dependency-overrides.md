# Dependency overrides

`package.json` `overrides` pin transitive packages that `npm audit` still flags. Remove an entry when the parent package ships a patched range of its own, then re-run `npm ci` and `npm audit`.

After CINEMA-20 (wagmi 3, injected-only), WalletConnect / Reown / MetaMask SDK are no longer in the tree, so the overrides that existed only for that stack were removed.

| Override | Why it stays | Remove when |
| --- | --- | --- |
| `axios` `^1.20.0` | Pins the direct dep and the `pinata-web3` copy onto the CINEMA-15 patched line. | pinata-web3 declares `axios` `>=1.20.0`. |
| `follow-redirects` `^1.16.3` | [GHSA-mrwp-f3q8-3g9p](https://github.com/advisories/GHSA-mrwp-f3q8-3g9p) via axios. | axios ships `follow-redirects` `>=1.16.3`. |
| `source-map-js` `^1.2.2` | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) via postcss / Vite / Tailwind. | postcss depends on `source-map-js` `>=1.2.2`. |
| `tinypool` `^2.1.2` | [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) / [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr); Vitest 3 still asks for tinypool 1.x. | Vitest depends on tinypool `>=2.1.2` (likely a Vitest 4+ major). |
| `postcss-selector-parser` `^6.1.6` | [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) via Tailwind. | Tailwind depends on `>=6.1.6`. |
| `semver@6` `6.3.2` | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) without forcing Babel off semver 6. | Babel depends on patched `semver@6`. |
| `undici` `^7.30.5` | [GHSA-rfgv-xxqx-mfg5](https://github.com/advisories/GHSA-rfgv-xxqx-mfg5) and related undici highs; peer of `kubo-rpc-client` → `native-fetch`. | kubo-rpc-client / native-fetch declare a patched undici. |
| `uuid` `^11.1.1` | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq); keep the direct dep and any leftover copies on 11.1.1. | No remaining parent asks for uuid 8/9. |
| `ws` `8.23.4` | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) / [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p) / [GHSA-58qx-3vcg-4xpx](https://github.com/advisories/GHSA-58qx-3vcg-4xpx). Unscoped because npm’s `ws@8` selector matches only `8.0.0`, not `8.18.x`/`8.23.x`. viem still pins `ws` `8.23.1`. | viem / ethers declare `ws` `>=8.23.4`. |
| `zod` `^4.6.7` | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5). `abitype@1.2.3` (via viem) accepts `zod` `^3.22.0 \|\| ^4.0.0` and would otherwise resolve 3.22.4. Safe here because `@reown/*` / `@web3modal/*` (exact `zod@3.22.4`) are gone. | viem / abitype default to zod `>=4.6.6`. |
