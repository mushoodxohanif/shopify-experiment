# Vesture theme (shopify-experiment)

Dawn-based Shopify theme customized for the **Vesture** designer clothing brand.

## Figma import status

**Failed** — `get_design_context` and `get_metadata` returned: *“This figma file could not be accessed.”* (Debug UUIDs: `0ba4bd4e-5be9-4881-a68d-fa7980345343`, `3cdb994f-2a66-4a26-81d5-386a70b376e0`)

| Check | Value |
|-------|--------|
| File key | `W8iMVhEAGTBsFOBhUHI5GS` |
| Node | `0:1` |
| Authenticated user | `mushood.hanif@xorora.com` (Mushood Hanif) |
| Seat | **View** on Starter (`team::1644099698907856765`) |
| MCP read limit | 6/month (View/Collab on Starter) |

**To unblock:** Share [vesture--Copy-](https://www.figma.com/design/W8iMVhEAGTBsFOBhUHI5GS/) with that email (at least view), ideally on the same Figma team as the file, or use a **Full/Dev** seat. Then retry `get_design_context` for layout, typography, colors, and asset URLs.

Copy and section structure are aligned with [vesture.polsia.app](https://vesture.polsia.app/) until Figma MCP succeeds.

## Last deploy

- **Theme:** Vesture (`159907152098`) on `softsys-bg1gmgem.myshopify.com`
- **Preview:** https://softsys-bg1gmgem.myshopify.com?preview_theme_id=159907152098
- **Editor:** https://softsys-bg1gmgem.myshopify.com/admin/themes/159907152098/editor

## Custom theme files

| Path | Purpose |
|------|---------|
| `sections/vesture-hero.liquid` | Full-bleed hero |
| `sections/vesture-manifesto.liquid` | Brand story split layout |
| `sections/vesture-pillars.liquid` | 01/02/03 pillars |
| `sections/vesture-approach.liquid` | Approach + values + quote |
| `templates/index.json` | Homepage section order |
| `sections/header-group.json` | Announcement + dark header |

## Deploy to softsys

CLI requires an interactive login in this environment:

```bash
shopify auth login
```

Then push (with agent attribution when run from an agent):

```bash
SHOPIFY_CLI_AGENT_INFO='n:cursor|v:1.0|p:cursor' \
SHOPIFY_CLI_AGENT_IDS='s:YOUR_SESSION|r:vesture-deploy|i:YOUR_INSTANCE' \
shopify theme push --store softsys-bg1gmgem.myshopify.com
```

Use `--unpublished` to create a new unpublished theme, or `--theme THEME_ID` to update an existing theme.

**Permissions:** Staff account on `softsys` with **Themes** edit, or Partner collaborator access.

## Local preview

```bash
shopify theme dev --store softsys-bg1gmgem.myshopify.com
```
