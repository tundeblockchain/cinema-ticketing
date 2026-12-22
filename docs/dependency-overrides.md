# Dependency overrides

`package.json` `overrides` pin transitive packages that `npm audit` still flags. Remove an entry when the parent package ships a patched range of its own, then re-run `npm ci` and `npm audit`.

| Override | Why it stays | Remove when |
| --- | --- | --- |
| `axios` `^1.20.0` | Pins the direct dep and `pinata-web3` / `@coinbase/cdp-sdk` copies onto the CINEMA-15 patched line. | Those parents declare `axios` `>=1.20.0`. |
| `follow-redirects` `^1.16.3` | [GHSA-mrwp-f3q8-3g9p](https://github.com/advisories/GHSA-mrwp-f3q8-3g9p) via axios. | axios ships `follow-redirects` `>=1.16.3`. |
| `source-map-js` `^1.2.2` | [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) via postcss / Vite / Tailwind. | postcss depends on `source-map-js` `>=1.2.2`. |
| `tinypool` `^2.1.2` | [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) / [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr); Vitest 3 still asks for tinypool 1.x. | Vitest depends on tinypool `>=2.1.2` (likely a Vitest 4+ major). |
| `decode-uri-component` `^0.5.1` | [GHSA-qr28-fpjm-wq7f](https://github.com/advisories/GHSA-qr28-fpjm-wq7f) / [GHSA-vcc3-ghjq-m6fr](https://github.com/advisories/GHSA-vcc3-ghjq-m6fr); `query-string@7.1.3` under WalletConnect still asks for `^0.2.2`. | WalletConnect / query-string move off 0.2.x. |
| `engine.io-client` `^6.6.9` | Patched line under MetaMask SDK (`@wagmi/connectors` → `@metamask/sdk` → `socket.io-client`). | MetaMask SDK depends on `engine.io-client` `>=6.6.9`. |
| `hono` `^4.13.28` | Multiple hono advisories (path traversal / XSS) via `porto` under `@wagmi/connectors`. | porto depends on hono `>=4.13.28`. |
| `postcss-selector-parser` `^6.1.6` | [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) via Tailwind. | Tailwind depends on `>=6.1.6`. |
| `semver@6` `6.3.2` | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) without forcing Babel off semver 6. | Babel depends on patched `semver@6`. |
| `semver@7` `7.8.6` | Same advisory on MetaMask’s semver 7 copies. | `@metamask/*` depends on `semver` `>=7.8.6`. |
| `undici` `^7.30.5` | [GHSA-rfgv-xxqx-mfg5](https://github.com/advisories/GHSA-rfgv-xxqx-mfg5) and related undici highs; peer of `kubo-rpc-client` → `native-fetch`. | kubo-rpc-client / native-fetch declare a patched undici. |
| `uuid` `^11.1.1` | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq); MetaMask SDK still asks for uuid 8/9. | MetaMask SDK depends on uuid `>=11.1.1`. |
| `ws` `8.23.4` | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) / [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p) / [GHSA-58qx-3vcg-4xpx](https://github.com/advisories/GHSA-58qx-3vcg-4xpx). Unscoped on purpose: npm’s `ws@8` selector matches only `8.0.0`, not `8.18.x`/`8.21.x`. There is no remaining `ws@7` in this tree. `@walletconnect/jsonrpc-ws-connection` declares `ws ^7.5.1` and is therefore forced onto 8; the browser build uses native `WebSocket`. | Parents declare `ws` `>=8.23.4`, or a follow-up splits `ws@8` once npm can target the 8.x line. |
