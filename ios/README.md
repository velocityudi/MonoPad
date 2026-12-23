# SmarterPhone for iPad — Native iPadOS App

A **100% native SwiftUI iPadOS app** (zero web views) matching SmarterPhone for Android: custom `SmarterLCD` TrueType pixel font, all 10 themes, LCD animations, 40 pixel icons, 12 procedural lock screen wallpapers (Save PNG to Photos), Pager mode, Keypad pause gate, Swift Charts Insights, **all 11 built-in apps**, **all 10 retro games**, and a companion **WidgetKit** Home Screen widget.

## Why There Is No Pre-Built `.ipa` Inside This Zip
Compiling and signing a downloadable `.ipa` requires Apple's **Xcode toolchain on macOS** (which cannot run on Linux). Everything is already wired so you can produce the `.ipa` in one step either **without a Mac** or **with a Mac**.

---

### Option 1: Get a Downloadable `.ipa` Without a Mac (GitHub Actions + Sideload)
1. Upload the `smarterphone-ipad` folder (including `.github/workflows/build-ipa.yml` and `ios/`) to a GitHub repository.
2. Open the **Actions** tab → run **Build SmarterPhone iPad (.ipa)**.
3. GitHub's macOS runner installs XcodeGen, builds `SmarterPhone.xcodeproj`, and gives you a downloadable **`SmarterPhone-iPad.ipa`** artifact.
4. Install `SmarterPhone-iPad.ipa` onto your iPad using **AltStore**, **SideStore**, or **Sideloadly** (using your free Apple ID).

### Option 2: Build Directly onto Your iPad With a Mac
```bash
cd ios
brew install xcodegen   # once
xcodegen generate
open SmarterPhone.xcodeproj
```
1. Select the **SmarterPhone** target → **Signing & Capabilities** → pick your Apple ID team.
2. Connect your iPad via USB or Wi-Fi and press **Run (⌘R)**.

---

## Native Feature Checklist
- **Fonts**: `SmarterLCD-Regular.ttf` & `SmarterLCD-Bold.ttf` bundled via `UIAppFonts`.
- **10 Themes** (`Light`, `Dark`, `Follow Sun`): Classic, Amber, Backlight, Ice, Paper, Terminal, Crash, Pocket (gray bezel), Midnight (OLED black), Color (full-color pixel icons), plus Classic Gray ↔ Pea Green Tint and Contrast sliders.
- **11 Built-in Native Apps**: Habits (14 max, monthly calendar, no streaks), Checklist, Notes (search by first line), Converter, Currency (160+ codes, offline + live refresh), Calculator, Timer & Stopwatch, Focus Timer (25/5 Pomodoro), Expenses (today/month/budget), Days (count down & count up), Radio (`AVPlayer` live SomaFM streams, 6 presets, sleep timer).
- **10 Built-in Native Games**: Snake, Bricks (10 walls), Pairs (20 cards), Mines (8×8 w/ flag toggle), Raiders (10 waves, 3 lives), Solitaire, Chess (AI Easy/Med/Hard + 2P), Checkers, Sudoku (4 levels, notes + undo, no hints/lives), Stack.
- **12 Lock Screen Wallpapers**: Plain, Grid, Skyline, Moon, Cassette, TV, Globe, Mountain, Wave, Radar, Circuit, Stars — live preview in any theme + **Save PNG** directly to Photos.
- **WidgetKit Extension**: Companion retro two-tone LCD clock widget (`systemSmall` & `systemMedium`).
- **Persistence**: Saved natively to `UserDefaults` + **Export JSON Backup** share sheet in Settings.

> **iPadOS Note**: Apple does not permit third-party apps to replace the system Home Screen like Android launchers. SmarterPhone launches real iPad apps via URL schemes (`whatsapp://`, `maps://`, `calshow://`, `mailto:`, `sms:`, `mobilenotes://`, `ibooks://`, etc.) and works great full-screen with Guided Access or Focus mode.
