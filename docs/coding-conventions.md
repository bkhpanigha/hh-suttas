# Coding conventions

## Self-explanatory code

Use function and variable names that communicate intent. Prefer names and a clear sequence of operations to comments that narrate the implementation. Use comments for context the code alone cannot convey, such as why a workaround exists or which constraint a choice preserves.

## Imports

Use the aliases defined in `tsconfig.json` for imports across features or directories.
Keep relative imports for closely related files in the same feature or directory. For example: `SuttaLibrary.astro` imports `./SuttaCard.astro` and `@components/ui/TextFilter.astro`.

## Functions

Prefer `function` declarations for named operations and helpers, including nested helpers. Use arrow functions for short inline callbacks, such as a listener that passes an argument to a named function. Use an arrow when the callback needs to capture `this` from its enclosing scope.

## Blank lines

Use one blank line between distinct steps in a function, module, or component. Apply this across the codebase, including Astro frontmatter and browser scripts.
Keep statements that form one step together.
Apply this convention to code you add or edit.

For example, keep reading an input and loading its record together. Use blank lines to separate distinct logical steps.

```ts
const { id } = options;
const record = loadRecord(id);

if (!record) throw new Error("Record not found");

const summary = formatSummary(record);
```

## Error handling

Avoid empty `catch` blocks, provide an explicit outcome. Keep the `try` block focused on the operation whose failure you expect to handle.

## Guard clauses

Prefer an early return when a prerequisite is missing or there is nothing to do and the guard makes the main path easier to read.

```ts
const dialog = getShortcutsDialog();
if (!dialog) return;

dialog.showModal();
```

## Conditions

### Named conditions

When an `if` condition combines several checks, extract the larger groups into named boolean variables. Name each variable for what the checks mean. Keep short conditions inline.

```ts
const hasModifier = event.altKey || event.ctrlKey || event.metaKey;
const target = event.target;
const isEditing =
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches("input, textarea, select"));

if (hasModifier || isEditing) return;
```

### Braces

Use braces when an `if` statement spans multiple lines. A short condition and its single statement may stay on one line.

## Dispatch and nesting

Keep dispatch code easy to scan. In a `switch` that maps inputs to actions, prefer calling a named function when a case needs several steps, its own state checks, or nested control flow. Keep simple cases inline, including short guards specific to the incoming event.

```ts
switch (action) {
  case "d":
    applyDarkMode();
    return;
  case "q":
    if (!event.repeat) toggleQuietMode();
    return;
  case "f":
    toggleFullScreen();
    return;
}
```

## Void returns

When an action returns `void`, call it as a statement. If the enclosing function needs to exit there, put a bare `return;` on the next line.

## DOM selectors

Start with the narrowest scope that contains the elements you need. Call `querySelector()` or `querySelectorAll()` on the component container to find the first match or all matches within it. Use component-specific `data-*` attributes as script hooks, especially for controls that repeat. Use a document-wide query when the lookup spans the page or when finding component roots.

When an element already has a unique `id` attribute, use `document.getElementById(id)`. This works for fixed IDs and for values such as a passage ID read from a URL fragment.

## Regular expressions

Name regexes that encode a format or are hard to understand at a glance. Use the `Pattern` suffix and name what the regex matches, such as `youtubeHostPattern`. Declare a feature-specific pattern in the file that owns it. When multiple callers need the same parsing behavior, share a named function in the owning feature.
