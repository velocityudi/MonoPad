import SwiftUI

struct HomeView: View {
    @Environment(AppStore.self) private var store
    @State private var widgetPage = 0

    var body: some View {
        let pal = store.activePalette
        let essentials = store.apps.filter { $0.isEssential && !$0.isHidden }.prefix(32)
        let activeWidgets = store.widgetOrder.filter { store.enabledWidgets.contains($0) }
        let perPage = store.widgetSize.perPage
        let pages: [[WidgetKind]] = perPage == 0 ? [] : stride(from: 0, to: activeWidgets.count, by: perPage).map {
            Array(activeWidgets[$0..<min($0 + perPage, activeWidgets.count)])
        }

        GeometryReader { geo in
            let useSplit = store.splitLayout && geo.size.width > 760
            ScrollView {
                Group {
                    if useSplit {
                        HStack(alignment: .top, spacing: 18) {
                            leftColumn(pal: pal, pages: pages).frame(maxWidth: .infinity)
                            essentialsPanel(pal: pal, essentials: Array(essentials)).frame(maxWidth: .infinity)
                        }
                    } else {
                        VStack(spacing: 16) {
                            leftColumn(pal: pal, pages: pages)
                            essentialsPanel(pal: pal, essentials: Array(essentials))
                        }
                        .frame(maxWidth: 560)
                    }
                }
                .padding(18)
                .frame(maxWidth: .infinity)
            }
        }
    }

    private func leftColumn(pal: ThemeColors, pages: [[WidgetKind]]) -> some View {
        let today = store.insights.last
        let w = store.weatherDisplay
        let worldPairs = store.worldCityIds.prefix(2).compactMap { id -> String? in
            guard let c = WorldCity.presets.first(where: { $0.id == id }) else { return nil }
            let f = DateFormatter(); f.timeZone = TimeZone(identifier: c.tzId); f.dateFormat = "HH:mm"
            return "\(c.name.prefix(3).uppercased()) \(f.string(from: Date()))"
        }.joined(separator: "  ")

        return VStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .lastTextBaseline) {
                    Text(currentTimeString())
                        .font(.lcd(54, bold: true))
                        .onTapGesture {
                            store.tzCycleIndex = (store.tzCycleIndex + 1) % max(1, store.worldCityIds.count)
                            RetroAudio.click()
                        }
                        .onLongPressGesture { store.route = .builtin("timer") }
                    Spacer()
                    Button {
                        Task { await store.refreshWeather(); store.showToast("Weather updated") }
                    } label: {
                        HStack(spacing: 6) {
                            PixelIconView(name: w.condition.lowercased().contains("cloud") ? "cloud" : "sun", color: pal.fg, colorMode: pal.colorIcons)
                                .frame(width: 18, height: 18)
                            Text(store.tempString(w.tempC)).font(.lcd(18, bold: true))
                        }
                    }
                }
                Divider().background(pal.border)
                HStack {
                    Text(Date(), format: .dateTime.weekday(.abbreviated).month(.abbreviated).day())
                        .font(.lcd(15, bold: true))
                    Spacer()
                    Button("\(store.activeCity.name) ▾") { store.route = .settings }
                        .font(.lcd(13, bold: true))
                        .underline()
                }
            }
            .padding(16)
            .background(pal.surface)
            .border(pal.fg, width: 2)

            if store.toolbarVisible {
                HStack(spacing: 8) {
                    toolChip(pal, "TIME ZONES", worldPairs) {
                        store.tzCycleIndex = (store.tzCycleIndex + 1) % max(1, store.worldCityIds.count)
                        RetroAudio.click()
                    }
                    toolChip(pal, "STEPS / KCAL", "\(today?.steps ?? 0) · \(today?.calories ?? 0)") { store.route = .insights }
                    toolChip(pal, "SCREEN / BREAK", "\((today?.screenMins ?? 0) / 60)h\((today?.screenMins ?? 0) % 60) · \(today?.longestBreakMins ?? 0)m") { store.route = .insights }
                }
            }

            if !pages.isEmpty {
                VStack(spacing: 0) {
                    HStack {
                        Text("WIDGETS (\(store.widgetSize.rawValue.uppercased()))").font(.lcd(12, bold: true))
                        Spacer()
                        HStack(spacing: 6) {
                            Button("◀") { widgetPage = (widgetPage - 1 + pages.count) % pages.count }
                            ForEach(pages.indices, id: \.self) { i in
                                Rectangle()
                                    .fill(i == widgetPage ? pal.fg : Color.clear)
                                    .frame(width: 8, height: 8)
                                    .border(pal.fg, width: 2)
                                    .onTapGesture { widgetPage = i }
                            }
                            Button("▶") { widgetPage = (widgetPage + 1) % pages.count }
                        }
                    }
                    .padding(8)
                    .background(pal.surface)
                    .overlay(alignment: .bottom) { Rectangle().fill(pal.border).frame(height: 2) }

                    TabView(selection: $widgetPage) {
                        ForEach(pages.indices, id: \.self) { i in
                            VStack(spacing: 8) {
                                ForEach(pages[i]) { kind in
                                    widgetCard(kind, pal: pal)
                                }
                            }
                            .padding(10)
                            .tag(i)
                        }
                    }
                    .tabViewStyle(.page(indexDisplayMode: .never))
                    .frame(height: store.widgetSize == .xs ? 120 : (store.widgetSize == .large ? 320 : 225))
                }
                .border(pal.fg, width: 2)
            }
        }
    }

    private func toolChip(_ pal: ThemeColors, _ title: String, _ val: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.lcd(10)).foregroundStyle(pal.fgSoft)
                Text(val).font(.lcd(12, bold: true)).lineLimit(1)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(8)
            .background(pal.bg)
            .border(pal.border, width: 2)
        }
    }

    private func widgetCard(_ kind: WidgetKind, pal: ThemeColors) -> some View {
        let w = store.weatherDisplay
        let today = AppStore.todayKey()
        let sun = store.sunTimes
        return VStack(alignment: .leading, spacing: 4) {
            Text(kind.title).font(.lcd(11, bold: true))
            switch kind {
            case .calendar:
                Text("14:00  Design review").font(.lcd(13))
                Text("18:30  Walk & stretch").font(.lcd(13))
            case .weather:
                Text("\(w.name) · \(store.tempString(w.tempC)) · \(w.condition) (\(w.source))").font(.lcd(13))
                Text(String(format: "Sunrise %02d:%02d · Sunset %02d:%02d",
                            Int(sun.sunrise) % 24, Int((sun.sunrise.truncatingRemainder(dividingBy: 1)) * 60),
                            Int(sun.sunset) % 24, Int((sun.sunset.truncatingRemainder(dividingBy: 1)) * 60)))
                    .font(.lcd(10)).foregroundStyle(pal.fgSoft)
            case .habits:
                ForEach(store.habits.prefix(2)) { h in
                    let done = h.completedDates.contains(today)
                    Button("\(done ? "[×]" : "[ ]") \(h.name)") {
                        if let i = store.habits.firstIndex(where: { $0.id == h.id }) {
                            if done { store.habits[i].completedDates.remove(today) }
                            else { store.habits[i].completedDates.insert(today) }
                            RetroAudio.click()
                        }
                    }.font(.lcd(13)).strikethrough(done)
                }
            case .checklist:
                ForEach(store.checklist.prefix(2)) { c in
                    Button("\(c.isDone ? "[×]" : "[ ]") \(c.text)") {
                        if let i = store.checklist.firstIndex(where: { $0.id == c.id }) {
                            store.checklist[i].isDone.toggle()
                            RetroAudio.click()
                        }
                    }.font(.lcd(13)).strikethrough(c.isDone)
                }
            case .notes:
                Text(store.notes.first?.title ?? "No notes yet").font(.lcd(13, bold: true))
            case .days:
                ForEach(store.daysList.prefix(2)) { d in
                    let diff = AppStore.daysDiff(d.date, repeatYearly: d.repeatYearly)
                    Text("\(d.title) · \(diff == 0 ? "TODAY" : (diff > 0 ? "\(diff)d left" : "\(abs(diff))d since"))")
                        .font(.lcd(13))
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(8)
        .background(pal.surface)
        .border(pal.border, width: 2)
    }

    private func essentialsPanel(pal: ThemeColors, essentials: [AppItem]) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("ESSENTIALS (\(essentials.count)/32)").font(.lcd(12, bold: true))
                Spacer()
                Button("Manage") { store.route = .apps }.font(.lcd(12, bold: true)).underline()
            }
            .padding(.bottom, 4)
            .overlay(alignment: .bottom) { Rectangle().fill(pal.border).frame(height: 2) }

            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 4), spacing: 10) {
                ForEach(essentials) { app in
                    Button {
                        store.open(app)
                    } label: {
                        VStack(spacing: 6) {
                            PixelIconView(name: app.icon, color: pal.fg, colorMode: pal.colorIcons)
                                .frame(width: 28, height: 28)
                            Text(app.name)
                                .font(.lcd(11, bold: true))
                                .lineLimit(1)
                        }
                        .frame(maxWidth: .infinity, minHeight: 78)
                        .padding(6)
                        .background(pal.surface)
                        .border(pal.border, width: 2)
                    }
                    .contextMenu {
                        Button("Edit / Rename / Swap Icon") { store.editingApp = app }
                        Button("Remove from Home") {
                            if let idx = store.apps.firstIndex(where: { $0.id == app.id }) {
                                store.apps[idx].isEssential = false
                            }
                        }
                        Button("Hide App") {
                            if let idx = store.apps.firstIndex(where: { $0.id == app.id }) {
                                store.apps[idx].isHidden = true
                            }
                        }
                    }
                }
            }
        }
        .padding(12)
        .background(pal.bg)
        .border(pal.fg, width: 2)
    }

    private func currentTimeString() -> String {
        let cityId = store.worldCityIds.isEmpty ? store.cityId : store.worldCityIds[store.tzCycleIndex % store.worldCityIds.count]
        let city = WorldCity.presets.first { $0.id == cityId } ?? store.activeCity
        let f = DateFormatter()
        f.timeZone = TimeZone(identifier: city.tzId)
        f.dateFormat = store.use24h ? "HH:mm" : "hh:mm"
        return f.string(from: Date())
    }
}
