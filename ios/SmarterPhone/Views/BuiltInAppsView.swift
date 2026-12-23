import SwiftUI
import AVFoundation

struct BuiltInAppsHostView: View {
    @Environment(AppStore.self) private var store
    let appId: String

    var body: some View {
        let pal = store.activePalette
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(titleFor(appId)).font(.lcd(22, bold: true))
                Spacer()
                Button("← Home") { store.route = .home; RetroAudio.click() }
                    .font(.lcd(12, bold: true))
                    .padding(.horizontal, 10).padding(.vertical, 6)
                    .border(pal.fg, width: 2)
            }
            .padding(.bottom, 6)
            .overlay(alignment: .bottom) { Rectangle().fill(pal.fg).frame(height: 2) }

            Group {
                switch appId {
                case "habits": HabitsAppView()
                case "checklist": ChecklistAppView()
                case "notes": NotesAppView()
                case "converter": ConverterAppView()
                case "currency": CurrencyAppView()
                case "calculator": CalculatorAppView()
                case "timer": TimerStopwatchAppView()
                case "focus": FocusTimerAppView()
                case "expenses": ExpensesAppView()
                case "days": DaysAppView()
                case "radio": RadioAppView()
                default: Text("Unknown app")
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
        .padding(18)
    }

    private func titleFor(_ id: String) -> String {
        switch id {
        case "timer": return "TIMER & STOPWATCH"
        case "focus": return "FOCUS TIMER"
        default: return id.uppercased()
        }
    }
}

// 1. HABITS
private struct HabitsAppView: View {
    @Environment(AppStore.self) private var store
    @State private var selectedId: String? = nil
    @State private var newName = ""
    @State private var monthOffset = 0
    private let dayLetters = ["S", "M", "T", "W", "T", "F", "S"]

    var body: some View {
        @Bindable var s = store
        let pal = store.activePalette
        let today = AppStore.todayKey()
        let activeIdx = store.habits.firstIndex(where: { $0.id == selectedId }) ?? store.habits.indices.first
        let targetDate = Calendar.current.date(byAdding: .month, value: monthOffset, to: Date()) ?? Date()
        let comps = Calendar.current.dateComponents([.year, .month], from: targetDate)
        let firstOfMonth = Calendar.current.date(from: comps) ?? targetDate
        let firstWeekday = Calendar.current.component(.weekday, from: firstOfMonth) - 1
        let daysInMonth = Calendar.current.range(of: .day, in: .month, for: firstOfMonth)?.count ?? 30
        let monthTitle: String = {
            let f = DateFormatter(); f.dateFormat = "MMM yyyy"; return f.string(from: firstOfMonth)
        }()

        ScrollView {
            HStack(alignment: .top, spacing: 14) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("YOUR HABITS (\(store.habits.count)/14)").font(.lcd(13, bold: true))
                    ForEach($s.habits) { $habit in
                        let done = habit.completedDates.contains(today)
                        HStack {
                            Button(done ? "[×]" : "[ ]") {
                                if done { habit.completedDates.remove(today) }
                                else { habit.completedDates.insert(today) }
                                RetroAudio.click()
                            }
                            .font(.lcd(14, bold: true))
                            .padding(5)
                            .background(done ? pal.fg : pal.bg)
                            .foregroundStyle(done ? pal.bg : pal.fg)
                            .border(pal.fg, width: 2)

                            Button {
                                selectedId = habit.id
                            } label: {
                                HStack {
                                    Text(habit.name).font(.lcd(14, bold: true))
                                    Spacer()
                                }
                            }
                            Button("Del") {
                                let hid = habit.id
                                store.habits.removeAll { $0.id == hid }
                            }.font(.lcd(11)).underline()
                        }
                        .padding(8)
                        .background(pal.surface)
                        .border(selectedId == habit.id ? pal.fg : pal.border, width: 2)
                    }
                    if store.habits.count < 14 {
                        HStack {
                            TextField("Add a habit…", text: $newName)
                                .padding(8).background(pal.bg).border(pal.fg, width: 2)
                            Button("Add") {
                                let nm = newName.trimmingCharacters(in: .whitespaces)
                                guard !nm.isEmpty else { return }
                                let h = HabitItem(name: nm)
                                store.habits.append(h)
                                selectedId = h.id
                                newName = ""
                                RetroAudio.ok()
                            }
                            .padding(8).background(pal.fg).foregroundStyle(pal.bg)
                        }
                    }
                }
                .padding(12).frame(maxWidth: .infinity).background(pal.bg).border(pal.fg, width: 2)

                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text(activeIdx.map { store.habits[$0].name } ?? "MONTH").font(.lcd(13, bold: true))
                        Spacer()
                        Button("◀") { monthOffset -= 1 }
                        Text(monthTitle).font(.lcd(12, bold: true))
                        Button("▶") { monthOffset += 1 }
                    }
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 4), count: 7), spacing: 4) {
                        ForEach(0..<7, id: \.self) { i in
                            Text(dayLetters[i]).font(.lcd(10)).foregroundStyle(pal.fgSoft)
                        }
                        ForEach(0..<firstWeekday, id: \.self) { _ in Color.clear.frame(height: 30) }
                        ForEach(1...daysInMonth, id: \.self) { d in
                            let key = String(format: "%04d-%02d-%02d", comps.year ?? 2026, comps.month ?? 1, d)
                            let hit = activeIdx.map { store.habits[$0].completedDates.contains(key) } ?? false
                            Button("\(d)") {
                                if let i = activeIdx {
                                    if store.habits[i].completedDates.contains(key) { store.habits[i].completedDates.remove(key) }
                                    else { store.habits[i].completedDates.insert(key) }
                                    RetroAudio.click()
                                }
                            }
                            .font(.lcd(11, bold: hit))
                            .frame(maxWidth: .infinity, minHeight: 30)
                            .background(hit ? pal.fg : pal.surface)
                            .foregroundStyle(hit ? pal.bg : pal.fg)
                            .border(pal.border, width: 1)
                        }
                    }
                    Text("No streaks — look back over any month calmly.").font(.lcd(11)).foregroundStyle(pal.fgSoft)
                }
                .padding(12).frame(maxWidth: .infinity).background(pal.bg).border(pal.fg, width: 2)
            }
        }
    }
}

// 2. CHECKLIST
private struct ChecklistAppView: View {
    @Environment(AppStore.self) private var store
    @State private var text = ""

    var body: some View {
        @Bindable var s = store
        let pal = store.activePalette
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                TextField("Add an item…", text: $text).padding(8).background(pal.bg).border(pal.fg, width: 2)
                Button("Add") {
                    let t = text.trimmingCharacters(in: .whitespaces)
                    guard !t.isEmpty else { return }
                    store.checklist.insert(ChecklistEntry(text: t), at: 0)
                    text = ""
                    RetroAudio.click()
                }.padding(8).background(pal.fg).foregroundStyle(pal.bg)
                Button("Clear done") {
                    store.checklist.removeAll { $0.isDone }
                }.padding(8).border(pal.fg, width: 2)
            }
            ScrollView {
                VStack(spacing: 6) {
                    ForEach($s.checklist) { $item in
                        HStack {
                            Button {
                                item.isDone.toggle()
                                RetroAudio.click()
                            } label: {
                                HStack {
                                    Text("\(item.isDone ? "[×]" : "[ ]") \(item.text)")
                                        .strikethrough(item.isDone)
                                        .foregroundStyle(item.isDone ? pal.fgSoft : pal.fg)
                                    Spacer()
                                }
                            }
                            Button("Del") {
                                let cid = item.id
                                store.checklist.removeAll { $0.id == cid }
                            }
                                .font(.lcd(11)).underline()
                        }
                        .padding(10).background(pal.surface).border(pal.border, width: 2)
                    }
                }
            }
        }
    }
}

// 3. NOTES
private struct NotesAppView: View {
    @Environment(AppStore.self) private var store
    @State private var query = ""
    @State private var activeId: String? = nil

    var body: some View {
        let pal = store.activePalette
        let filtered = store.notes.filter { query.isEmpty || $0.title.localizedCaseInsensitiveContains(query) }
        let idx = store.notes.firstIndex(where: { $0.id == activeId }) ?? store.notes.firstIndex(where: { $0.id == filtered.first?.id })

        HStack(alignment: .top, spacing: 14) {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    TextField("Find by first line…", text: $query).padding(7).background(pal.bg).border(pal.fg, width: 2)
                    Button("+ New") {
                        let n = NoteEntry(body: "New note\n", updated: AppStore.todayKey())
                        store.notes.insert(n, at: 0)
                        activeId = n.id
                        RetroAudio.click()
                    }.padding(7).background(pal.fg).foregroundStyle(pal.bg)
                }
                ScrollView {
                    VStack(spacing: 6) {
                        ForEach(filtered) { n in
                            HStack {
                                Button { activeId = n.id } label: {
                                    VStack(alignment: .leading) {
                                        Text(n.title).font(.lcd(14, bold: true)).lineLimit(1)
                                        Text(n.updated).font(.lcd(10)).foregroundStyle(pal.fgSoft)
                                    }
                                    Spacer()
                                }
                                Button("Del") { store.notes.removeAll { $0.id == n.id } }
                                    .font(.lcd(11)).underline()
                            }
                            .padding(8).background(pal.surface)
                            .border((idx != nil && store.notes[idx!].id == n.id) ? pal.fg : pal.border, width: 2)
                        }
                    }
                }
            }.frame(maxWidth: 320)

            VStack(alignment: .leading, spacing: 6) {
                Text("EDITOR · AUTO-SAVED").font(.lcd(11, bold: true)).foregroundStyle(pal.fgSoft)
                if let i = idx {
                    let noteId = store.notes[i].id
                    TextEditor(text: Binding(
                        get: { store.notes.first(where: { $0.id == noteId })?.body ?? "" },
                        set: { newVal in
                            if let pos = store.notes.firstIndex(where: { $0.id == noteId }) {
                                store.notes[pos].body = newVal
                                store.notes[pos].updated = AppStore.todayKey()
                            }
                        }
                    ))
                        .scrollContentBackground(.hidden)
                        .padding(10)
                        .background(pal.surface)
                        .border(pal.fg, width: 2)
                } else {
                    Text("Create a note to start writing.").font(.lcd(14)).foregroundStyle(pal.fgSoft)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .border(pal.border, width: 2)
                }
            }
        }
    }
}

// 4. CONVERTER
private struct ConverterAppView: View {
    @Environment(AppStore.self) private var store
    @State private var cat = "Distance"
    @State private var valueText = "10"
    @State private var fromUnit = "km"
    @State private var toUnit = "mi"

    private let factors: [String: [String: Double]] = [
        "Distance": ["m": 1, "km": 1000, "cm": 0.01, "mi": 1609.344, "ft": 0.3048, "in": 0.0254, "yd": 0.9144],
        "Weight": ["kg": 1, "g": 0.001, "lb": 0.453592, "oz": 0.0283495, "st": 6.35029],
        "Volume": ["L": 1, "mL": 0.001, "gal": 3.78541, "qt": 0.946353, "cup": 0.236588],
        "Speed": ["km/h": 1, "mph": 1.60934, "m/s": 3.6, "kn": 1.852],
        "Area": ["sqm": 1, "sqft": 0.092903, "acre": 4046.86, "ha": 10000]
    ]

    var body: some View {
        let pal = store.activePalette
        let cats = ["Distance", "Weight", "Temperature", "Volume", "Speed", "Area"]
        let units = cat == "Temperature" ? ["C", "F", "K"] : Array((factors[cat] ?? [:]).keys).sorted()
        let result: String = {
            guard let v = Double(valueText) else { return "—" }
            if cat == "Temperature" {
                let c = fromUnit == "C" ? v : (fromUnit == "F" ? (v - 32) * 5 / 9 : v - 273.15)
                let out = toUnit == "C" ? c : (toUnit == "F" ? c * 9 / 5 + 32 : c + 273.15)
                return String(format: "%.2f", out)
            }
            guard let fm = factors[cat]?[fromUnit], let tm = factors[cat]?[toUnit] else { return "—" }
            return String(format: "%.4g", (v * fm) / tm)
        }()

        VStack(alignment: .leading, spacing: 12) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(cats, id: \.self) { k in
                        Button(k) {
                            cat = k
                            let u = k == "Temperature" ? ["C", "F", "K"] : Array((factors[k] ?? [:]).keys).sorted()
                            fromUnit = u.first ?? "m"
                            toUnit = u.dropFirst().first ?? fromUnit
                        }
                        .padding(.horizontal, 10).padding(.vertical, 6)
                        .background(cat == k ? pal.fg : pal.bg)
                        .foregroundStyle(cat == k ? pal.bg : pal.fg)
                        .border(pal.fg, width: 2)
                    }
                }
            }
            HStack {
                TextField("Value", text: $valueText).keyboardType(.decimalPad)
                    .padding(10).background(pal.bg).border(pal.fg, width: 2)
                Picker("From", selection: $fromUnit) { ForEach(units, id: \.self) { Text($0).tag($0) } }
                    .padding(4).border(pal.fg, width: 2)
            }
            Button("⇅ Swap") { let t = fromUnit; fromUnit = toUnit; toUnit = t; RetroAudio.click() }
                .padding(.horizontal, 12).padding(.vertical, 6).border(pal.fg, width: 2)
            HStack {
                Text(result).font(.lcd(30, bold: true))
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .padding(12).background(pal.surface).border(pal.fg, width: 2)
                Picker("To", selection: $toUnit) { ForEach(units, id: \.self) { Text($0).tag($0) } }
                    .padding(4).border(pal.fg, width: 2)
            }
        }
        .frame(maxWidth: 560)
    }
}

// 5. CURRENCY (160+ codes, offline + live fetch)
private struct CurrencyAppView: View {
    @Environment(AppStore.self) private var store
    @State private var amount = "100"
    @State private var fromCode = "USD"
    @State private var toCode = "INR"
    @State private var busy = false

    var body: some View {
        let pal = store.activePalette
        let rates = store.currencyRates ?? AppStore.baseCurrencies
        let codes = Array(rates.keys).sorted()
        let out: String = {
            guard let v = Double(amount) else { return "—" }
            let rF = rates[fromCode] ?? 1.0, rT = rates[toCode] ?? 1.0
            return String(format: "%.2f %@", (v / rF) * rT, toCode)
        }()

        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("\(codes.count) CURRENCIES").font(.lcd(13, bold: true))
                Spacer()
                Button(busy ? "Updating…" : "Refresh rates") {
                    Task { await fetchRates() }
                }
                .padding(.horizontal, 10).padding(.vertical, 6).border(pal.fg, width: 2)
            }
            HStack {
                TextField("Amount", text: $amount).keyboardType(.decimalPad)
                    .padding(10).background(pal.bg).border(pal.fg, width: 2)
                Picker("From", selection: $fromCode) { ForEach(codes, id: \.self) { Text($0).tag($0) } }
                    .padding(4).border(pal.fg, width: 2)
            }
            Button("⇅ Swap") { let t = fromCode; fromCode = toCode; toCode = t; RetroAudio.click() }
                .padding(.horizontal, 12).padding(.vertical, 6).border(pal.fg, width: 2)
            HStack {
                Text(out).font(.lcd(28, bold: true))
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .padding(12).background(pal.surface).border(pal.fg, width: 2)
                Picker("To", selection: $toCode) { ForEach(codes, id: \.self) { Text($0).tag($0) } }
                    .padding(4).border(pal.fg, width: 2)
            }
            Text("Rates: \(store.currencyUpdated) · Works offline").font(.lcd(11)).foregroundStyle(pal.fgSoft)
        }
        .frame(maxWidth: 560)
    }

    @MainActor
    private func fetchRates() async {
        busy = true
        defer { busy = false }
        guard let url = URL(string: "https://open.er-api.com/v6/latest/USD") else { return }
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            if let obj = try JSONSerialization.jsonObject(with: data) as? [String: Any],
               let raw = obj["rates"] as? [String: Double] {
                var merged = AppStore.baseCurrencies
                for (k, v) in raw { merged[k] = v }
                store.currencyRates = merged
                store.currencyUpdated = "Live · \(AppStore.todayKey())"
                RetroAudio.ok()
            }
        } catch {
            store.showToast("Using offline currency rates")
        }
    }
}

// 6. CALCULATOR
private struct CalculatorAppView: View {
    @Environment(AppStore.self) private var store
    @State private var expr = ""
    @State private var lastSum = ""

    private let keys = ["C","(",")","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","⌫","="]

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 10) {
            VStack(alignment: .trailing, spacing: 6) {
                Text(lastSum).font(.lcd(14)).foregroundStyle(pal.fgSoft)
                Text(expr.isEmpty ? "0" : expr).font(.lcd(36, bold: true)).lineLimit(2)
            }
            .frame(maxWidth: .infinity, alignment: .trailing)
            .padding(14).background(pal.surface).border(pal.fg, width: 3)

            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
                ForEach(keys, id: \.self) { k in
                    Button { tap(k) } label: {
                        Text(k).font(.lcd(20, bold: true))
                            .frame(maxWidth: .infinity, minHeight: 58)
                            .background(k == "=" ? pal.fg : pal.surface)
                            .foregroundStyle(k == "=" ? pal.bg : pal.fg)
                            .border(pal.fg, width: 2)
                    }
                }
            }
        }
        .frame(maxWidth: 420)
    }

    private func tap(_ k: String) {
        RetroAudio.key()
        if k == "C" { expr = ""; lastSum = "" }
        else if k == "⌫" { if !expr.isEmpty { expr.removeLast() } }
        else if k == "=" {
            let safe = expr.replacingOccurrences(of: "×", with: "*")
                .replacingOccurrences(of: "÷", with: "/")
                .replacingOccurrences(of: "−", with: "-")
            lastSum = "\(expr) ="
            let ns = NSExpression(format: safe)
            if let num = ns.expressionValue(with: nil, context: nil) as? NSNumber {
                let d = num.doubleValue
                expr = d.truncatingRemainder(dividingBy: 1) == 0 ? "\(Int(d))" : String(format: "%.6g", d)
            } else {
                expr = "ERR"
            }
        } else {
            expr.append(k)
        }
    }
}

// 7. TIMER & STOPWATCH
private struct TimerStopwatchAppView: View {
    @Environment(AppStore.self) private var store
    @State private var isStopwatch = false
    @State private var setSec = 300
    @State private var leftSec = 300
    @State private var timerRun = false
    @State private var swCs = 0
    @State private var swRun = false
    @State private var laps: [String] = []
    private let secTick = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    private let swTick = Timer.publish(every: 0.1, on: .main, in: .common).autoconnect()

    var body: some View {
        let pal = store.activePalette
        VStack(spacing: 14) {
            HStack(spacing: 8) {
                Button("Countdown") { isStopwatch = false }
                    .padding(8).background(!isStopwatch ? pal.fg : pal.bg).foregroundStyle(!isStopwatch ? pal.bg : pal.fg).border(pal.fg, width: 2)
                Button("Stopwatch") { isStopwatch = true }
                    .padding(8).background(isStopwatch ? pal.fg : pal.bg).foregroundStyle(isStopwatch ? pal.bg : pal.fg).border(pal.fg, width: 2)
            }
            if !isStopwatch {
                Text(String(format: "%02d:%02d", leftSec / 60, leftSec % 60))
                    .font(.lcd(58, bold: true)).frame(maxWidth: .infinity).padding(20).background(pal.surface).border(pal.fg, width: 3)
                HStack(spacing: 8) {
                    ForEach([60, 180, 300, 600, 1500], id: \.self) { sec in
                        Button("\(sec / 60)m") { setSec = sec; leftSec = sec; timerRun = false }
                            .padding(8).border(pal.fg, width: 2)
                    }
                }
                HStack(spacing: 10) {
                    Button(timerRun ? "Pause" : "Start") { timerRun.toggle(); RetroAudio.click() }
                        .padding(10).background(pal.fg).foregroundStyle(pal.bg)
                    Button("Reset") { timerRun = false; leftSec = setSec }.padding(10).border(pal.fg, width: 2)
                }
            } else {
                Text(fmtSw(swCs))
                    .font(.lcd(48, bold: true)).frame(maxWidth: .infinity).padding(20).background(pal.surface).border(pal.fg, width: 3)
                HStack(spacing: 10) {
                    Button(swRun ? "Pause" : "Start") { swRun.toggle(); RetroAudio.click() }
                        .padding(10).background(pal.fg).foregroundStyle(pal.bg)
                    Button("Lap") { if swCs > 0 { laps.insert(fmtSw(swCs), at: 0) } }.padding(10).border(pal.fg, width: 2)
                    Button("Reset") { swRun = false; swCs = 0; laps.removeAll() }.padding(10).border(pal.fg, width: 2)
                }
                ScrollView {
                    ForEach(laps.indices, id: \.self) { i in
                        HStack { Text("LAP \(laps.count - i)"); Spacer(); Text(laps[i]) }
                            .padding(6).border(pal.border, width: 1)
                    }
                }.frame(maxHeight: 160)
            }
        }
        .frame(maxWidth: 480)
        .onReceive(secTick) { _ in
            if timerRun && leftSec > 0 {
                leftSec -= 1
                if leftSec == 0 { timerRun = false; RetroAudio.chime(); store.showToast("Timer finished!") }
            }
        }
        .onReceive(swTick) { _ in
            if swRun { swCs += 10 }
        }
    }

    private func fmtSw(_ cs: Int) -> String {
        String(format: "%02d:%02d.%d", cs / 6000, (cs % 6000) / 100, (cs % 100) / 10)
    }
}

// 8. FOCUS TIMER
private struct FocusTimerAppView: View {
    @Environment(AppStore.self) private var store

    var body: some View {
        @Bindable var s = store
        let pal = store.activePalette
        VStack(spacing: 14) {
            Text(store.focusPhase.uppercased()).font(.lcd(16, bold: true))
            Text(String(format: "%02d:%02d", store.focusRemaining / 60, store.focusRemaining % 60))
                .font(.lcd(60, bold: true))
                .frame(maxWidth: .infinity).padding(22)
                .background(pal.surface).border(pal.fg, width: 3)
            HStack(spacing: 10) {
                Button(store.focusRunning ? "Pause" : "Start Focus") {
                    store.focusRunning.toggle()
                    store.focusTargetEnd = store.focusRunning ? Date().addingTimeInterval(TimeInterval(store.focusRemaining)) : nil
                    RetroAudio.click()
                }.padding(10).background(pal.fg).foregroundStyle(pal.bg)
                Button("Switch Phase") {
                    store.focusRunning = false
                    store.focusPhase = store.focusPhase == "work" ? "rest" : "work"
                    store.focusRemaining = (store.focusPhase == "work" ? store.focusWorkMin : store.focusRestMin) * 60
                }.padding(10).border(pal.fg, width: 2)
                Button("Reset") {
                    store.focusRunning = false
                    store.focusRemaining = (store.focusPhase == "work" ? store.focusWorkMin : store.focusRestMin) * 60
                }.padding(10).border(pal.fg, width: 2)
            }
            Toggle("Ask pause code while focusing", isOn: $s.focusLocksApps)
            Stepper("Work: \(store.focusWorkMin) min", value: $s.focusWorkMin, in: 5...90)
            Stepper("Rest: \(store.focusRestMin) min", value: $s.focusRestMin, in: 1...30)
        }
        .frame(maxWidth: 480)
    }
}

// 9. EXPENSES
private struct ExpensesAppView: View {
    @Environment(AppStore.self) private var store
    @State private var label = ""
    @State private var amt = ""
    @State private var cat = "Food"

    var body: some View {
        @Bindable var s = store
        let pal = store.activePalette
        let today = AppStore.todayKey()
        let monthP = String(today.prefix(7))
        let todaySum = store.expenses.filter { $0.date == today }.reduce(0) { $0 + $1.amount }
        let monthSum = store.expenses.filter { $0.date.hasPrefix(monthP) }.reduce(0) { $0 + $1.amount }
        let pct = store.expenseBudget > 0 ? min(1.0, monthSum / store.expenseBudget) : 0

        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                HStack(spacing: 10) {
                    box(pal, "TODAY", "\(store.expenseCurrency) \(Int(todaySum))")
                    box(pal, "MONTH", "\(store.expenseCurrency) \(Int(monthSum))")
                    box(pal, "BUDGET (\(Int(pct * 100))%)", "\(store.expenseCurrency) \(Int(store.expenseBudget))")
                }
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Rectangle().fill(pal.surface)
                        Rectangle().fill(pal.fg).frame(width: geo.size.width * pct)
                    }.border(pal.fg, width: 2)
                }.frame(height: 16)

                HStack {
                    TextField("What did you buy?", text: $label).padding(8).background(pal.bg).border(pal.fg, width: 2)
                    TextField("Amount", text: $amt).keyboardType(.decimalPad).frame(width: 110).padding(8).background(pal.bg).border(pal.fg, width: 2)
                    Picker("Cat", selection: $cat) {
                        ForEach(["Food", "Travel", "Bills", "Books", "Other"], id: \.self) { Text($0).tag($0) }
                    }
                    Button("Log") {
                        guard !label.isEmpty, let v = Double(amt) else { return }
                        store.expenses.insert(.init(label: label, amount: v, category: cat, date: today), at: 0)
                        label = ""; amt = ""
                        RetroAudio.click()
                    }.padding(8).background(pal.fg).foregroundStyle(pal.bg)
                }
                Stepper("Monthly Budget: \(store.expenseCurrency) \(Int(store.expenseBudget))", value: $s.expenseBudget, in: 0...200000, step: 500)

                ForEach(store.expenses) { e in
                    HStack {
                        VStack(alignment: .leading) {
                            Text(e.label).font(.lcd(14, bold: true))
                            Text("\(e.category) · \(e.date)").font(.lcd(11)).foregroundStyle(pal.fgSoft)
                        }
                        Spacer()
                        Text("\(store.expenseCurrency) \(Int(e.amount))").font(.lcd(14, bold: true))
                        Button("Del") { store.expenses.removeAll { $0.id == e.id } }.font(.lcd(11)).underline()
                    }.padding(8).background(pal.surface).border(pal.border, width: 2)
                }
            }
        }
    }

    private func box(_ pal: ThemeColors, _ k: String, _ v: String) -> some View {
        VStack(alignment: .leading) {
            Text(k).font(.lcd(10)).foregroundStyle(pal.fgSoft)
            Text(v).font(.lcd(18, bold: true))
        }.frame(maxWidth: .infinity, alignment: .leading).padding(10).background(pal.surface).border(pal.fg, width: 2)
    }
}

// 10. DAYS (Count down & count up)
private struct DaysAppView: View {
    @Environment(AppStore.self) private var store
    @State private var title = ""
    @State private var date = Date().addingTimeInterval(14 * 86400)
    @State private var repeatYr = false

    var body: some View {
        let pal = store.activePalette
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                ForEach(store.daysList) { d in
                    let diff = AppStore.daysDiff(d.date, repeatYearly: d.repeatYearly)
                    let badge = diff == 0 ? "TODAY" : (diff > 0 ? "\(diff)d left" : "\(abs(diff))d since")
                    HStack {
                        VStack(alignment: .leading) {
                            Text(d.title).font(.lcd(15, bold: true))
                            Text("\(d.date)\(d.repeatYearly ? " · yearly" : "")").font(.lcd(11)).foregroundStyle(pal.fgSoft)
                        }
                        Spacer()
                        Text(badge).font(.lcd(16, bold: true))
                        Button("Del") { store.daysList.removeAll { $0.id == d.id } }.font(.lcd(11)).underline()
                    }.padding(10).background(pal.surface).border(pal.fg, width: 2)
                }
                VStack(alignment: .leading, spacing: 8) {
                    Text("ADD DATE").font(.lcd(13, bold: true))
                    TextField("Trip, birthday, habit start…", text: $title).padding(8).background(pal.bg).border(pal.fg, width: 2)
                    DatePicker("Date", selection: $date, displayedComponents: .date)
                    Toggle("Repeat every year", isOn: $repeatYr)
                    Button("Save Date") {
                        guard !title.trimmingCharacters(in: .whitespaces).isEmpty else { return }
                        let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"
                        store.daysList.append(.init(title: title, date: f.string(from: date), repeatYearly: repeatYr))
                        title = ""
                        RetroAudio.ok()
                    }.padding(10).background(pal.fg).foregroundStyle(pal.bg)
                }.padding(12).background(pal.bg).border(pal.fg, width: 2)
            }
        }
    }
}

// 11. RADIO (Native AVPlayer + 6 presets + sleep timer)
@Observable
final class RadioController {
    static let shared = RadioController()
    var player: AVPlayer?
    var current: RadioStation = RadioStation.presets[0]
    var isPlaying = false
    var sleepEnd: Date? = nil

    func play(_ st: RadioStation) {
        current = st
        guard let url = URL(string: st.url) else { return }
        player = AVPlayer(url: url)
        player?.play()
        isPlaying = true
    }

    func toggle() {
        if isPlaying { player?.pause(); isPlaying = false }
        else { play(current) }
    }

    func setSleep(minutes: Int) {
        guard minutes > 0 else { sleepEnd = nil; return }
        sleepEnd = Date().addingTimeInterval(Double(minutes) * 60)
        Task { @MainActor in
            try? await Task.sleep(for: .seconds(minutes * 60))
            if let end = self.sleepEnd, end <= Date() {
                self.player?.pause()
                self.isPlaying = false
                self.sleepEnd = nil
            }
        }
    }
}

private struct RadioAppView: View {
    @Environment(AppStore.self) private var store
    @State private var radio = RadioController.shared
    @State private var bars: [Int] = Array(repeating: 2, count: 14)
    private let viz = Timer.publish(every: 0.35, on: .main, in: .common).autoconnect()

    var body: some View {
        let pal = store.activePalette
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        VStack(alignment: .leading) {
                            Text(radio.current.name).font(.lcd(20, bold: true))
                            Text(radio.current.genre).font(.lcd(12)).foregroundStyle(pal.fgSoft)
                        }
                        Spacer()
                        HStack(alignment: .bottom, spacing: 3) {
                            ForEach(bars.indices, id: \.self) { i in
                                Rectangle().fill(pal.fg).frame(width: 5, height: CGFloat(bars[i] * 5))
                            }
                        }.frame(height: 36)
                        Button(radio.isPlaying ? "Stop" : "Play") { radio.toggle(); RetroAudio.click() }
                            .padding(.horizontal, 14).padding(.vertical, 8).background(pal.fg).foregroundStyle(pal.bg)
                    }
                    HStack(spacing: 6) {
                        Text("Sleep:").font(.lcd(12))
                        ForEach([0, 15, 30, 60], id: \.self) { m in
                            Button(m == 0 ? "Off" : "\(m)m") { radio.setSleep(minutes: m) }
                                .font(.lcd(12)).padding(.horizontal, 8).padding(.vertical, 4).border(pal.fg, width: 2)
                        }
                    }
                }.padding(14).background(pal.surface).border(pal.fg, width: 2)

                LazyVGrid(columns: [GridItem(.adaptive(minimum: 220), spacing: 8)], spacing: 8) {
                    ForEach(Array(RadioStation.presets.enumerated()), id: \.element.id) { idx, st in
                        Button { radio.play(st); RetroAudio.click() } label: {
                            HStack {
                                Text(idx < 6 ? "P\(idx + 1)" : "·").font(.lcd(10, bold: true)).padding(4).border(pal.fg, width: 1)
                                VStack(alignment: .leading) {
                                    Text(st.name).font(.lcd(14, bold: true))
                                    Text(st.genre).font(.lcd(11)).foregroundStyle(pal.fgSoft)
                                }
                                Spacer()
                                Text(radio.current.id == st.id && radio.isPlaying ? "■" : "▶")
                            }
                            .padding(10).background(pal.surface)
                            .border(radio.current.id == st.id ? pal.fg : pal.border, width: radio.current.id == st.id ? 3 : 2)
                        }
                    }
                }
            }
        }
        .onReceive(viz) { _ in
            if radio.isPlaying { bars = (0..<14).map { _ in Int.random(in: 1...7) } }
        }
    }
}
