// Writes src/lib/supabase/database.types.ts from the running local stack.
//
// The Supabase CLI also writes the PostgREST version of the stack into the file
// (`__InternalSupabase.PostgrestVersion`). That version changes with the
// container image, not with the schema, so the CI check "generated types are up
// to date" fails after every image update even when the schema did not change.
// The stamp is only a hint for supabase-js, so we drop it and keep the file
// stable across machines.
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const target = "src/lib/supabase/database.types.ts";

function stripPostgrestVersionStamp(source) {
  let out = source
    .replace(/^[ \t]*\/\/ Allows to automatically instantiate createClient.*\n/gm, "")
    .replace(/^[ \t]*\/\/ instead of createClient<Database.*\n/gm, "");

  const marker = out.indexOf("__InternalSupabase: {");
  if (marker === -1) return out;

  const open = out.indexOf("{", marker);
  let depth = 0;
  let end = -1;
  for (let i = open; i < out.length; i += 1) {
    if (out[i] === "{") depth += 1;
    else if (out[i] === "}") {
      depth -= 1;
      if (depth === 0) {
        end = i + 1;
        break;
      }
    }
  }
  if (end === -1) throw new Error("Could not find the end of __InternalSupabase");

  while (out[end] === ";" || out[end] === ",") end += 1;
  return `${out.slice(0, marker)}${out.slice(end)}`.replace(/\n{3,}/g, "\n\n");
}

const generated = execSync("supabase gen types typescript", {
  encoding: "utf8",
  stdio: ["ignore", "pipe", "inherit"],
});

writeFileSync(target, stripPostgrestVersionStamp(generated));
