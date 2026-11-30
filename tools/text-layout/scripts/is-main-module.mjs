// ¿Este módulo es el que se ejecuta como CLI?
//
// Comparar process.argv[1] con import.meta.url falla cuando el script se invoca
// por una junction o un enlace simbólico: Node resuelve import.meta.url a la ruta
// real y argv[1] conserva la ruta usada. En este equipo
// C:\Users\Miguel\Documents\Aplicaciones es una junction hacia D:\Aplicaciones,
// así que el CLI no se ejecutaba y el proceso salía con código 0 sin auditar.
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function realPath(path) {
  try {
    return realpathSync.native(path);
  } catch {
    return null;
  }
}

// Sin valor por defecto a propósito: un argv1 ausente (REPL, node -e) debe dar
// false, no la ruta del proceso actual.
export function isMainModule(argv1, moduleUrl) {
  if (!argv1 || !moduleUrl) return false;
  const invoked = realPath(resolve(argv1));
  const self = realPath(fileURLToPath(moduleUrl));
  if (!invoked || !self) return false;
  return process.platform === 'win32' ? invoked.toLowerCase() === self.toLowerCase() : invoked === self;
}
