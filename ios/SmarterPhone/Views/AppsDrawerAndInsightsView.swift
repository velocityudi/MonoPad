import SwiftUI
import Charts

struct AppsDrawerView: View {
    @Environment(AppStore.self) private var store
    @State private var query = ""
    @State private var filter = "All"

    var body: some View {
        let pal = store.activePalette
        let cats = ["All", "Essentials", "Built-in", "Games", "System", "Social"]
        let list = store.apps
            .filter { !$0.isHidden }
            .filter { filter == "All" || (filter == "Essentials" ? $0.isEssential : $0.category == filter) }
            .filter { query.isEmpty || $0.name.localizedCaseInsensitiveContains(query) }
            .sorted { $0.name < $1.name }

        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("ALL APPS").font(.lcd(22, bold: true))
                Spacer()
                Button("← Home") { store.route = .home }.padding(6).border(pal.fg, width: 2)
            }
            .padding(.bottom, 6)
            .overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }

            TextField("Search apps…", text: $query)
                .padding(8).background(pal.bg).border(pal.fg, width: 2)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(cats, id: \.self) { c in
                        Button(c) { filter = c }
                            .font(.lcd(12, bold: true))
                            .padding(.horizontal, 10).padding(.vertical, 6)
                            .background(filter == c ? pal.fg : pal.bg)
                            .foregroundStyle(filter == c ? pal.bg : pal.fg)
                            .border(pal.fg, width: 2)
                    }
                }
            }

            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 220), spacing: 8)], spacing: 8) {
                    ForEach(list) { app in
                        Button { store.open(app) } label: {
                            HStack(spacing: 10) {
                                PixelIconView(name: app.icon, color: pal.fg, colorMode: pal.colorIcons)
                                    .frame(width: 24, height: 24)
                                VStack(alignment: .leading) {
                                    Text(app.name).font(.lcd(14, bold: true))
                                    Text(app.category).font(.lcd(11)).foregroundStyle(pal.fgSoft)
                                }
                                Spacer()
                                Text(app.isEssential ? "HOME" : "PAUSE")
                                    .font(.lcd(10, bold: true))
                                    .padding(.horizontal, 5).padding(.vertical, 2)
                                    .border(pal.fg, width: 1)
                            }
                            .padding(10)
                            .background(pal.surface)
                            .border(pal.border, width: 2)
                        }
                    }
                }
            }
        }
        .padding(18)
    }
}

struct InsightsView: View {
    @Environment(AppStore.self) private var store
    @State private var metric = "screenMins"

    var body: some View {
        let pal = store.activePalette
        let today = store.insights.last
        let vals = store.insights.map { val(for: $0) }
        let avg = vals.isEmpty ? 0 : vals.reduce(0, +) / vals.count

        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    Text("INSIGHTS").font(.lcd(22, bold: true))
                    Spacer()
                    Button("← Home") { store.route = .home }.padding(6).border(pal.fg, width: 2)
                }
                .padding(.bottom, 6)
                .overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 10)], spacing: 10) {
                    statBox(pal, "SCREEN", "\(today?.screenMins ?? 0)m")
                    statBox(pal, "UNLOCKS", "\(today?.unlocks ?? 0)")
                    statBox(pal, "PAUSES", "\(today?.pausesSkipped ?? 0)")
                    statBox(pal, "LONGEST BREAK", "\(today?.longestBreakMins ?? 0)m")
                }

                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 6) {
                        ForEach([("screenMins","Screen"),("unlocks","Unlocks"),("steps","Steps"),("calories","Calories")], id: \.0) { k, lbl in
                            Button(lbl) { metric = k }
                                .font(.lcd(12, bold: true))
                                .padding(.horizontal, 8).padding(.vertical, 5)
                                .background(metric == k ? pal.fg : pal.bg)
                                .foregroundStyle(metric == k ? pal.bg : pal.fg)
                                .border(pal.fg, width: 2)
                        }
                    }
                    Chart {
                        ForEach(store.insights.suffix(7)) { entry in
                            BarMark(x: .value("Day", String(entry.id.suffix(5))), y: .value("Value", val(for: entry)))
                                .foregroundStyle(pal.fg)
                        }
                        RuleMark(y: .value("Usual", avg))
                            .lineStyle(StrokeStyle(lineWidth: 2, dash: [5]))
                            .foregroundStyle(pal.fg)
                    }
                    .frame(height: 220)
                    Text("Compared with your own usual (\(avg)). No goals, streaks, or grades.")
                        .font(.lcd(12)).foregroundStyle(pal.fgSoft)
                }
                .padding(14).background(pal.surface).border(pal.fg, width: 2)
            }
            .padding(18)
        }
    }

    private func val(for e: InsightEntry) -> Int {
        switch metric {
        case "unlocks": return e.unlocks
        case "steps": return e.steps
        case "calories": return e.calories
        default: return e.screenMins
        }
    }

    private func statBox(_ pal: ThemeColors, _ k: String, _ v: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(k).font(.lcd(11)).foregroundStyle(pal.fgSoft)
            Text(v).font(.lcd(22, bold: true))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(10).background(pal.surface).border(pal.fg, width: 2)
    }
}
