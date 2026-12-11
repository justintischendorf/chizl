// Fails when the Tauri JS packages and Rust crates are on different
// major.minor releases (the same rule `tauri dev` / `tauri build` enforce).
// Reads the lockfiles, so it checks what CI and every checkout will install.
//
// Pairs checked: tauri <-> @tauri-apps/api and every
// tauri-plugin-<name> <-> @tauri-apps/plugin-<name> present on both sides.

import { readFileSync } from "node:fs";

const cargoLock = readFileSync("src-tauri/Cargo.lock", "utf8");
const bunLock = readFileSync("bun.lock", "utf8");

const crates = new Map<string, string>();
for (const [, name, version] of cargoLock.matchAll(
  /^name = "([^"]+)"\nversion = "([^"]+)"$/gm,
)) {
  crates.set(name, version);
}

const npm = new Map<string, string>();
for (const [, name, version] of bunLock.matchAll(
  /^\s*"(@tauri-apps\/[^"]+)": \["@tauri-apps\/[^@"]+@([^"]+)"/gm,
)) {
  npm.set(name, version);
}

const pairs: [string, string][] = [["tauri", "@tauri-apps/api"]];
for (const crate of crates.keys()) {
  const plugin = crate.match(/^tauri-plugin-(.+)$/)?.[1];
  if (plugin && npm.has(`@tauri-apps/plugin-${plugin}`)) {
    pairs.push([crate, `@tauri-apps/plugin-${plugin}`]);
  }
}

const majorMinor = (version: string) => version.split(".", 2).join(".");

let failed = false;
for (const [crate, pkg] of pairs) {
  const rust = crates.get(crate);
  const js = npm.get(pkg);
  if (!rust || !js) {
    console.error(`✗ ${crate} / ${pkg}: not found in the lockfiles`);
    failed = true;
  } else if (majorMinor(rust) !== majorMinor(js)) {
    console.error(`✗ ${crate} (v${rust}) : ${pkg} (v${js})`);
    failed = true;
  } else {
    console.log(`✓ ${crate} (v${rust}) : ${pkg} (v${js})`);
  }
}

if (failed) {
  console.error(
    "\nTauri versions are out of sync. Update both sides to the same " +
      "major.minor:\n  bun update @tauri-apps/api   (and plugins)\n" +
      "  cd src-tauri && cargo update -p tauri -p tauri-build",
  );
  process.exit(1);
}
