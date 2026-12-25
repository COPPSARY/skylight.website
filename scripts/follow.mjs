/** Finds each file of the app's source among all of its paths. One that moved is
 *  found by its name, if only one file has that name. */
export function follow(saved, paths) {
  const all = new Set(paths);
  const files = {};
  const gone = [];
  const moved = [];
  for (const [what, file] of Object.entries(saved)) {
    const same = all.has(file) ? [file] : paths.filter((p) => p.split('/').pop() === file.split('/').pop());
    files[what] = same.length === 1 ? same[0] : file;
    if (same.length !== 1) gone.push(file);
    else if (same[0] !== file) moved.push(`${file} to ${same[0]}`);
  }
  return { files, gone, moved };
}
