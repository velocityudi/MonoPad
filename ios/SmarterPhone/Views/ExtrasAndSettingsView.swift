import SwiftUI

struct ExtrasView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        let pal = store.activePalette
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Text("EXTRAS").font(.lcd(22, bold: true))
                    Spacer()
                    Button("← Home") { store.route = .home }.padding(6).border(pal.fg, width: 2)
                }
                .padding(.bottom, 6)
                .overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }

                VStack(alignment: .leading, spacing: 8) {
                    Text("THEMES (10)").font(.lcd(14, bold: true))
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 118), spacing: 8)], spacing: 8) {
                        ForEach(SPTheme.allCases) { t in
                            let sw = t.resolved(isDark: pal.isDark, tint: store.tint)
                            Button {
                                store.theme = t; RetroAudio.click()
                            } label: {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text("Aa 12").font(.lcd(12, bold: true))
                                        .frame(maxWidth: .infinity, minHeight: 24)
                                        .background(sw.bg).foregroundStyle(sw.fg)
                                        .border(sw.fg, width: 2)
                                    Text(t.name).font(.lcd(12, bold: true))
                                }
                                .padding(8)
                                .border(store.theme == t ? pal.fg : pal.border, width: store.theme == t ? 3 : 2)
                            }
                        }
                    }
                }.padding(12).background(pal.surface).border(pal.fg, width: 2)

                VStack(alignment: .leading, spacing: 8) {
                    Text("NATIVE APPS (11) & GAMES (10)").font(.lcd(14, bold: true))
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 160), spacing: 8)], spacing: 8) {
                        ForEach(store.apps.filter { $0.builtinId != nil || $0.gameId != nil }) { a in
                            Button { store.open(a, skipPause: true) } label: {
                                HStack {
                                    PixelIconView(name: a.icon, color: pal.fg, colorMode: pal.colorIcons).frame(width: 20, height: 20)
                                    Text(a.name).font(.lcd(13, bold: true))
                                    Spacer()
                                }.padding(8).background(pal.bg).border(pal.border, width: 2)
                            }
                        }
                    }
                }.padding(12).background(pal.surface).border(pal.fg, width: 2)
            }.padding(18)
        }
    }
}

struct SettingsView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        @Bindable var s = store
        let pal = store.activePalette
        let hidden = store.apps.filter(\.isHidden)

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Text("SETTINGS").font(.lcd(22, bold: true))
                    Spacer()
                    Button("← Home") { store.route = .home }.padding(6).border(pal.fg, width: 2)
                }
                .padding(.bottom, 6)
                .overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }

                VStack(alignment: .leading, spacing: 10) {
                    Text("DISPLAY & THEME").font(.lcd(14, bold: true))
                    Picker("Color Mode", selection: $s.colorMode) {
                        ForEach(ColorMode.allCases, id: \.self) { Text($0.label).tag($0) }
                    }.pickerStyle(.segmented)
                    VStack(alignment: .leading) {
                        Text("Tint (Gray ↔ Pea Green): \(Int(s.tint))%").font(.lcd(13))
                        Slider(value: $s.tint, in: 0...100)
                    }
                    VStack(alignment: .leading) {
                        Text("Contrast: \(Int(s.contrast))%").font(.lcd(13))
                        Slider(value: $s.contrast, in: 75...135)
                    }
                    Picker("Text Size", selection: $s.textScale) {
                        Text("Small").tag(0.9)
                        Text("Default").tag(1.0)
                        Text("Large").tag(1.12)
                        Text("Extra Large").tag(1.24)
                    }
                    Toggle("LCD Pixel Grid", isOn: $s.lcdGrid)
                    Toggle("LCD Animations", isOn: $s.animations)
                    Toggle("Retro Keypad Sounds", isOn: $s.soundEnabled)
                    Toggle("iPad Split Layout", isOn: $s.splitLayout)
                    Toggle("Show Home Toolbar Strip", isOn: $s.toolbarVisible)
                }.padding(14).background(pal.surface).border(pal.fg, width: 2)

                VStack(alignment: .leading, spacing: 10) {
                    Text("PAUSE, WIDGETS & REGION").font(.lcd(14, bold: true))
                    Picker("Pause Mode", selection: $s.pauseMode) {
                        ForEach(PauseMode.allCases, id: \.self) { Text($0.label).tag($0) }
                    }
                    Picker("Code Digits", selection: $s.pauseDigits) {
                        Text("4 digits").tag(4); Text("6 digits").tag(6); Text("8 digits").tag(8)
                    }
                    Picker("Widget Box Size", selection: $s.widgetSize) {
                        ForEach(WidgetSize.allCases, id: \.self) { Text($0.rawValue.uppercased()).tag($0) }
                    }
                    ForEach(Array(store.widgetOrder.enumerated()), id: \.element.id) { idx, kind in
                        HStack {
                            Button(store.enabledWidgets.contains(kind) ? "[×] \(kind.title)" : "[ ] \(kind.title)") {
                                if store.enabledWidgets.contains(kind) { store.enabledWidgets.remove(kind) }
                                else { store.enabledWidgets.insert(kind) }
                            }
                            Spacer()
                            Button("▲") { if idx > 0 { store.widgetOrder.swapAt(idx, idx - 1) } }
                            Button("▼") { if idx < store.widgetOrder.count - 1 { store.widgetOrder.swapAt(idx, idx + 1) } }
                        }.font(.lcd(12)).padding(6).border(pal.border, width: 1)
                    }
                    Picker("Weather Town (No GPS)", selection: $s.cityId) {
                        ForEach(WorldCity.presets) { Text($0.name).tag($0.id) }
                    }.onChange(of: store.cityId) { _, _ in
                        Task { await store.refreshWeather() }
                    }
                    Toggle("24-Hour Clock", isOn: $s.use24h)
                    Toggle("Use Fahrenheit (°F)", isOn: $s.useFahrenheit)
                }.padding(14).background(pal.surface).border(pal.fg, width: 2)

                VStack(alignment: .leading, spacing: 10) {
                    Text("HIDDEN APPS & BACKUP").font(.lcd(14, bold: true))
                    if hidden.isEmpty {
                        Text("No hidden apps.").font(.lcd(12)).foregroundStyle(pal.fgSoft)
                    } else {
                        ForEach(hidden) { a in
                            HStack {
                                Text(a.name)
                                Spacer()
                                Button("Unhide") {
                                    if let i = store.apps.firstIndex(where: { $0.id == a.id }) { store.apps[i].isHidden = false }
                                }.padding(5).border(pal.fg, width: 2)
                            }
                        }
                    }
                    HStack(spacing: 10) {
                        ShareLink("Export JSON Backup", item: store.exportJSON())
                            .padding(8).border(pal.fg, width: 2)
                        Button("Reset Defaults") { store.resetDefaults(); store.showToast("Defaults restored") }
                            .padding(8).border(pal.fg, width: 2)
                    }
                }.padding(14).background(pal.surface).border(pal.fg, width: 2)

                HStack(spacing: 10) {
                    Button("Lock Screen Wallpapers") { store.showLockPreview = true }
                        .padding(10).border(pal.fg, width: 2)
                    Button("Enter Pager Mode") { store.showPager = true }
                        .padding(10).background(pal.fg).foregroundStyle(pal.bg)
                }
            }.padding(18)
        }
    }
}
