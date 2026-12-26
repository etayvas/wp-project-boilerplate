# Cloud deploy to SiteGround with GitHub Actions

This boilerplate ships a ready-made deploy workflow:
`.github/workflows/deploy-siteground.yml.example`.

The file ends in `.example`, so GitHub Actions ignores it. A new project cloned
from this boilerplate will not start (and fail) a deploy before its secrets are set.
Nothing deploys until you activate it in that project.

Once activated, every push to `main` or `master` (including a merged pull request)
builds the theme and uploads it over SSH to the SiteGround theme directory.
You can also run it by hand from **Actions > Deploy theme to SiteGround > Run workflow**,
optionally with an older commit SHA or tag to roll back.

## Activate it in a project

1. **Rename the template** in the project repository (not in the boilerplate):

       git mv .github/workflows/deploy-siteground.yml.example .github/workflows/deploy-siteground.yml

   If the branch you deploy from is neither `main` nor `master`, change the branch
   names under `on.push.branches` in that file.

2. **Create a dedicated deploy key** (ed25519, no passphrase), for example:

       ssh-keygen -t ed25519 -N "" -C "github-actions-<project>" -f ~/.ssh/sg_deploy_<project>

3. **Import the public key in SiteGround**: Site Tools > Devs > SSH Keys Manager > Import.
   Do not restrict the key to one IP address, because GitHub runners connect from changing addresses.
   From the key's menu, open **SSH Credentials** to see the hostname and username. The port is `18765`.

4. **Find the absolute theme path** over SSH. It usually looks like
   `/home/<user>/www/<domain>/public_html/wp-content/themes/<theme>`.
   A relative FTP path such as `/public_html/...` will not work.

5. **Add the repository secrets** (Settings > Secrets and variables > Actions > Secrets):

   | Secret | Value |
   | --- | --- |
   | `SG_HOST` | SSH hostname from SSH Credentials |
   | `SG_PORT` | `18765` |
   | `SG_USER` | SSH username from SSH Credentials |
   | `SG_SSH_KEY` | The private key file, including the BEGIN and END lines |
   | `SG_THEME_PATH` | Absolute path of the theme directory |

   Optional repository variables (same page, **Variables** tab):

   | Variable | Effect |
   | --- | --- |
   | `THEME_NAME` | The `Theme Name:` value in `style.css`. When set, the workflow refuses to upload if the local or remote `style.css` belongs to a different theme. When unset, it only checks that a `Theme Name:` header exists. |
   | `SITE_URL` | Public site URL, logged after the deploy. When unset, that check is skipped. |

6. **Back up the live theme first** (download the theme directory over SFTP or SSH), then
   commit the renamed workflow and push. Watch the run under **Actions**.

## What the workflow does

- Writes a throwaway `project.config.json` that copies only `filePrefix` from
  `project.config.example.json`, because `npm run build` needs that file and the real one
  holds local FTP/SFTP credentials and is never committed.
- Installs dependencies with `npm ci` when `package-lock.json` is committed, otherwise `npm install`.
- Builds, then checks that `style.css` and the compiled `assets/css/<filePrefix>-style.css`
  and `assets/js/<filePrefix>-app.js` exist.
- Checks that `SG_THEME_PATH` is exactly one theme directory under `wp-content/themes/`,
  and that the remote directory is a theme, before uploading.
- Uploads only runtime theme files (PHP, `style.css`, `assets/`, `inc/`, templates, languages, and similar)
  with `rsync --delete-after`, scoped to that theme directory. Source files, `node_modules`,
  config files and source maps are not uploaded.
- Purges the SiteGround cache with `wp sg purge`. A failure there does not fail the deploy.

## Notes

- `--delete-after` removes files inside the theme directory that are no longer in the repository.
  Files excluded from the upload are not deleted.
- Local deploys through the SFTP extension keep working; the workflow does not use `project.config.json`.
- `.env` and `.env.*` are ignored by git, along with `project.config.json` and `.vscode/sftp.json`.
