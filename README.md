<div align="center">

<img src="src/icons/icon.svg" width="88" alt="Closing In logo">

# Closing In

**A number guessing game where every answer squeezes the range.**

[![Deploy](https://github.com/babatundeawo/number-guessing-game/actions/workflows/deploy.yml/badge.svg)](https://github.com/babatundeawo/number-guessing-game/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Play](https://babatundeawo.github.io/number-guessing-game/) · [Docs](docs/) · [Report an issue](https://github.com/babatundeawo/number-guessing-game/issues)

</div>

![A round of Closing In: the number is between 38 and 49 with four tries left](docs/assets/screenshot.png)

## About

A secret number is hiding. Each guess tells you whether you went too high or too low and how warm you are, while the two ends of the range close in on screen. Find it before your tries run out.

## Features

- Four levels, from 1–50 up to 1–1000, each winnable with good play
- A daily number shared by everyone on the same date
- Streaks, win rate and personal bests, saved on your device
- Spoiler-free result sharing
- Installable on phones and computers, and playable offline
- Light and dark themes, optional sound and vibration
- Keyboard and screen reader friendly

## How to play

Open the game, type a number and press **Guess**. Guessing the middle of the remaining range removes half of it each time. On a keyboard, press <kbd>Enter</kbd> to guess and <kbd>N</kbd> to start again after a round.

## Tech stack

Semantic HTML, CSS and JavaScript modules with no runtime dependencies. A small Node script prepares the files, and GitHub Actions publishes them to GitHub Pages.

## Project structure

```
src/       the website (pages, styles, scripts, fonts, icons)
scripts/   build and safety checks
tests/     tests for the game rules
docs/      guides for the maintainer
.github/   automatic publishing and security scans
```

## Contributing

Issues and pull requests are welcome. Every pull request is tested and built automatically.

## Security

See [SECURITY.md](SECURITY.md).

## License and credits

Code released under the [MIT License](LICENSE). Fonts: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) and [Inter](https://github.com/rsms/inter), both under the SIL Open Font License. Logo and icons made for this project.
