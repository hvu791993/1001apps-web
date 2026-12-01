# 1001 Apps

A showcase site for the 1001 Apps challenge: one person building 1001 apps.
Every app gets a card, a detail view and its own shareable link (`.../#<slug>`).

Live site: https://hvu791993.github.io/1001apps-web/

## Add a new app

Open [`apps.json`](apps.json) (you can edit it directly on GitHub) and add an entry:

```json
{
  "id": 2,
  "slug": "my-new-app",
  "name": "My New App",
  "tagline": "One sentence that says what it does.",
  "description": "A longer description shown in the detail view.",
  "icon": "🎯",
  "image": "images/my-new-app.png",
  "tags": ["game", "web"],
  "url": "https://link-to-try-the-app",
  "source": "https://github.com/you/my-new-app",
  "date": "2026-12-02"
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | App number, 1 to 1001. Shown as `#0002`. |
| `slug` | yes | Unique, lowercase, dashes only. Used in the share link. |
| `name` | yes | |
| `tagline` | yes | Shown on the card. |
| `description` | no | Shown in the detail view. |
| `icon` | no | An emoji, used when there is no `image`. |
| `image` | no | Screenshot path (put files in `images/`) or a full URL. 16:9 looks best. |
| `tags` | no | Used for filtering. |
| `url` | no | Where people can try the app. |
| `source` | no | Source code link. |
| `date` | no | `YYYY-MM-DD`. |

Commit the change and the site updates within a minute or two.

## Run locally

The page loads `apps.json` with `fetch`, so open it through a local server, not as a file:

```sh
python -m http.server 8080
```

Then open http://localhost:8080.

## Deploy (GitHub Pages)

In the repo on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
pick `main` and `/ (root)`, then save. No build step is needed.
