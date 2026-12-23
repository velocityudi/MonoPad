# MonoPad

A **100% native SwiftUI iPadOS** retro two-tone LCD minimalist workspace/launcher inspired by SmarterPhone for Android — complete with custom `SmarterLCD` pixel fonts, 10 themes, LCD animations, 40 pixel icons, 12 procedural Lock Screen wallpapers (Save PNG to Photos), Mindful Pause Keypad gate, Pager mode, Swift Charts Insights, **all 11 built-in apps**, **all 10 retro games**, and a companion **WidgetKit** Home Screen widget.

## Download the `.ipa` (No Mac Needed)
1. Go to the **Actions** tab in this repository.
2. Open the latest **Build MonoPad iPad (.ipa)** workflow run.
3. Download the **`MonoPad-iPad-IPA`** artifact (`MonoPad-iPad.ipa`).
4. Install it on your iPad using **AltStore**, **SideStore**, or **Sideloadly** with your Apple ID.

## Build With Xcode (Mac)
```bash
cd ios
brew install xcodegen   # once
xcodegen generate
open SmarterPhone.xcodeproj
```
Choose your Apple ID team under **Signing & Capabilities**, select your iPad, and press **Run (⌘R)**.

## Repository Layout
- `ios/` — Native SwiftUI iPadOS 17+ app (`SmarterPhone`) + `SmarterPhoneWidget` extension + `project.yml` (XcodeGen)
- `.github/workflows/build-ipa.yml` — Automated macOS Xcode build producing `SmarterPhone-iPad.ipa`
- `tools/build_font.py` — Pure-Python generator for `SmarterLCD-Regular.ttf` and `SmarterLCD-Bold.ttf`
- `web/` — Optional companion PWA / single-file offline HTML preview (`web/smarterphone-standalone.html`)

## Full Feature List
- **Fonts**: `SmarterLCD-Regular.ttf` & `SmarterLCD-Bold.ttf` (bundled via `UIAppFonts`)
- **10 Themes** (`Light`, `Dark`, `Follow Sun`): Classic, Amber, Backlight, Ice, Paper, Terminal, Crash, Pocket (retro gray bezel), Midnight (OLED black), Color (full-color pixel icons) + Tint & Contrast sliders
- **11 Built-in Native Apps**: Habits, Checklist, Notes, Converter, Currency (160+ codes, offline + live refresh), Calculator, Timer & Stopwatch, Focus Timer (25/5 Pomodoro), Expenses, Days (countdown & count-up), Radio (`AVPlayer` live streams, 6 presets, sleep timer)
- **10 Built-in Native Games**: Snake, Bricks (10 walls), Pairs (20 cards), Mines (8×8), Raiders (10 waves, 3 lives), Solitaire, Chess (AI Easy/Med/Hard + 2P), Checkers, Sudoku (4 levels, notes + undo), Stack
- **12 Lock Screen Wallpapers**: Plain, Grid, Skyline, Moon, Cassette, TV, Globe, Mountain, Wave, Radar, Circuit, Stars — live theme preview + Save PNG to Photos
- **Mindful Pause Gate**: Classic 3×4 keypad (4/6/8 digits or Math Problem mode) before opening non-essential apps
- **Pager Mode**: DND quiet view with whitelisted messages and Hold-to-Leave progress bar
- **Insights**: Screen Time, Unlocks, Steps, and Calories vs your own usual baseline (no streaks or grades)
