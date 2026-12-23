import SwiftUI

struct LCDGridOverlay: View {
    let color: Color
    var body: some View {
        Canvas { ctx, size in
            var p = Path()
            var x: CGFloat = 0
            while x < size.width {
                p.move(to: CGPoint(x: x, y: 0))
                p.addLine(to: CGPoint(x: x, y: size.height))
                x += 4
            }
            var y: CGFloat = 0
            while y < size.height {
                p.move(to: CGPoint(x: 0, y: y))
                p.addLine(to: CGPoint(x: size.width, y: y))
                y += 4
            }
            ctx.stroke(p, with: .color(color.opacity(0.06)), lineWidth: 1)
        }
    }
}

struct PixelIconView: View {
    let name: String
    let color: Color
    var colorMode: Bool = false

    static let allNames: [String] = Array(glyphs.keys).sorted()

    static let glyphs: [String: [String]] = [
        "grid":    ["##.##.##..", "##.##.##..", "..........", "##.##.##..", "##.##.##..", "..........", "##.##.##..", "##.##.##..", "..........", ".........."],
        "chart":   ["........##", "........##", ".....##.##", ".....##.##", "..##.##.##", "..##.##.##", "..##.##.##", "#.##.##.##", "##########", ".........."],
        "star":    ["....##....", "....##....", "...####...", "##########", ".########.", "..######..", "..##..##..", ".##....##.", "#........#", ".........."],
        "gear":    ["...####...", ".##.##.##.", ".#..##..#.", "###.##.###", "..##..##..", "..##..##..", "###.##.###", ".#..##..#.", ".##.##.##.", "...####..."],
        "phone":   [".##.......", "###.......", ".###......", "..###.....", "...###....", "....###.##", ".....#####", "......####", ".......##.", ".........."],
        "mail":    ["##########", "##......##", "#.##..##.#", "#..####..#", "#...##...#", "#........#", "#........#", "##########", "..........", ".........."],
        "msg":     [".########.", "#........#", "#.######.#", "#........#", "#.####...#", "#........#", ".###..###.", "..##......", ".#........", ".........."],
        "map":     ["..##..##..", ".###.###..", "#..###..##", "#...#...##", "#...#...##", "#...#...##", "#..###..##", ".###.###..", "..#...#...", ".........."],
        "cam":     ["...####...", "##########", "#........#", "#..####..#", "#.#....#.#", "#.#.##.#.#", "#.#....#.#", "#..####..#", "#........#", "##########"],
        "photo":   ["##########", "#..##....#", "#..##....#", "#......#.#", "#.....###.", "#..#.#####", "#.###.####", "##########", "..........", ".........."],
        "music":   ["...#######", "...#.....#", "...#.....#", "...#######", "...#.....#", ".###...###", "####..####", ".###...###", "..........", ".........."],
        "web":     ["..######..", ".#..##..#.", "#...##...#", "##########", "#...##...#", "#...##...#", "##########", "#...##...#", ".#..##..#.", "..######.."],
        "cal":     ["..#....#..", "##########", "#........#", "#.##.##.##", "#.##.##.##", "#........#", "#.##.##.##", "#.##.##.##", "#........#", "##########"],
        "note":    [".########.", ".#......#.", ".#.####.#.", ".#......#.", ".#.####.#.", ".#......#.", ".#.###..#.", ".#......#.", ".########.", ".........."],
        "check":   ["##########", "#........#", "#......#.#", "#.....##.#", "#.#..##..#", "#.####...#", "#..##....#", "#........#", "##########", ".........."],
        "habit":   ["..######..", ".#......#.", "#..#..#..#", "#........#", "#..####..#", "#.#....#.#", "#..####..#", ".#......#.", "..######..", ".........."],
        "calc":    [".########.", ".#......#.", ".#.####.#.", ".#......#.", ".#.#.##.#.", ".#......#.", ".#.#.##.#.", ".#.#.##.#.", ".########.", ".........."],
        "conv":    ["...#......", "..###.....", ".#####....", "...#..#...", "##########", "...#..#...", "....#####.", ".....###..", "......#...", ".........."],
        "money":   ["....##....", "..######..", ".##.##....", ".######...", "...####...", "....##.##.", "..######..", "....##....", "..........", ".........."],
        "clock":   ["..######..", ".#..#...#.", "#...#....#", "#...#....#", "#...###..#", "#........#", "#........#", ".#......#.", "..######..", ".........."],
        "focus":   ["...####...", ".##....##.", ".#..##..#.", "#..####..#", "#..####..#", "#...##...#", ".#......#.", ".##....##.", "...####...", ".........."],
        "radio":   ["......##..", "....##....", "..##......", "##########", "#.####.#.#", "#.#..#...#", "#.####.#.#", "#........#", "##########", ".........."],
        "days":    ["..#....#..", "##########", "#...##...#", "#..###...#", "#...##...#", "#...##...#", "#..####..#", "#........#", "##########", ".........."],
        "bag":     ["...####...", "..#....#..", ".########.", "#..#..#..#", "#........#", "#.######.#", "#........#", "#........#", "##########", ".........."],
        "bank":    ["....##....", "..######..", "##########", ".#.#..#.#.", ".#.#..#.#.", ".#.#..#.#.", ".#.#..#.#.", "##########", "..........", ".........."],
        "book":    ["##.####.##", "#.##..##.#", "#.#.##.#.#", "#.#.##.#.#", "#.#.##.#.#", "#.#.##.#.#", "#.##..##.#", "##.####.##", "..........", ".........."],
        "heart":   [".##.##.##.", "##########", "##########", "##########", ".########.", "..######..", "...####...", "....##....", "..........", ".........."],
        "snake":   [".######...", "#......#..", "#.####.#..", ".....#.#..", ".#####.#..", ".#........", ".#######..", ".......#..", "..######..", ".........."],
        "brick":   ["###.##.###", "###.##.###", "..........", "##.###.###", "##.###.###", "..........", "....##....", "..........", "..######..", ".........."],
        "card":    [".########.", "#..#..#..#", "#.##..##.#", "#.#....#.#", "#..####..#", "#...##...#", "#........#", "#........#", ".########.", ".........."],
        "mine":    ["#...##...#", ".#.#..#.#.", "..######..", "###.##.###", "###.##.###", "..######..", ".#.#..#.#.", "#...##...#", "..........", ".........."],
        "ship":    ["....##....", "...####...", "..######..", "#.######.#", "##########", "##.####.##", "#..#..#..#", "..........", ".#......#.", ".........."],
        "chess":   ["...####...", "..######..", "...####...", "..######..", "...####...", "...####...", "..######..", ".########.", "##########", ".........."],
        "checker": ["..######..", ".########.", "##.####.##", "##.####.##", "##..##..##", "##..##..##", ".########.", "..######..", "..........", ".........."],
        "sudoku":  ["##########", "#..#..#..#", "#.#...#.##", "##########", "#..#..#..#", "#..#.##..#", "##########", "#.##..#..#", "##########", ".........."],
        "stack":   ["..##......", "..##......", "..####....", "..........", "....####..", "####..####", "######.###", "##########", "##########", ".........."],
        "sun":     ["#...#....#", "..#####...", ".#.....#..", "##..#..##.", ".#.....#..", "..#####...", "#...#....#", "..........", "..........", ".........."],
        "cloud":   ["...####...", "..#....#..", ".##....##.", "#........#", "#........#", "##########", "..........", "..........", "..........", ".........."],
        "lock":    ["...####...", "..#....#..", "..#....#..", ".########.", ".###..###.", ".###..###.", ".####.###.", ".########.", ".########.", ".........."],
        "app":     ["..######..", ".#......#.", "#..####..#", "#..#..#..#", "#..####..#", "#........#", "#...##...#", ".#......#.", "..######..", ".........."]
    ]

    private static let colorHex: [String: String] = [
        "phone": "#2c8a47", "mail": "#2e64b8", "msg": "#2a9d5c", "map": "#d97a23",
        "cam": "#4e5563", "photo": "#c4466c", "music": "#cf3c5e", "web": "#2678b5",
        "cal": "#c93a32", "note": "#d4a31e", "check": "#2e7d55", "habit": "#318c7d",
        "calc": "#555d6b", "conv": "#6c5a99", "money": "#267d47", "clock": "#c95c24",
        "focus": "#b83c32", "radio": "#7d4d9c", "days": "#2e6ca8", "bag": "#b56c26",
        "bank": "#1d6b57", "book": "#995c34", "heart": "#c93654", "snake": "#2f8a36",
        "brick": "#c44c2e", "card": "#b52b3b", "mine": "#3e4652", "ship": "#395599",
        "chess": "#4f3c2e", "checker": "#b53a2a", "sudoku": "#2b6cb0", "stack": "#804aa8",
        "grid": "#3c4554", "chart": "#2b7a6b", "star": "#d49a1e", "gear": "#4f5766",
        "sun": "#d98a16", "cloud": "#4a7fa8", "lock": "#585c63", "app": "#4e5d73"
    ]

    var body: some View {
        let rows = Self.glyphs[name] ?? Self.glyphs["app"]!
        let fill: Color = colorMode ? Color(hex: Self.colorHex[name] ?? "#1d261a") : color
        Canvas { ctx, size in
            let cw = size.width / 10, ch = size.height / 10
            for (y, row) in rows.enumerated() {
                for (x, chSym) in row.enumerated() where chSym == "#" {
                    ctx.fill(Path(CGRect(x: CGFloat(x) * cw, y: CGFloat(y) * ch, width: cw, height: ch)), with: .color(fill))
                }
            }
        }
    }
}

struct StatusBarView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let pal = store.activePalette
        let rawBat = UIDevice.current.batteryLevel
        let batPct = rawBat < 0 ? 84 : Int(rawBat * 100)
        HStack {
            HStack(spacing: 6) {
                HStack(alignment: .bottom, spacing: 2) {
                    ForEach([5, 7, 10, 12], id: \.self) { h in
                        Rectangle().fill(pal.fg).frame(width: 3, height: CGFloat(h))
                    }
                }
                Text(store.colorMode == .sun ? "SUN" : (pal.isDark ? "DARK" : "LIGHT"))
                    .font(.lcd(11, bold: true))
                    .padding(.horizontal, 5).padding(.vertical, 2)
                    .border(pal.fg, width: 2)
                if store.focusRunning {
                    Button("\(store.focusPhase.uppercased()) \(String(format: "%02d:%02d", store.focusRemaining / 60, store.focusRemaining % 60))") {
                        store.route = .builtin("focus")
                    }
                    .font(.lcd(11, bold: true))
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .background(pal.fg).foregroundStyle(pal.bg)
                }
            }
            Spacer()
            Button { store.showShade = true; RetroAudio.click() } label: {
                Rectangle().fill(pal.fgSoft).frame(width: 44, height: 4)
            }
            Spacer()
            HStack(spacing: 6) {
                Button("LOCK") { store.showLockPreview = true; RetroAudio.click() }
                    .font(.lcd(11, bold: true))
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .border(pal.border, width: 2)
                Button("PGR") { store.showPager = true; RetroAudio.click() }
                    .font(.lcd(11, bold: true))
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .border(pal.border, width: 2)
                HStack(spacing: 4) {
                    ZStack(alignment: .leading) {
                        Rectangle().stroke(pal.fg, lineWidth: 2).frame(width: 24, height: 12)
                        Rectangle().fill(pal.fg).frame(width: CGFloat(max(2, Int(20.0 * Double(batPct) / 100.0))), height: 6).padding(.leading, 2)
                    }
                    Text("\(batPct)%").font(.lcd(11, bold: true))
                }
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .background(pal.surface)
        .overlay(alignment: .bottom) { Rectangle().fill(pal.border).frame(height: 2) }
    }
}

struct BottomBarView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let pal = store.activePalette
        HStack(spacing: 8) {
            navBtn("Apps", icon: "grid", primary: true) { store.route = .apps; RetroAudio.click() }
            navBtn("Insights", icon: "chart") { store.route = .insights; RetroAudio.click() }
            navBtn("Extras", icon: "star") { store.route = .extras; RetroAudio.click() }
            navBtn("Settings", icon: "gear") { store.route = .settings; RetroAudio.click() }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(pal.surface)
        .overlay(alignment: .top) { Rectangle().fill(pal.fg).frame(height: 2) }
    }

    private func navBtn(_ title: String, icon: String, primary: Bool = false, action: @escaping () -> Void) -> some View {
        let pal = store.activePalette
        return Button(action: action) {
            HStack(spacing: 6) {
                PixelIconView(name: icon, color: primary ? pal.bg : pal.fg, colorMode: pal.colorIcons)
                    .frame(width: 16, height: 16)
                Text(title).font(.lcd(14, bold: true))
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 10)
            .background(primary ? pal.fg : pal.bg)
            .foregroundStyle(primary ? pal.bg : pal.fg)
            .border(primary ? pal.fg : pal.border, width: 2)
        }
    }
}

struct AppContextOverlay: View {
    @Environment(AppStore.self) private var store
    let app: AppItem
    @State private var newName: String = ""

    var body: some View {
        let pal = store.activePalette
        let idx = store.apps.firstIndex(where: { $0.id == app.id })
        ZStack {
            Color.black.opacity(0.45).ignoresSafeArea().onTapGesture { store.editingApp = nil }
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text(app.name.uppercased()).font(.lcd(14, bold: true))
                    Spacer()
                    Button("Close") { store.editingApp = nil }.padding(5).border(pal.fg, width: 2)
                }
                HStack {
                    TextField("Rename", text: $newName).padding(7).border(pal.fg, width: 2)
                    Button("Save") {
                        if let i = idx, !newName.trimmingCharacters(in: .whitespaces).isEmpty {
                            store.apps[i].name = newName.trimmingCharacters(in: .whitespaces)
                            RetroAudio.ok()
                        }
                        store.editingApp = nil
                    }.padding(7).background(pal.fg).foregroundStyle(pal.bg)
                }
                HStack(spacing: 8) {
                    Button(app.isEssential ? "Remove from Home" : "Add to Essentials") {
                        if let i = idx { store.apps[i].isEssential.toggle() }
                        store.editingApp = nil
                    }.padding(7).border(pal.fg, width: 2)
                    Button(app.isHidden ? "Unhide App" : "Hide App") {
                        if let i = idx { store.apps[i].isHidden.toggle() }
                        store.editingApp = nil
                    }.padding(7).border(pal.fg, width: 2)
                }
                Text("Swap pixel icon").font(.lcd(11)).foregroundStyle(pal.fgSoft)
                ScrollView {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 6), spacing: 6) {
                        ForEach(PixelIconView.allNames, id: \.self) { ic in
                            Button {
                                if let i = idx { store.apps[i].icon = ic; RetroAudio.click() }
                                store.editingApp = nil
                            } label: {
                                PixelIconView(name: ic, color: pal.fg, colorMode: pal.colorIcons)
                                    .frame(width: 22, height: 22)
                                    .padding(8)
                                    .background(pal.surface)
                                    .border(app.icon == ic ? pal.fg : pal.border, width: 2)
                            }
                        }
                    }
                }.frame(maxHeight: 190)
            }
            .padding(16).frame(maxWidth: 440).background(pal.bg).border(pal.fg, width: 3)
        }
        .onAppear { newName = app.name }
    }
}

struct PauseKeypadOverlay: View {
    @Environment(AppStore.self) private var store
    let app: AppItem
    @State private var code: String = ""
    @State private var prompt: String = ""
    @State private var entry: String = ""
    @State private var shake: CGFloat = 0

    var body: some View {
        let pal = store.activePalette
        ZStack {
            Color.black.opacity(0.45).ignoresSafeArea()
            VStack(spacing: 12) {
                HStack(spacing: 12) {
                    PixelIconView(name: app.icon, color: pal.fg, colorMode: pal.colorIcons)
                        .frame(width: 30, height: 30)
                        .padding(4)
                        .border(pal.fg, width: 2)
                    VStack(alignment: .leading) {
                        Text("Open \(app.name)?").font(.lcd(18, bold: true))
                        Text(store.pauseMode == .math ? "Solve to continue." : "A small pause before you go.")
                            .font(.lcd(12)).foregroundStyle(pal.fgSoft)
                    }
                    Spacer()
                }
                Text(prompt)
                    .font(.lcd(28, bold: true))
                    .frame(maxWidth: .infinity)
                    .padding(10)
                    .background(pal.surface)
                    .overlay(Rectangle().stroke(style: StrokeStyle(lineWidth: 2, dash: [6])).foregroundStyle(pal.fg))
                Text(entry.padding(toLength: max(1, code.count), withPad: "_", startingAt: 0))
                    .font(.lcd(24, bold: true))
                    .tracking(6)
                let keys = ["1","2","3","4","5","6","7","8","9","CLR","0","⌫"]
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
                    ForEach(keys, id: \.self) { k in
                        Button { tap(k) } label: {
                            Text(k).font(.lcd(20, bold: true))
                                .frame(maxWidth: .infinity).padding(.vertical, 14)
                                .background(pal.surface).foregroundStyle(pal.fg)
                                .border(pal.fg, width: 2)
                        }
                    }
                }
                Button("Go back") {
                    store.recordPauseCancel()
                    store.pauseApp = nil
                }
                .font(.lcd(13, bold: true))
                .padding(.horizontal, 14).padding(.vertical, 6)
                .border(pal.fg, width: 2)
            }
            .padding(18)
            .frame(maxWidth: 360)
            .background(pal.bg)
            .border(pal.fg, width: 3)
            .offset(x: shake)
        }
        .onAppear { generate() }
    }

    private func generate() {
        if store.pauseMode == .math {
            let a = Int.random(in: 12...39), b = Int.random(in: 4...19)
            code = "\(a + b)"
            prompt = "\(a) + \(b) = ?"
        } else {
            code = (0..<store.pauseDigits).map { _ in String(Int.random(in: 0...9)) }.joined()
            prompt = code
        }
    }

    private func tap(_ k: String) {
        if k == "CLR" { entry = ""; RetroAudio.key() }
        else if k == "⌫" { if !entry.isEmpty { entry.removeLast() }; RetroAudio.key() }
        else if entry.count < code.count { entry.append(k); RetroAudio.key() }
        if entry.count == code.count && !code.isEmpty {
            if entry == code {
                let target = app
                store.pauseApp = nil
                RetroAudio.ok()
                store.recordUnlock()
                store.launchNow(target)
            } else {
                RetroAudio.err()
                withAnimation(.linear(duration: 0.06).repeatCount(4, autoreverses: true)) { shake = 8 }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { shake = 0; entry = "" }
            }
        }
    }
}

struct ShadeOverlayView: View {
    @Environment(AppStore.self) private var store
    var body: some View {
        let pal = store.activePalette
        ZStack(alignment: .top) {
            Color.black.opacity(0.4).ignoresSafeArea().onTapGesture { store.showShade = false }
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("NOTIFICATIONS & QUICK").font(.lcd(13, bold: true))
                    Spacer()
                    Button("Clear") { store.alerts.removeAll() }.padding(5)
                    Button("Close") { store.showShade = false }.padding(5).border(pal.fg, width: 2)
                }
                HStack(spacing: 8) {
                    Button(pal.isDark ? "Dark: ON" : "Light: ON") {
                        store.colorMode = pal.isDark ? .light : .dark; RetroAudio.click()
                    }.padding(8).border(pal.fg, width: 2)
                    Button("Pager") { store.showShade = false; store.showPager = true }.padding(8).border(pal.fg, width: 2)
                    Button("Lock") { store.showShade = false; store.showLockPreview = true }.padding(8).border(pal.fg, width: 2)
                    Button("Focus") { store.showShade = false; store.route = .builtin("focus") }.padding(8).border(pal.fg, width: 2)
                }
                ForEach(store.alerts) { a in
                    VStack(alignment: .leading, spacing: 2) {
                        HStack { Text(a.app).font(.lcd(11, bold: true)); Spacer(); Text(a.time).font(.lcd(11)) }
                        Text(a.sender).font(.lcd(14, bold: true))
                        Text(a.body).font(.lcd(13))
                    }
                    .padding(8).frame(maxWidth: .infinity, alignment: .leading)
                    .background(pal.surface).border(pal.border, width: 2)
                }
            }
            .padding(16).frame(maxWidth: 540).background(pal.bg).border(pal.fg, width: 3).padding(.top, 36)
        }
    }
}

struct PagerModeOverlay: View {
    @Environment(AppStore.self) private var store
    @State private var index = 0
    @State private var holdProgress: CGFloat = 0
    @State private var timer: Timer?

    var body: some View {
        let pal = store.activePalette
        let msgs = store.alerts.filter(\.showInPager)
        let current = msgs.isEmpty ? nil : msgs[index % msgs.count]
        VStack {
            HStack {
                Text("PAGER MODE · DND").font(.lcd(13, bold: true))
                Spacer()
                Text(Date(), style: .time).font(.lcd(13, bold: true))
            }.padding().overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }
            Spacer()
            Text(Date(), style: .time).font(.lcd(68, bold: true))
            VStack(alignment: .leading, spacing: 8) {
                Text(msgs.isEmpty ? "QUIET · 0 MSGS" : "MSG \((index % msgs.count) + 1) / \(msgs.count)")
                    .font(.lcd(12, bold: true))
                Text(current?.sender ?? "All calm").font(.lcd(18, bold: true))
                Text(current?.body ?? "Only whitelisted calls & messages appear here.").font(.lcd(15))
                HStack {
                    Button("◀ Prev") { if !msgs.isEmpty { index = (index - 1 + msgs.count) % msgs.count; RetroAudio.click() } }
                    Spacer()
                    Button("Next ▶") { if !msgs.isEmpty { index = (index + 1) % msgs.count; RetroAudio.click() } }
                }
            }
            .padding(18).frame(maxWidth: 460).background(pal.surface).border(pal.fg, width: 3).padding()
            Spacer()
            ZStack(alignment: .leading) {
                Rectangle().fill(pal.fg).frame(width: 240 * holdProgress, height: 48)
                Text("HOLD TO LEAVE").font(.lcd(14, bold: true)).frame(width: 240, height: 48)
            }
            .border(pal.fg, width: 3)
            .onLongPressGesture(minimumDuration: 1.3, pressing: { pressing in
                timer?.invalidate()
                if pressing {
                    holdProgress = 0
                    timer = Timer.scheduledTimer(withTimeInterval: 0.05, repeats: true) { t in
                        holdProgress = min(1, holdProgress + 0.04)
                        if holdProgress >= 1 { t.invalidate(); RetroAudio.ok(); store.showPager = false; store.flashLCD() }
                    }
                } else {
                    holdProgress = 0
                }
            }, perform: {})
            .padding(.bottom, 30)
        }
        .background(pal.bg).foregroundStyle(pal.fg)
    }
}

struct LockScreenWallpaperCanvas: View {
    let wallpaper: SPWallpaper
    let pal: ThemeColors

    var body: some View {
        Canvas { ctx, size in
            let w = size.width, h = size.height
            let px = max(2.0, floor(min(w, h) / 96.0))
            ctx.fill(Path(CGRect(origin: .zero, size: size)), with: .color(pal.bg))

            switch wallpaper {
            case .plain:
                for pt in [(px*3, px*3), (w-px*5, px*3), (px*3, h-px*5), (w-px*5, h-px*5)] {
                    ctx.fill(Path(CGRect(x: pt.0, y: pt.1, width: px*2, height: px*2)), with: .color(pal.fg))
                }
            case .grid:
                let hz = h * 0.54
                let r = min(w, h) * 0.22
                let cx = w / 2, cy = hz - r * 0.35
                var y = -r
                while y < r {
                    let yy = cy + y
                    if yy < hz && (y <= 0 || Int(y / px) % 3 != 0) {
                        let hw = sqrt(max(0, r*r - y*y))
                        ctx.fill(Path(CGRect(x: cx - hw, y: yy, width: hw*2, height: max(1, px - 1))), with: .color(pal.fg))
                    }
                    y += px
                }
                var p = Path()
                p.move(to: CGPoint(x: 0, y: hz)); p.addLine(to: CGPoint(x: w, y: hz))
                for i in 1...10 {
                    let yy = hz + pow(CGFloat(i)/10, 2) * (h - hz)
                    p.move(to: CGPoint(x: 0, y: yy)); p.addLine(to: CGPoint(x: w, y: yy))
                }
                for i in -8...8 {
                    p.move(to: CGPoint(x: cx + CGFloat(i) * (w/18), y: hz))
                    p.addLine(to: CGPoint(x: cx + CGFloat(i) * (w/3.5), y: h))
                }
                ctx.stroke(p, with: .color(pal.fg), lineWidth: max(2, px/2))
            case .skyline:
                for i in 0..<42 {
                    let sx = CGFloat((i * 73) % Int(max(1, w)))
                    let sy = CGFloat((i * 41) % Int(max(1, h * 0.52)))
                    ctx.fill(Path(CGRect(x: sx, y: sy, width: px, height: px)), with: .color(pal.fg))
                }
                let hs: [CGFloat] = [0.22,0.36,0.28,0.45,0.31,0.52,0.38,0.29,0.47,0.34,0.25,0.33]
                let bw = w / CGFloat(hs.count)
                for (idx, hf) in hs.enumerated() {
                    let bx = CGFloat(idx) * bw, bh = h * hf
                    ctx.fill(Path(CGRect(x: bx + 1, y: h - bh, width: bw - 2, height: bh)), with: .color(pal.fg))
                    var wy = h - bh + px * 2
                    while wy < h - px * 3 {
                        var wx = bx + px * 2
                        while wx < bx + bw - px * 2 {
                            if (Int(wx + wy) + idx) % 3 != 0 {
                                ctx.fill(Path(CGRect(x: wx, y: wy, width: px*2, height: px*2)), with: .color(pal.bg))
                            }
                            wx += px * 4
                        }
                        wy += px * 4
                    }
                }
            case .moon:
                let cx = w/2, cy = h*0.48, r = min(w, h)*0.27
                ctx.stroke(Path(ellipseIn: CGRect(x: cx-r, y: cy-r, width: r*2, height: r*2)), with: .color(pal.fg), lineWidth: px)
                var y = -r
                while y <= r {
                    var x = -r
                    while x <= r {
                        if x*x + y*y <= r*r {
                            let lit = (x*0.65 + y*0.25)/r
                            let chk = (Int(x/px) + Int(y/px)) % 2 == 0
                            if lit > 0.25 || (lit > -0.25 && chk) {
                                ctx.fill(Path(CGRect(x: cx+x, y: cy+y, width: px, height: px)), with: .color(pal.fg))
                            }
                        }
                        x += px
                    }
                    y += px
                }
            case .cassette:
                let cw = min(w*0.78, 360), ch = cw*0.62, x = (w-cw)/2, y = (h-ch)/2
                ctx.stroke(Path(CGRect(x: x, y: y, width: cw, height: ch)), with: .color(pal.fg), lineWidth: px)
                ctx.stroke(Path(CGRect(x: x+cw*0.08, y: y+ch*0.12, width: cw*0.84, height: ch*0.56)), with: .color(pal.fg), lineWidth: px)
                for rx in [x+cw*0.3, x+cw*0.7] {
                    let ry = y+ch*0.48, rr = ch*0.14
                    ctx.stroke(Path(ellipseIn: CGRect(x: rx-rr, y: ry-rr, width: rr*2, height: rr*2)), with: .color(pal.fg), lineWidth: px)
                    ctx.fill(Path(ellipseIn: CGRect(x: rx-rr*0.4, y: ry-rr*0.4, width: rr*0.8, height: rr*0.8)), with: .color(pal.fg))
                }
            case .tv:
                let tw = min(w*0.76, 360), th = tw*0.68, x = (w-tw)/2, y = (h-th)/2
                ctx.stroke(Path(CGRect(x: x, y: y, width: tw, height: th)), with: .color(pal.fg), lineWidth: px)
                let sw = (tw - px*6)/6
                for i in 0..<6 {
                    ctx.fill(Path(CGRect(x: x+px*3+CGFloat(i)*sw, y: y+px*3, width: sw-2, height: th-px*6)), with: .color(pal.fg.opacity(0.2 + Double(i)*0.16)))
                }
                let r = th*0.24
                ctx.stroke(Path(ellipseIn: CGRect(x: w/2-r, y: h/2-r, width: r*2, height: r*2)), with: .color(pal.fg), lineWidth: px)
            case .globe:
                let cx = w/2, cy = h/2, r = min(w, h)*0.32
                ctx.stroke(Path(ellipseIn: CGRect(x: cx-r, y: cy-r, width: r*2, height: r*2)), with: .color(pal.fg), lineWidth: max(2, px*0.6))
                for i in -3...3 {
                    let rw = max(4, abs(CGFloat(i)/4)*r)
                    ctx.stroke(Path(ellipseIn: CGRect(x: cx-rw, y: cy-r, width: rw*2, height: r*2)), with: .color(pal.fg), lineWidth: max(2, px*0.5))
                    let yy = cy + CGFloat(i)/4 * r
                    let hw = sqrt(max(0, r*r - pow(CGFloat(i)/4*r, 2)))
                    var p = Path(); p.move(to: CGPoint(x: cx-hw, y: yy)); p.addLine(to: CGPoint(x: cx+hw, y: yy))
                    ctx.stroke(p, with: .color(pal.fg), lineWidth: max(2, px*0.5))
                }
            case .mountain:
                for (baseF, ampF, freq, alpha) in [(0.62, 0.16, 0.011, 0.25), (0.72, 0.14, 0.016, 0.5), (0.84, 0.12, 0.022, 0.92)] {
                    var p = Path(); p.move(to: CGPoint(x: 0, y: h))
                    var x: CGFloat = 0
                    while x <= w {
                        let hh = abs(sin(x*freq)*h*ampF) + abs(cos(x*freq*2.1)*h*ampF*0.35)
                        p.addLine(to: CGPoint(x: x, y: h*baseF - hh))
                        x += px*2
                    }
                    p.addLine(to: CGPoint(x: w, y: h)); p.closeSubpath()
                    ctx.fill(p, with: .color(pal.fg.opacity(alpha)))
                }
            case .wave:
                for row in 0..<12 {
                    var p = Path()
                    let baseY = h*0.28 + CGFloat(row)*(h*0.052)
                    var x: CGFloat = 0
                    while x <= w {
                        let y = baseY + sin(x*0.025 + CGFloat(row)*0.7)*(10 + CGFloat(row)*1.6)
                        if x == 0 { p.move(to: CGPoint(x: x, y: y)) } else { p.addLine(to: CGPoint(x: x, y: y)) }
                        x += px*2
                    }
                    ctx.stroke(p, with: .color(pal.fg), lineWidth: max(2, px*0.6))
                }
            case .radar:
                let cx = w/2, cy = h/2, r = min(w, h)*0.36
                for i in 1...4 {
                    let rr = r * CGFloat(i)/4
                    ctx.stroke(Path(ellipseIn: CGRect(x: cx-rr, y: cy-rr, width: rr*2, height: rr*2)), with: .color(pal.fg), lineWidth: max(2, px*0.6))
                }
                var p = Path()
                p.move(to: CGPoint(x: cx-r, y: cy)); p.addLine(to: CGPoint(x: cx+r, y: cy))
                p.move(to: CGPoint(x: cx, y: cy-r)); p.addLine(to: CGPoint(x: cx, y: cy+r))
                ctx.stroke(p, with: .color(pal.fg), lineWidth: max(2, px*0.6))
            case .circuit:
                let step = px*8
                var y = step
                while y < h {
                    var x = step
                    while x < w {
                        let seed = (Int(x)*7 + Int(y)*13) % 4
                        var p = Path()
                        if seed == 0 { p.move(to: CGPoint(x: x, y: y)); p.addLine(to: CGPoint(x: x+step, y: y)) }
                        else if seed == 1 { p.move(to: CGPoint(x: x, y: y)); p.addLine(to: CGPoint(x: x, y: y+step)) }
                        else if seed == 2 { p.move(to: CGPoint(x: x, y: y)); p.addLine(to: CGPoint(x: x+step/2, y: y+step/2)) }
                        ctx.stroke(p, with: .color(pal.fg), lineWidth: max(2, px*0.6))
                        x += step
                    }
                    y += step
                }
            case .stars:
                for i in 0..<120 {
                    let sx = CGFloat((i*89 + 31) % Int(max(1, w)))
                    let sy = CGFloat((i*53 + 17) % Int(max(1, h)))
                    let sz = (i % 9 == 0) ? px*2 : px
                    ctx.fill(Path(CGRect(x: sx, y: sy, width: sz, height: sz)), with: .color(pal.fg))
                }
            }
        }
    }
}

struct LockScreenPreviewOverlay: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let pal = store.activePalette
        let all = SPWallpaper.allCases
        let idx = all.firstIndex(of: store.wallpaper) ?? 0
        let w = store.weatherDisplay
        ZStack {
            LockScreenWallpaperCanvas(wallpaper: store.wallpaper, pal: pal)
                .ignoresSafeArea()
            VStack {
                VStack(spacing: 4) {
                    Text(Date(), style: .time).font(.lcd(54, bold: true))
                    Text(Date(), style: .date).font(.lcd(16))
                    Text("\(w.name) · \(store.tempString(w.tempC)) · \(w.condition)")
                        .font(.lcd(12)).foregroundStyle(pal.fgSoft)
                }.padding(16).background(pal.bg).border(pal.fg, width: 2).padding(.top, 36)
                Spacer()
                HStack(spacing: 12) {
                    Button("◀") { store.wallpaper = all[(idx - 1 + all.count) % all.count]; RetroAudio.click() }
                    Text(store.wallpaper.name).font(.lcd(15, bold: true)).frame(minWidth: 96)
                    Button("▶") { store.wallpaper = all[(idx + 1) % all.count]; RetroAudio.click() }
                    Button("Save PNG") { saveWallpaperPNG(pal: pal) }
                        .padding(.horizontal, 10).padding(.vertical, 4).border(pal.fg, width: 2)
                    Button("Unlock") { store.showLockPreview = false; RetroAudio.click() }
                        .padding(.horizontal, 10).padding(.vertical, 4).background(pal.fg).foregroundStyle(pal.bg)
                }.padding(10).background(pal.bg).border(pal.fg, width: 2).padding(.bottom, 30)
            }
        }
    }

    @MainActor
    private func saveWallpaperPNG(pal: ThemeColors) {
        let view = LockScreenWallpaperCanvas(wallpaper: store.wallpaper, pal: pal)
            .frame(width: 1024, height: 1366)
        let renderer = ImageRenderer(content: view)
        renderer.scale = 2
        if let img = renderer.uiImage {
            UIImageWriteToSavedPhotosAlbum(img, nil, nil, nil)
            store.showToast("Saved \(store.wallpaper.name) to Photos!")
            RetroAudio.ok()
        }
    }
}
