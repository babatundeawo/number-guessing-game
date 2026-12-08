# Setup guide: from ZIP to a live game

Words used here. **Repository (repo):** the folder of your project on GitHub. **Commit:** a saved snapshot of changes. **Push:** send your commits to GitHub. **Branch:** a separate line of work; `main` is the live one. **Deploy:** publish.

Nothing here can cost money, and no step needs a typed command. Firebase is not used.

## A. GitHub website: create the repository

1. Sign in at github.com as babatundeawo.
2. Click the **+** button at the top right, then **New repository**.
3. In **Repository name** type exactly:

```
number-guessing-game
```

4. Choose **Public**. (Free GitHub Pages needs a public repository.)
5. Leave **Add a README** off, and leave .gitignore and license as none.
6. Click **Create repository**.

You should see a page titled "Quick setup". If GitHub says the name already exists, open that repository and tell me what is in it before going on.

## B. GitHub Desktop: put the files in

1. Open GitHub Desktop. Click **File > Clone repository**.
2. Pick **babatundeawo/number-guessing-game**. Note the **Local path** shown, then click **Clone**. If it is not in the list, click the refresh arrow.

You should see "number-guessing-game" under **Current repository**.

3. Click **Repository > Show in Explorer**. An almost empty folder opens.
4. Show hidden items: in File Explorer click **View > Show > Hidden items** (Windows 10: **View** tab, tick **Hidden items**). You should now see a folder called `.git`. Never touch it.
5. Click once in the address bar of that window and copy the folder path (Ctrl + C).
6. Find `number-guessing-game.zip` (usually in Downloads). Right-click it and choose **Extract All…**.
7. Delete what is in the box, paste the folder path (Ctrl + V), then click **Extract**. If Windows asks about replacing files, choose **Replace the files in the destination**.

You should see, directly inside your repo folder: `.github`, `docs`, `scripts`, `src`, `tests`, `README.md`, `LICENSE`. If you see one folder containing all of these, move its contents up one level and delete the empty folder.

8. Return to GitHub Desktop. The **Changes** tab on the left should list about 48 files.
9. In the **Summary** box at the bottom left, type:

```
Add Closing In number guessing game
```

10. Click **Commit to main**. The list should empty.
11. Click **Publish branch** (or **Push origin**) at the top. Wait for it to finish.

This is a brand new repository, so you push straight to `main`. No branch or pull request is needed.

## C. GitHub website: switch the site on

1. Open `https://github.com/babatundeawo/number-guessing-game` and refresh. You should see your files and the README.
2. Click **Settings** (top of the repository) then **Pages** (left menu).
3. Under **Build and deployment > Source**, choose **GitHub Actions**. Ignore the suggested templates.
4. Click the **Actions** tab. A red cross on the very first "Deploy to GitHub Pages" run is expected, because Pages was not yet on.
5. Click **Deploy to GitHub Pages** on the left, then **Run workflow > Run workflow**.
6. Wait. A yellow circle means working, a green tick means done, a red cross means failed.
7. Click the green run. Under **deploy** you will see the live address:

```
https://babatundeawo.github.io/number-guessing-game/
```

You should see the game. If you see "404", wait five minutes and refresh.

No secrets are needed.

### Turn on the free safety features

1. Go to **Settings > Advanced Security** (on some accounts it is called **Code security**).
2. Enable **Private vulnerability reporting**, **Dependabot alerts**, **Dependabot security updates**, **Secret Protection** (secret scanning) and **Push protection**, wherever they are not already on.
3. Under CodeQL, do **not** choose "Default setup". A scan file is already included.

Later, Dependabot may open a pull request updating a GitHub Action. If its checks are green, click **Merge pull request**.

## E. Install and test on a phone

Android (Chrome):
1. Open the live address.
2. Finish one round. An **Install** message appears; tap **Install**. If it does not, tap Chrome's **⋮** menu, then **Add to Home screen** or **Install app**.
3. You should see a "Closing In" icon on your home screen. Open it: there is no address bar.

iPhone (Safari):
1. Open the live address in Safari.
2. Tap **Share** (you may need **•••** first), then **Add to Home Screen**, then **Add**.

Offline: open the installed app once while online, close it, turn on airplane mode, open it again. The game should work.

Updates: after you publish a change, open the app while online. Within a few seconds it should show "A new version is ready". Tap **Refresh**. If nothing shows, close the app fully and open it again.

## F. Checklist

1. A guess shows "too high" or "too low" and the range shrinks.
2. A number like 500 on Classic is refused without using a try.
3. Winning shows a result card; **Share result** works.
4. **Daily number** keeps your finished result after reloading.
5. The bar-chart button shows your statistics.
6. Settings changes between light and dark.
7. The address ending in `/anything-wrong` shows "Out of range".

## G. Troubleshooting

1. **Red cross at "Read the GitHub Pages address".** Pages is off. Do step C3, then run the workflow again.
2. **404 at the live address.** The first publish is still travelling, or the run failed. Check Actions, wait five minutes.
3. **Nothing appears in Actions.** The `.github` folder is missing. Show hidden items, extract again into the repo root, commit, push.
4. **All files are inside an extra folder on GitHub.** Move them up one level on your PC, commit, push.
5. **Pages option unavailable.** The repository is private. **Settings > General > Change visibility > Public**.
6. **Blank or unstyled page.** Some files did not upload. Extract the ZIP again, commit, push.
7. **Old version still showing.** Tap **Refresh** on the update message, or close every tab and the app, then reopen.
8. **No install button.** It may already be installed, or you are inside another app's browser (WhatsApp, Facebook). Open the link in Chrome or Safari.
9. **No sound or vibration.** Check Settings in the game and your phone's silent mode. iPhones do not support web vibration.
10. **Red cross at "Test the game rules" after an edit.** A level was changed so it cannot always be won, or `game.js` has a typing mistake. Undo the commit (see DEPLOYMENT.md).

## H. Everyday updates

1. In GitHub Desktop click **Fetch origin** (then **Pull origin** if shown).
2. Click **Repository > Show in Explorer**, edit a file in `src`, save.
3. Type a summary and click **Commit to main**.
4. Click **Push origin**.
5. Wait for the green tick in **Actions**.
