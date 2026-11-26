# README and header snippets

## README — top notice (first thing in the file, under the title)

```markdown
> **⚠️ View only — not open source.**
> This code is public for viewing only. Copying, modifying, deploying, redistributing or reusing any part of it (code, design, texts or branding), or using it to train AI models, is not allowed without written permission. See [LICENSE](LICENSE).
```

## README — License section (last section of the file)

```markdown
## License

Copyright © {{YEAR}} {{OWNER_NAME}}. All rights reserved.

This project is proprietary and **not** open source. No licence is granted to use, copy, modify, deploy or distribute it. See [LICENSE](LICENSE) for the full terms. For permission requests, contact {{OWNER_EMAIL}}.

Security issues: see [SECURITY.md](SECURITY.md).
```

## Copyright header for entry files

JS / TS / Go / Rust / C# / Java / CSS:

```js
/*
 * {{PROJECT}}
 * Copyright (c) {{YEAR}} {{OWNER_NAME}}. All rights reserved.
 * Proprietary and confidential. Use, copying, modification or distribution
 * without written permission is prohibited. See the LICENSE file.
 */
```

Python / Shell / YAML / TOML:

```python
# {{PROJECT}}
# Copyright (c) {{YEAR}} {{OWNER_NAME}}. All rights reserved.
# Proprietary and confidential. Use, copying, modification or distribution
# without written permission is prohibited. See the LICENSE file.
```

HTML:

```html
<!--
  {{PROJECT}}
  Copyright (c) {{YEAR}} {{OWNER_NAME}}. All rights reserved.
  Proprietary. See the LICENSE file.
-->
```

Keep a shebang (`#!/usr/bin/env …`) or `"use client"` / `<!doctype html>` line above the header.
