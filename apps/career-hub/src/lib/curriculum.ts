export type Lesson = { title: string; url: string };
export type Module = { title: string; lessons: Lesson[] };

/** Curriculum is stored one module per line: `Module title :: Lesson @@ url ;; Lesson 2`. */
export function parseModules(text?: string | null): Module[] {
  return (text ?? '').split('\n').map(s => s.trim()).filter(Boolean).map(line => {
    const [title, rest = ''] = line.split(' :: ');
    const lessons = rest.split(';;').map(s => s.trim()).filter(Boolean).map(l => { const [t, u = ''] = l.split('@@'); return { title: t.trim(), url: u.trim() }; });
    return { title: title.trim(), lessons };
  });
}
export const serializeModules = (mods: Module[]) => mods.filter(m => m.title.trim()).map(m => {
  const ls = m.lessons.filter(l => l.title.trim()).map(l => (l.url ? `${l.title.trim()} @@ ${l.url.trim()}` : l.title.trim())).join(' ;; ');
  return ls ? `${m.title.trim()} :: ${ls}` : m.title.trim();
}).join('\n');

