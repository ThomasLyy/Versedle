// Pour node --test : résout les imports « @/… » (alias de tsconfig) et les imports relatifs sans extension vers les fichiers .ts.
import { registerHooks } from "node:module";
import { statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const src = fileURLToPath(new URL("../src/", import.meta.url));
const isFile = (f) => statSync(f, { throwIfNoEntry: false })?.isFile();
const find = (base) => [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find(isFile);

registerHooks({
  resolve(specifier, context, next) {
    let base;
    if (specifier.startsWith("@/")) base = path.join(src, specifier.slice(2));
    else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !path.extname(specifier))
      base = path.join(path.dirname(fileURLToPath(context.parentURL)), specifier);
    const file = base && find(base);
    return file ? next(pathToFileURL(file).href, context) : next(specifier, context);
  },
});
