# Publishing and updating

## How it works

Every time a change reaches the `main` branch (the live copy of your files), GitHub Actions (a free robot on GitHub) tests the game, builds it and publishes it. It takes a few minutes.

## Update from your PC (GitHub Desktop)

1. Open GitHub Desktop and click **Fetch origin**, then **Pull origin** if it appears.
2. Edit the file and save it.
3. In GitHub Desktop type a short summary and click **Commit to main**.
4. Click **Push origin**.
5. Open the **Actions** tab on GitHub and wait for the green tick.

## Update from the GitHub website

Open the file, click the pencil icon, make the change, click **Commit changes…**, then **Commit changes**.

## Check a deployment or read an error

Open the **Actions** tab. A green tick means published. A red cross means the old version is still live. Click the run, then **build**, then the step with the red cross, and read the last lines.

## Roll back

If the change came through a pull request: open **Pull requests > Closed**, open it, click **Revert**, then create and merge the new pull request.

If you committed straight to `main`: in GitHub Desktop open the **History** tab, right-click the bad commit, choose **Revert changes in commit**, then click **Push origin**.

## Custom domain (optional, a domain costs money)

1. At your domain seller, open DNS settings. For a subdomain such as `play.example.com`, add a **CNAME** record: name `play`, value `babatundeawo.github.io`.
2. On GitHub: **Settings > Pages > Custom domain**, type the full name and click **Save**.
3. When the check passes, tick **Enforce HTTPS**. DNS can take up to a day.
4. Open **Actions > Deploy to GitHub Pages > Run workflow** so addresses inside the site update.

For a bare domain such as `example.com`, copy the current A records from GitHub's own guide: search "GitHub Pages custom domain apex".

Players who installed the game from the old address must install it again, and their scores stay with the old address.
