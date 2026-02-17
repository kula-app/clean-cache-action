# AGENTS.md

This file provides guidance for AI coding agents working with this repository.

## Agent Responsibilities

- **Continuous Learning**: Whenever an agent performs a task and discovers new patterns, conventions, or best practices that aren't documented here, it should add these learnings to AGENTS.md. This ensures the documentation stays current and helps future agents work more effectively.
- **Context Management**: When using compaction (which reduces context by summarizing older messages), the agent must re-read AGENTS.md afterwards to ensure it's always fully available in context.

## Commit Guidelines

### Conventional Commits

This project uses [Conventional Commits 1.0.0](https://www.conventionalcommits.org/) for all commit messages.

**Commit Message Structure:**

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

**Line Length Limits:**

- **Subject line:** Maximum 50 characters (including type prefix)
- **Body lines:** Maximum 72 characters per line

**Types:**

- `feat:` - A new feature (correlates with MINOR in SemVer)
- `fix:` - A bug fix (correlates with PATCH in SemVer)
- `build:` - Changes to build system or dependencies
- `chore:` - Routine tasks, maintenance
- `ci:` - Changes to CI configuration
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` (or `ref:`) - Code refactoring without changing functionality
- `perf:` - Performance improvements
- `test:` - Adding or updating tests

**Breaking Changes:**

- Add `!` after type/scope: `feat!:` or `feat(api)!:`
- Or use footer: `BREAKING CHANGE: description`

**Examples:**

```
feat: add cache cleanup for gradle builds
fix: handle missing cache key gracefully
docs: update usage examples in README
ci: add workflow for integration tests
ref: simplify cache path resolution

feat!: change input parameter names

BREAKING CHANGE: renamed 'cache-path' input to 'paths'
```

### No AI References

**NEVER mention AI assistant names (like Claude, ChatGPT, Cursor, etc.) in commit messages or PR descriptions.**

Keep commit messages focused on the technical changes made and their purpose.

### File Renaming

Always use `git mv` for renaming files to preserve git history.

## Project Setup

- **Package manager:** Use `pnpm`, not npm. Run `pnpm add <package>` for dependencies.
- **Build:** `pnpm build` compiles TypeScript and bundles with ncc.
- **Testing:** `pnpm test` runs Vitest. All tests live in `__tests__/`. Use `pnpm test:watch` for watch mode.
- **Linting:** `pnpm lint` runs ESLint. `pnpm format` runs Prettier. `pnpm format:check` verifies formatting.

## Verification Loop

When iterating on changes (e.g., addressing review feedback, fixing bugs, or implementing features), run these steps before considering work complete:

1. **Build:** `pnpm build`
2. **Test:** `pnpm test`
3. **Lint:** `pnpm lint`
4. **Format:** `pnpm format:check`

If any step fails, fix the issue and re-run from that step. Do not commit until all steps pass.
