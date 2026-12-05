# Tailwind classes

Write canonical Tailwind classes from the first edit (VS Code Tailwind CSS IntelliSense flags the others as `suggestCanonicalClasses`):

- Use the spacing scale, not arbitrary pixels, when the value is on the scale (1 step = 4px): `size-5.5` not `size-[22px]` · `h-18` not `h-[72px]` · `max-w-190` not `max-w-[760px]`.
- `z-1` not `z-[1]` · `wrap-break-word` not `break-words`.
- Colours use the theme tokens (`@theme` in `app/globals.css`, or the Tailwind config), not hex. A colour that a ticket locks to a value with no matching token stays as it is; say so in the reply.
- Before reporting DONE: open VS Code > Problems, filter by the files you changed, and make sure no `suggestCanonicalClasses` warning is left.
