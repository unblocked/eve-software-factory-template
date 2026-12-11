<img width="100%" alt="eve Software Factory Banner" src=".github/banner.png" />

<p align="center">
  <a href="https://getunblocked.com/?utm_source=github&utm_medium=readme&utm_campaign=eve_software_factory_template">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://getunblocked.com/public/unblocked-logo-wordmark-on-dark.svg">
      <img src="https://getunblocked.com/public/unblocked-logo-wordmark.svg" alt="Unblocked" height="48">
    </picture>
    <h3 align="center">eve Software Factory Template</h3>
  </a>
</p>

<p align="center">
  <a href="https://docs.getunblocked.com/?utm_source=github&utm_medium=readme&utm_campaign=eve_software_factory_template"><strong>Docs</strong></a> ·
  <a href="https://docs.getunblocked.com/api-reference?utm_source=github&utm_medium=readme&utm_campaign=eve_software_factory_template"><strong>API</strong></a> ·
  <a href="https://docs.getunblocked.com/changelog?utm_source=github&utm_medium=readme&utm_campaign=eve_software_factory_template"><strong>Changelog</strong></a> ·
  <a href="https://getunblocked.com/?utm_source=github&utm_medium=readme&utm_campaign=eve_software_factory_template"><strong>Unblocked</strong></a>
</p>

---

[![Docs](https://img.shields.io/badge/Documentation-000?style=flat-square&logo=readthedocs&logoColor=FFF&labelColor=000&color=000)](https://ask-foreman.dev/docs)
[![Agent Stack](https://img.shields.io/badge/Agent%20Stack-000?style=flat-square&logo=vercel&logoColor=FFF&labelColor=000&color=000)](https://vercel.com/kb/agent-stack)
[![MIT License](https://img.shields.io/badge/License-MIT-000?style=flat-square&logo=opensourceinitiative&logoColor=white&labelColor=000&color=000)](LICENSE)

Meet **Foreman**, an eve software factory that puts AI agents on every stage of the development loop and keeps people on the judgment calls.

Foreman takes tasks from GitHub and Linear, moves each one through four stations, and delivers a reviewed draft pull request on your repository. You review, mark ready, and merge.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?project-name=foreman-unblocked-context&repository-name=eve-software-factory-template&repository-url=https%3A%2F%2Fgithub.com%2Fjeffrey-ng%2Feve-software-factory-template&env=FACTORY_REPO,FACTORY_LABEL,UNBLOCKED_API_TOKEN&envDefaults=%7B%22FACTORY_LABEL%22%3A%22factory%22%7D&envDescription=FACTORY_REPO%20is%20the%20owner%2Frepo%20the%20factory%20works%20on.%20FACTORY_LABEL%20is%20the%20issue%20label%20that%20starts%20the%20factory.%20UNBLOCKED_API_TOKEN%20is%20a%20scoped%20Unblocked%20Team%20Access%20Token%20for%20context%20research.&connect=%5B%7B%22type%22%3A%22github%22%2C%22env%22%3A%22GITHUB_CONNECTOR%22%2C%22triggers%22%3Atrue%2C%22triggerPath%22%3A%22%2Feve%2Fv1%2Fgithub%22%7D%2C%7B%22type%22%3A%22linear%22%2C%22env%22%3A%22LINEAR_CONNECTOR%22%2C%22triggers%22%3Atrue%2C%22triggerPath%22%3A%22%2Feve%2Fv1%2Flinear%22%7D%5D&stores=%5B%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22public%22%7D%5D)

## How it works

- **Classifier** triages the task: type, priority, complexity, actionable or not. When the task isn't actionable, Foreman asks the requester instead of building the wrong thing.
- **Analyst** turns it into a plan with acceptance criteria, working from a live checkout of your repository.
- **Implementer** executes the plan in its own sandbox, verifies with your repo's own checks, and pushes a branch.
- **Reviewer** independently judges everything against the real diff, with evidence for each verdict.

Each station is its own agent with its own instructions, sandbox, and tools. The Reviewer sees only the pushed branch, never the Implementer's reasoning. Between runs, Foreman keeps a **factory brain**: notes about your repository that every run starts from. See [the pipeline](https://ask-foreman.dev/docs/pipeline) and [factory memory](https://ask-foreman.dev/docs/memory) for the full picture.

Foreman can also add concise, source-backed organizational context from Unblocked. It automatically looks up context at the planning stage for trusted sessions, then gives the planning, implementation, and review stations a bounded tool for material gaps. The checkout and real diff remain authoritative. Read the [Unblocked context integration guide](docs/unblocked-context.md) for the architecture, audience boundary, and setup.

## How work arrives

- **Label an issue `factory`.** The pipeline runs on its own, posts progress as stations complete, and ends with a draft PR linked to the issue.
- **@mention it on an issue or PR.** Mentions from repo owners, members, and collaborators start an interactive session.
- **Delegate in Linear.** Linear Agent Sessions run the same pipeline and report progress back in Linear.
- **The dev TUI.** Hand it a task locally. Changes to GitHub wait for your approval.
- **Red CI on a factory PR.** Foreman diagnoses the failure and pushes a fix to its own branches, never yours.
- **Someone opens a pull request.** Foreman posts one orienting comment for reviewers: a summary, not a review.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?project-name=foreman-unblocked-context&repository-name=eve-software-factory-template&repository-url=https%3A%2F%2Fgithub.com%2Fjeffrey-ng%2Feve-software-factory-template&env=FACTORY_REPO,FACTORY_LABEL,UNBLOCKED_API_TOKEN&envDefaults=%7B%22FACTORY_LABEL%22%3A%22factory%22%7D&envDescription=FACTORY_REPO%20is%20the%20owner%2Frepo%20the%20factory%20works%20on.%20FACTORY_LABEL%20is%20the%20issue%20label%20that%20starts%20the%20factory.%20UNBLOCKED_API_TOKEN%20is%20a%20scoped%20Unblocked%20Team%20Access%20Token%20for%20context%20research.&connect=%5B%7B%22type%22%3A%22github%22%2C%22env%22%3A%22GITHUB_CONNECTOR%22%2C%22triggers%22%3Atrue%2C%22triggerPath%22%3A%22%2Feve%2Fv1%2Fgithub%22%7D%2C%7B%22type%22%3A%22linear%22%2C%22env%22%3A%22LINEAR_CONNECTOR%22%2C%22triggers%22%3Atrue%2C%22triggerPath%22%3A%22%2Feve%2Fv1%2Flinear%22%7D%5D&stores=%5B%7B%22type%22%3A%22blob%22%2C%22access%22%3A%22public%22%7D%5D)

The Vercel deploy flow sets up the **GitHub** connector, **Linear** connector, and **Vercel Blob** store. It also asks for `FACTORY_REPO`, `FACTORY_LABEL`, and `UNBLOCKED_API_TOKEN`. The token is required by this Deploy button, so each direct deployment connects to the user's Unblocked organization. A manual deployment without the token still runs the factory, but skips organization-context lookups. Unattended `factory`-label runs stay off by default; read the guide before enabling them.

Configuration (see `.env.example`):

| Variable | Required | Default | What it does |
| --- | --- | --- | --- |
| `FACTORY_REPO` | Yes | — | The `owner/repo` the factory works on (the build fails without it) |
| `FACTORY_SETUP_COMMAND` | No | — | Runs once inside the sandbox checkout at build time (e.g. `pnpm install`), so every run starts with dependencies already installed |
| `FACTORY_LABEL` | No | `factory` | The issue label that hands an issue to the factory |
| `FACTORY_BRANCH_PREFIX` | No | `factory/` | Branch prefix marking the factory's own PRs, which are the only branches automated CI fixes touch |
| `FACTORY_BOT_NAME` | No | the GitHub App's slug | The `@mention` name, resolved from the connector automatically when unset |
| `GITHUB_CONNECTOR` / `LINEAR_CONNECTOR` | Yes | — | Set automatically from Vercel Connect connector UIDs |
| `UNBLOCKED_API_TOKEN` | Yes, for Deploy button | — | Scoped Unblocked Team Access Token for read-only organization context; manual deployments may omit it and skip lookups; see the [integration guide](docs/unblocked-context.md) |
| `UNBLOCKED_ALLOW_FACTORY_LABEL_CONTEXT` | No | `false` | Enables Unblocked context for unattended `factory`-label runs only after an explicit safety review |

## Local development

Link the project you deployed (or a fresh one), pull its environment, and start the TUI:

```bash
vercel link
vercel env pull
pnpm dev
```

Hand the agent a task ("users report the password reset email arrives twice, fix it") and watch the four stations fire in order, ending in a draft PR on `FACTORY_REPO`. Local runs are treated as untrusted, so changes to GitHub wait for your approval in the TUI.

## Resources

- [Foreman Docs](https://ask-foreman.dev/docs)
- [Unblocked](https://getunblocked.com/?utm_source=github&utm_medium=readme&utm_campaign=eve_software_factory_template)
- [Vercel Connect](https://vercel.com/docs/connect)
- [eve Documentation](https://eve.dev/docs/introduction)
- [GitHub Tools eve Extension](https://github-tools.com/frameworks/eve-extension)

## Explore more templates

- [eve Marketing Team](https://vercel.com/templates/eve/eve-marketing-team)
- [eve Personal Agent](https://vercel.com/templates/nuxt/eve-personal-agent)
- [eve Sanity Copilot](https://vercel.com/templates/eve/eve-sanity-copilot)
