---
name: opc-campfire
description: "Build or adapt a website using the Campfire template. A browser-local discussion space for people making useful things. Read a thread, keep a thought and add your own point of view. Start a local discussion and export the thread."
---

# Campfire

Open the owner’s project and use their working language. Start with the supplied design and one real visitor task.

## First local result

From the installed Skill folder run `node scripts/site.mjs check` and `node scripts/site.mjs preview` (Node 22+). Open the printed loopback URL. The server binds to the local machine. If port 4173 is busy, use `node scripts/site.mjs preview template 4174`. To use an existing static preview tool, serve the contents of `template/` at the origin root.

**Try this input.** Start with one item from the included demo. Replace its editable title or input with “Summer workshop”, run the main action and follow that item through the result.

**Workflow.** Find a discussion. **Expected output.** Local discussion threads and an export.

Start at [template/index.html](template/index.html) and look for controls such as All discussions, Making, Questions, Gatherings. Follow the visible product link to the workspace when the home page introduces the task. The homepage can itself contain the editor.

## Apply it to the owner’s project

1. Get the brand, intended visitor, desired action and one real content item from the brief or the existing project. Use the sample privately for missing material and list any decisions still needed for release.
2. For a new site, run `node scripts/site.mjs create "/path/to/new-project"` from this Skill. Choose a new directory under the owner’s normal workspace. For an existing site, use [the edit map](design-dna.md) to find the matching components, styles and routes. Edit the owner’s project.
3. Replace the headline “A good question brings people together.”, the sample item and its destination. Check rendered HTML as well as config-driven content. Keep the original CSS weights, spacing and breakpoints unless redesign is requested.
4. Run `node scripts/site.mjs check "/path/to/edited/export"` on a static export. Serve that copy with `node scripts/site.mjs preview "/path/to/edited/export"`. For a framework app use its own dev server. Repeat the example with the owner’s input at desktop and phone widths. Reopen the exported file, saved state, or destination and find the changed content.

## Stack & porting to Next.js, Astro or React

The bundled `template/` folder is a zero-dependency native HTML/CSS/JS static site with no backend lock-in. For launch, use the `opc-deploy` Skill to prepare a preview and publish the site with basic SEO on the confirmed domain. Install it with `npx skills add AniChikage/opc-harness-skills --skill opc-deploy`.

To adapt the template to a framework:
- **Next.js App Router / React**: copy the CSS custom properties and responsive rules from [design-dna.md](design-dna.md) and the linked stylesheets into `app/globals.css`, convert the section structure in `template/index.html` into Server/Client components, and move interactive handlers from the bundled JS into a `"use client"` component.
- **Astro**: place the CSS and fonts in `public/` or `src/styles/`, wrap the sections in a shared `Layout.astro`, and keep interactive browser controls in a lightweight client script or island.

## Handoff and troubleshooting

Give the owner the local URL, changed files, their input, and the actual resulting artifact or click path. Point out which interactions save data in the visitor’s browser. Before a public launch replace the demo contact address and review prices, canonical domain and policies with the owner.

| What the owner sees | Check first |
| --- | --- |
| Unstyled page or dead controls when opened from disk | Serve `template/` over HTTP; it uses root-relative assets and JavaScript modules. Re-run the link check on the directory served. |
| Old brand on refresh or in the handoff | Search the entry HTML and content config for the original heading. Retry in a fresh browser profile to distinguish bundled sample text from a locally saved project. |
| The design looks right but export is empty | Repeat the actual product action with one sample item and inspect the resulting file or destination; a screenshot establishes appearance only. |

Store preview: https://opc-harness.com/templates/campfire/
