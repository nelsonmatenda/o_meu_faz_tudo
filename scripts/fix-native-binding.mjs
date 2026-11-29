/**
 * Alguns CPUs x86-64 antigos (por exemplo, Ivy Bridge, sem AVX2) não conseguem
 * carregar o binário nativo do compilador do Astro: o processo termina com
 * "Illegal instruction".
 *
 * Este script deteta essa situação e muda para o binding WASM do mesmo
 * compilador, que funciona em qualquer máquina. Em hardware compatível não faz
 * nada, pelo que pode correr em segurança antes de `dev`, `build` e `check`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, renameSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const ASTRO_SCOPE = path.join(ROOT, 'node_modules/@astrojs');
const NATIVE = path.join(ASTRO_SCOPE, 'compiler-binding-linux-x64-gnu');
const DISABLED = `${NATIVE}.disabled`;
const WASM = path.join(ASTRO_SCOPE, 'compiler-binding-wasm32-wasi');
const WASM_VERSION = '0.5.3';

const log = (message) => console.log(`[compilador] ${message}`);

function canLoadNative() {
  const probe = spawnSync(
    process.execPath,
    ['-e', "require('@astrojs/compiler-binding-linux-x64-gnu')"],
    { cwd: ROOT, stdio: 'ignore' },
  );

  return probe.status === 0;
}

function installWasm() {
  log('a instalar o binding WASM do compilador…');
  const result = spawnSync(
    'npm',
    [
      'install',
      '--no-save',
      '--force',
      '--no-package-lock',
      '--no-audit',
      '--no-fund',
      `@astrojs/compiler-binding-wasm32-wasi@${WASM_VERSION}`,
    ],
    { cwd: ROOT, stdio: 'inherit' },
  );

  if (result.status !== 0) {
    console.error('[compilador] Não foi possível instalar o binding WASM.');
    process.exit(1);
  }
}

if (!existsSync(NATIVE) && !existsSync(WASM)) {
  // Plataforma sem os bindings conhecidos: não há nada a ajustar.
  process.exit(0);
}

if (existsSync(NATIVE) && canLoadNative()) {
  // O binário nativo funciona: nada a fazer.
  process.exit(0);
}

if (!existsSync(WASM)) installWasm();

if (existsSync(NATIVE)) {
  renameSync(NATIVE, DISABLED);
  log('binário nativo incompatível com este CPU; a usar o binding WASM.');
}
