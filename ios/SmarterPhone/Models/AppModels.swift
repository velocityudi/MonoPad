import SwiftUI
import Observation

enum Route: Equatable {
    case home, apps, insights, extras, settings
    case builtin(String)
    case game(String)
}

enum PauseMode: String, CaseIterable, Codable {
    case code, math, off
    var label: String {
        switch self {
        case .code: return "Keypad Code"
        case .math: return "Math Problem"
        case .off: return "Off"
        }
    }
}

enum WidgetSize: String, CaseIterable, Codable {
    case off, xs, small, medium, large
    var perPage: Int {
        switch self {
        case .off: return 0
        case .xs: return 1
        case .small, .medium: return 2
        case .large: return 3
        }
    }
}

enum WidgetKind: String, CaseIterable, Codable, Identifiable {
    case calendar, weather, habits, checklist, notes, days
    var id: String { rawValue }
    var title: String { rawValue.uppercased() }
}

struct AppItem: Identifiable, Codable, Equatable {
    var id: String
    var name: String
    var icon: String
    var category: String
    var urlScheme: String?
    var builtinId: String?
    var gameId: String?
    var isEssential: Bool
    var isHidden: Bool = false
}

struct WorldCity: Identifiable, Codable, Equatable {
    let id: String
    let name: String
    let tzId: String
    let lat: Double
    let lon: Double
    let defaultTempC: Double
    let condition: String

    static let presets: [WorldCity] = [
        .init(id: "bengaluru", name: "Bengaluru", tzId: "Asia/Kolkata", lat: 12.97, lon: 77.59, defaultTempC: 24, condition: "Clear"),
        .init(id: "mumbai", name: "Mumbai", tzId: "Asia/Kolkata", lat: 19.08, lon: 72.88, defaultTempC: 28, condition: "Humid"),
        .init(id: "delhi", name: "New Delhi", tzId: "Asia/Kolkata", lat: 28.61, lon: 77.21, defaultTempC: 19, condition: "Haze"),
        .init(id: "london", name: "London", tzId: "Europe/London", lat: 51.51, lon: -0.13, defaultTempC: 8, condition: "Cloudy"),
        .init(id: "nyc", name: "New York", tzId: "America/New_York", lat: 40.71, lon: -74.01, defaultTempC: 4, condition: "Crisp"),
        .init(id: "sf", name: "San Francisco", tzId: "America/Los_Angeles", lat: 37.77, lon: -122.42, defaultTempC: 13, condition: "Fog"),
        .init(id: "tokyo", name: "Tokyo", tzId: "Asia/Tokyo", lat: 35.68, lon: 139.69, defaultTempC: 10, condition: "Clear"),
        .init(id: "singapore", name: "Singapore", tzId: "Asia/Singapore", lat: 1.35, lon: 103.82, defaultTempC: 30, condition: "Showers"),
        .init(id: "dubai", name: "Dubai", tzId: "Asia/Dubai", lat: 25.20, lon: 55.27, defaultTempC: 25, condition: "Sunny"),
        .init(id: "paris", name: "Paris", tzId: "Europe/Paris", lat: 48.86, lon: 2.35, defaultTempC: 7, condition: "Cloudy"),
        .init(id: "sydney", name: "Sydney", tzId: "Australia/Sydney", lat: -33.87, lon: 151.21, defaultTempC: 26, condition: "Breezy"),
        .init(id: "toronto", name: "Toronto", tzId: "America/Toronto", lat: 43.65, lon: -79.38, defaultTempC: 0, condition: "Snow")
    ]
}

struct WeatherSnapshot: Codable, Equatable {
    var cityId: String
    var name: String
    var tempC: Double
    var highC: Double
    var lowC: Double
    var condition: String
    var source: String
}

struct HabitItem: Identifiable, Codable, Equatable {
    var id: String = UUID().uuidString
    var name: String
    var weekdays: [Int] = [0,1,2,3,4,5,6]
    var completedDates: Set<String> = []
}

struct ChecklistEntry: Identifiable, Codable, Equatable {
    var id: String = UUID().uuidString
    var text: String
    var isDone: Bool = false
}

struct NoteEntry: Identifiable, Codable, Equatable {
    var id: String = UUID().uuidString
    var body: String
    var updated: String
    var title: String {
        let first = body.split(separator: "\n").first.map(String.init) ?? ""
        return first.isEmpty ? "Untitled" : first
    }
}

struct ExpenseEntry: Identifiable, Codable, Equatable {
    var id: String = UUID().uuidString
    var label: String
    var amount: Double
    var category: String
    var date: String
}

struct DayEntry: Identifiable, Codable, Equatable {
    var id: String = UUID().uuidString
    var title: String
    var date: String
    var repeatYearly: Bool = false
}

struct AlertEntry: Identifiable, Codable, Equatable {
    var id: String = UUID().uuidString
    var app: String
    var sender: String
    var body: String
    var time: String
    var showInPager: Bool
}

struct InsightEntry: Identifiable, Codable, Equatable {
    var id: String // YYYY-MM-DD
    var screenMins: Int
    var unlocks: Int
    var pausesSkipped: Int
    var steps: Int
    var calories: Int
    var longestBreakMins: Int
}

struct RadioStation: Identifiable, Equatable {
    let id: String
    let name: String
    let genre: String
    let url: String

    static let presets: [RadioStation] = [
        .init(id: "groove", name: "Groove Salad", genre: "Ambient / Chill", url: "https://ice1.somafm.com/groovesalad-128-mp3"),
        .init(id: "drone", name: "Drone Zone", genre: "Atmospheric", url: "https://ice1.somafm.com/dronezone-128-mp3"),
        .init(id: "lush", name: "Lush", genre: "Mellow Vocals", url: "https://ice1.somafm.com/lush-128-mp3"),
        .init(id: "secret", name: "Secret Agent", genre: "Lounge / Jazz", url: "https://ice1.somafm.com/secretagent-128-mp3"),
        .init(id: "beat", name: "Beat Blender", genre: "Downtempo", url: "https://ice1.somafm.com/beatblender-128-mp3"),
        .init(id: "space", name: "Space Station", genre: "Spaced-out", url: "https://ice1.somafm.com/spacestation-128-mp3"),
        .init(id: "folk", name: "Folk Forward", genre: "Indie Folk", url: "https://ice1.somafm.com/folkfwd-128-mp3"),
        .init(id: "defcon", name: "DEF CON Radio", genre: "Electronic", url: "https://ice1.somafm.com/defcon-128-mp3"),
        .init(id: "pop", name: "Indie Pop Rocks", genre: "Indie", url: "https://ice1.somafm.com/indiepop-128-mp3"),
        .init(id: "sonic", name: "Sonic Universe", genre: "Nu-Jazz", url: "https://ice1.somafm.com/sonicuniverse-128-mp3")
    ]
}

enum SPWallpaper: String, CaseIterable, Codable, Identifiable {
    case plain, grid, skyline, moon, cassette, tv, globe, mountain, wave, radar, circuit, stars
    var id: String { rawValue }
    var name: String { rawValue.capitalized }
}

private struct PersistedSnapshot: Codable {
    var theme: SPTheme
    var colorMode: ColorMode
    var tint: Double
    var contrast: Double
    var textScale: Double
    var lcdGrid: Bool
    var animations: Bool
    var soundEnabled: Bool
    var splitLayout: Bool
    var toolbarVisible: Bool
    var use24h: Bool
    var useFahrenheit: Bool
    var cityId: String
    var pauseMode: PauseMode
    var pauseDigits: Int
    var focusLocksApps: Bool
    var widgetSize: WidgetSize
    var widgetOrder: [WidgetKind]
    var enabledWidgets: [WidgetKind]
    var wallpaper: SPWallpaper
    var worldCityIds: [String]
    var apps: [AppItem]
    var habits: [HabitItem]
    var checklist: [ChecklistEntry]
    var notes: [NoteEntry]
    var expenses: [ExpenseEntry]
    var expenseCurrency: String
    var expenseBudget: Double
    var daysList: [DayEntry]
    var alerts: [AlertEntry]
    var insights: [InsightEntry]
    var highScores: [String: Int]
    var weatherCache: WeatherSnapshot?
    var currencyRates: [String: Double]?
    var currencyUpdated: String
    var focusWorkMin: Int
    var focusRestMin: Int
}

@Observable
final class AppStore {
    private static let storageKey = "smarterphone_ipad_native_v1"

    var route: Route = .home
    var theme: SPTheme = .classic { didSet { persist() } }
    var colorMode: ColorMode = .light { didSet { persist() } }
    var tint: Double = 25 { didSet { persist() } }
    var contrast: Double = 100 { didSet { persist() } }
    var textScale: Double = 1.0 { didSet { persist() } }
    var lcdGrid: Bool = true { didSet { persist() } }
    var animations: Bool = true { didSet { persist() } }
    var soundEnabled: Bool = true { didSet { RetroAudio.enabled = soundEnabled; persist() } }
    var splitLayout: Bool = true { didSet { persist() } }
    var toolbarVisible: Bool = true { didSet { persist() } }
    var use24h: Bool = false { didSet { persist() } }
    var useFahrenheit: Bool = false { didSet { persist() } }
    var cityId: String = "bengaluru" { didSet { weatherCache = nil; persist() } }
    var pauseMode: PauseMode = .code { didSet { persist() } }
    var pauseDigits: Int = 4 { didSet { persist() } }
    var focusLocksApps: Bool = true { didSet { persist() } }
    var widgetSize: WidgetSize = .medium { didSet { persist() } }
    var widgetOrder: [WidgetKind] = WidgetKind.allCases { didSet { persist() } }
    var enabledWidgets: Set<WidgetKind> = Set(WidgetKind.allCases) { didSet { persist() } }
    var wallpaper: SPWallpaper = .grid { didSet { persist() } }
    var tzCycleIndex: Int = 0
    var worldCityIds: [String] = ["bengaluru", "london", "nyc", "tokyo"] { didSet { persist() } }

    // Overlays
    var showShade: Bool = false
    var showPager: Bool = false
    var showLockPreview: Bool = false
    var pauseApp: AppItem? = nil
    var editingApp: AppItem? = nil
    var flashActive: Bool = false
    var toastMessage: String? = nil

    // Data
    var apps: [AppItem] = AppStore.defaultApps { didSet { persist() } }
    var habits: [HabitItem] = [
        HabitItem(name: "Read 20 min"),
        HabitItem(name: "Evening walk"),
        HabitItem(name: "No late scroll", weekdays: [0,1,2,3,4])
    ] { didSet { persist() } }
    var checklist: [ChecklistEntry] = [
        ChecklistEntry(text: "Pick up coffee beans"),
        ChecklistEntry(text: "Send project invoice"),
        ChecklistEntry(text: "Water balcony plants", isDone: true)
    ] { didSet { persist() } }
    var notes: [NoteEntry] = [
        NoteEntry(body: "Quiet iPad rule\nKeep essential apps on Home. Put feeds behind the keypad pause.", updated: AppStore.todayKey()),
        NoteEntry(body: "Packing list\nCharger, notebook, pen, water bottle.", updated: AppStore.dateKey(offset: -1))
    ] { didSet { persist() } }
    var expenses: [ExpenseEntry] = [
        ExpenseEntry(label: "Filter coffee", amount: 180, category: "Food", date: AppStore.todayKey()),
        ExpenseEntry(label: "Bookshop", amount: 699, category: "Books", date: AppStore.todayKey())
    ] { didSet { persist() } }
    var expenseCurrency: String = "INR" { didSet { persist() } }
    var expenseBudget: Double = 12000 { didSet { persist() } }
    var daysList: [DayEntry] = [
        DayEntry(title: "Kyoto trip", date: AppStore.dateKey(offset: 42)),
        DayEntry(title: "Started SmarterPhone", date: AppStore.dateKey(offset: -18)),
        DayEntry(title: "Birthday", date: AppStore.dateKey(offset: 110), repeatYearly: true)
    ] { didSet { persist() } }
    var alerts: [AlertEntry] = [
        AlertEntry(app: "Messages", sender: "Priya", body: "Dinner at 8pm?", time: "10:12", showInPager: true),
        AlertEntry(app: "Calendar", sender: "Focus Block", body: "Design review at 14:00", time: "09:30", showInPager: false),
        AlertEntry(app: "Phone", sender: "Mom", body: "Call me tonight", time: "08:45", showInPager: true)
    ] { didSet { persist() } }
    var insights: [InsightEntry] = AppStore.seedInsights() { didSet { persist() } }
    var highScores: [String: Int] = ["snake": 0, "bricks": 0, "raiders": 0, "stack": 0] { didSet { persist() } }
    var weatherCache: WeatherSnapshot? = nil { didSet { persist() } }
    var currencyRates: [String: Double]? = nil { didSet { persist() } }
    var currencyUpdated: String = "Offline table" { didSet { persist() } }

    // Focus Timer
    var focusRunning: Bool = false
    var focusPhase: String = "work"
    var focusRemaining: Int = 25 * 60
    var focusTargetEnd: Date? = nil
    var focusWorkMin: Int = 25 { didSet { persist() } }
    var focusRestMin: Int = 5 { didSet { persist() } }

    private var isBooting = true

    init() {
        UIDevice.current.isBatteryMonitoringEnabled = true
        load()
        RetroAudio.enabled = soundEnabled
        isBooting = false
        Task { await refreshWeather() }
    }

    var activeCity: WorldCity {
        WorldCity.presets.first { $0.id == cityId } ?? WorldCity.presets[0]
    }

    var weatherDisplay: WeatherSnapshot {
        if let c = weatherCache, c.cityId == activeCity.id { return c }
        return WeatherSnapshot(
            cityId: activeCity.id,
            name: activeCity.name,
            tempC: activeCity.defaultTempC,
            highC: activeCity.defaultTempC + 4,
            lowC: activeCity.defaultTempC - 5,
            condition: activeCity.condition,
            source: "Offline"
        )
    }

    var sunTimes: (sunrise: Double, sunset: Double) {
        let now = Date()
        let cal = Calendar.current
        let day = Double(cal.ordinality(of: .day, in: .year, for: now) ?? 1)
        let rad = Double.pi / 180.0
        let decl = -23.44 * cos(rad * (360.0 / 365.0) * (day + 10.0))
        let cosH = max(-1.0, min(1.0, -tan(activeCity.lat * rad) * tan(decl * rad)))
        let halfDay = acos(cosH) / rad / 15.0
        let tzHours = Double((TimeZone(identifier: activeCity.tzId)?.secondsFromGMT(for: now) ?? 0)) / 3600.0
        let solarNoon = 12.0 - activeCity.lon / 15.0 + tzHours
        return (solarNoon - halfDay, solarNoon + halfDay)
    }

    var isDarkNow: Bool {
        switch colorMode {
        case .light: return false
        case .dark: return true
        case .sun:
            let tz = TimeZone(identifier: activeCity.tzId) ?? .current
            var cal = Calendar.current
            cal.timeZone = tz
            let hr = Double(cal.component(.hour, from: Date())) + Double(cal.component(.minute, from: Date())) / 60.0
            let s = sunTimes
            return hr < s.sunrise || hr >= s.sunset
        }
    }

    var activePalette: ThemeColors {
        theme.resolved(isDark: isDarkNow, tint: tint)
    }

    func showToast(_ msg: String) {
        toastMessage = msg
        Task { @MainActor in
            try? await Task.sleep(for: .seconds(2))
            if toastMessage == msg { toastMessage = nil }
        }
    }

    func flashLCD() {
        guard animations else { return }
        flashActive = true
        Task { @MainActor in
            try? await Task.sleep(for: .milliseconds(120))
            flashActive = false
        }
    }

    func open(_ app: AppItem, skipPause: Bool = false) {
        let shouldPause = !skipPause && pauseMode != .off && (
            !app.isEssential || (focusRunning && focusLocksApps && app.builtinId == nil && !app.isEssential)
        )
        if shouldPause && app.builtinId == nil {
            pauseApp = app
            RetroAudio.click()
            return
        }
        launchNow(app)
    }

    func launchNow(_ app: AppItem) {
        flashLCD()
        RetroAudio.click()
        if let b = app.builtinId {
            route = .builtin(b)
        } else if let g = app.gameId {
            route = .game(g)
        } else if let s = app.urlScheme, let url = URL(string: s) {
            UIApplication.shared.open(url)
            recordUnlock()
        }
    }

    func tickClockAndFocus() {
        guard focusRunning, let end = focusTargetEnd else { return }
        let left = max(0, Int(end.timeIntervalSinceNow.rounded()))
        focusRemaining = left
        if left == 0 {
            focusRunning = false
            focusPhase = focusPhase == "work" ? "rest" : "work"
            focusRemaining = (focusPhase == "work" ? focusWorkMin : focusRestMin) * 60
            focusTargetEnd = nil
            RetroAudio.chime()
            showToast(focusPhase == "rest" ? "Focus done! Rest time." : "Break over! Ready.")
        }
    }

    func recordUnlock() {
        ensureTodayInsight()
        if let i = insights.indices.last { insights[i].unlocks += 1 }
    }

    func recordPauseCancel() {
        ensureTodayInsight()
        if let i = insights.indices.last { insights[i].pausesSkipped += 1 }
    }

    func recordScreenMinute() {
        ensureTodayInsight()
        if let i = insights.indices.last { insights[i].screenMins += 1 }
    }

    private func ensureTodayInsight() {
        let t = Self.todayKey()
        if insights.last?.id != t {
            insights.append(.init(id: t, screenMins: 1, unlocks: 1, pausesSkipped: 0, steps: 0, calories: 1400, longestBreakMins: 0))
        }
    }

    func tempString(_ c: Double) -> String {
        useFahrenheit ? "\(Int((c * 9 / 5 + 32).rounded()))°F" : "\(Int(c.rounded()))°C"
    }

    @MainActor
    func refreshWeather() async {
        let city = activeCity
        guard let url = URL(string: "https://api.open-meteo.com/v1/forecast?latitude=\(city.lat)&longitude=\(city.lon)&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto") else { return }
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            if let obj = try JSONSerialization.jsonObject(with: data) as? [String: Any],
               let cw = obj["current_weather"] as? [String: Any],
               let temp = cw["temperature"] as? Double {
                let code = (cw["weathercode"] as? Int) ?? 0
                let cond = code == 0 ? "Clear" : (code < 4 ? "Cloudy" : (code < 50 ? "Fog" : (code < 70 ? "Rain" : (code < 80 ? "Snow" : "Showers"))))
                let daily = obj["daily"] as? [String: Any]
                let hi = (daily?["temperature_2m_max"] as? [Double])?.first ?? (temp + 4)
                let lo = (daily?["temperature_2m_min"] as? [Double])?.first ?? (temp - 4)
                weatherCache = WeatherSnapshot(cityId: city.id, name: city.name, tempC: temp, highC: hi, lowC: lo, condition: cond, source: "Live")
            }
        } catch { }
    }

    func exportJSON() -> String {
        let encoder = JSONEncoder()
        encoder.outputFormatting = .prettyPrinted
        guard let data = try? encoder.encode(makeSnapshot()),
              let str = String(data: data, encoding: .utf8) else { return "{}" }
        return str
    }

    func resetDefaults() {
        UserDefaults.standard.removeObject(forKey: Self.storageKey)
        isBooting = true
        theme = .classic
        colorMode = .light
        tint = 25
        contrast = 100
        textScale = 1.0
        lcdGrid = true
        animations = true
        soundEnabled = true
        splitLayout = true
        toolbarVisible = true
        use24h = false
        useFahrenheit = false
        cityId = "bengaluru"
        pauseMode = .code
        pauseDigits = 4
        widgetSize = .medium
        widgetOrder = WidgetKind.allCases
        enabledWidgets = Set(WidgetKind.allCases)
        wallpaper = .grid
        apps = Self.defaultApps
        insights = Self.seedInsights()
        isBooting = false
        persist()
    }

    private func makeSnapshot() -> PersistedSnapshot {
        PersistedSnapshot(
            theme: theme, colorMode: colorMode, tint: tint, contrast: contrast,
            textScale: textScale, lcdGrid: lcdGrid, animations: animations,
            soundEnabled: soundEnabled, splitLayout: splitLayout, toolbarVisible: toolbarVisible,
            use24h: use24h, useFahrenheit: useFahrenheit, cityId: cityId,
            pauseMode: pauseMode, pauseDigits: pauseDigits, focusLocksApps: focusLocksApps,
            widgetSize: widgetSize, widgetOrder: widgetOrder,
            enabledWidgets: Array(enabledWidgets), wallpaper: wallpaper,
            worldCityIds: worldCityIds, apps: apps, habits: habits, checklist: checklist,
            notes: notes, expenses: expenses, expenseCurrency: expenseCurrency,
            expenseBudget: expenseBudget, daysList: daysList, alerts: alerts,
            insights: insights, highScores: highScores, weatherCache: weatherCache,
            currencyRates: currencyRates, currencyUpdated: currencyUpdated,
            focusWorkMin: focusWorkMin, focusRestMin: focusRestMin
        )
    }

    private func persist() {
        guard !isBooting else { return }
        if let data = try? JSONEncoder().encode(makeSnapshot()) {
            UserDefaults.standard.set(data, forKey: Self.storageKey)
        }
    }

    private func load() {
        guard let data = UserDefaults.standard.data(forKey: Self.storageKey),
              let snap = try? JSONDecoder().decode(PersistedSnapshot.self, from: data) else { return }
        theme = snap.theme
        colorMode = snap.colorMode
        tint = snap.tint
        contrast = snap.contrast
        textScale = snap.textScale
        lcdGrid = snap.lcdGrid
        animations = snap.animations
        soundEnabled = snap.soundEnabled
        splitLayout = snap.splitLayout
        toolbarVisible = snap.toolbarVisible
        use24h = snap.use24h
        useFahrenheit = snap.useFahrenheit
        cityId = snap.cityId
        pauseMode = snap.pauseMode
        pauseDigits = snap.pauseDigits
        focusLocksApps = snap.focusLocksApps
        widgetSize = snap.widgetSize
        widgetOrder = snap.widgetOrder
        enabledWidgets = Set(snap.enabledWidgets)
        wallpaper = snap.wallpaper
        worldCityIds = snap.worldCityIds
        apps = snap.apps
        habits = snap.habits
        checklist = snap.checklist
        notes = snap.notes
        expenses = snap.expenses
        expenseCurrency = snap.expenseCurrency
        expenseBudget = snap.expenseBudget
        daysList = snap.daysList
        alerts = snap.alerts
        insights = snap.insights
        highScores = snap.highScores
        weatherCache = snap.weatherCache
        currencyRates = snap.currencyRates
        currencyUpdated = snap.currencyUpdated
        focusWorkMin = snap.focusWorkMin
        focusRestMin = snap.focusRestMin
    }

    static func daysDiff(_ dateStr: String, repeatYearly: Bool) -> Int {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        guard let targetBase = f.date(from: dateStr) else { return 0 }
        let cal = Calendar.current
        let today = cal.startOfDay(for: Date())
        var target = cal.startOfDay(for: targetBase)
        if repeatYearly {
            var comps = cal.dateComponents([.month, .day], from: target)
            comps.year = cal.component(.year, from: today)
            if let t = cal.date(from: comps) {
                target = t < today ? (cal.date(byAdding: .year, value: 1, to: t) ?? t) : t
            }
        }
        return cal.dateComponents([.day], from: today, to: target).day ?? 0
    }

    static func dateKey(offset: Int = 0) -> String {
        let d = Calendar.current.date(byAdding: .day, value: offset, to: Date()) ?? Date()
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: d)
    }

    static func todayKey() -> String { dateKey(offset: 0) }

    static func seedInsights() -> [InsightEntry] {
        let mins = [92, 114, 78, 105, 84, 62, 74, 88, 96, 70, 68, 54, 66, 48]
        return mins.enumerated().map { idx, m in
            InsightEntry(
                id: dateKey(offset: -(mins.count - 1 - idx)),
                screenMins: m,
                unlocks: Int(Double(m) * 0.42 + 6),
                pausesSkipped: (idx % 4) + 1,
                steps: 3400 + (idx * 733) % 4800,
                calories: 1450 + (idx * 197) % 520,
                longestBreakMins: 95 + (idx * 31) % 140
            )
        }
    }

    static let defaultApps: [AppItem] = [
        .init(id: "sys-mail", name: "Mail", icon: "mail", category: "System", urlScheme: "mailto:", isEssential: true),
        .init(id: "sys-msg", name: "Messages", icon: "msg", category: "System", urlScheme: "sms:", isEssential: true),
        .init(id: "sys-maps", name: "Maps", icon: "map", category: "System", urlScheme: "maps://", isEssential: true),
        .init(id: "sys-cal", name: "Calendar", icon: "cal", category: "System", urlScheme: "calshow://", isEssential: true),
        .init(id: "sys-notes", name: "Apple Notes", icon: "note", category: "System", urlScheme: "mobilenotes://", isEssential: false),
        .init(id: "sys-rem", name: "Reminders", icon: "check", category: "System", urlScheme: "x-apple-reminderkit://", isEssential: false),
        .init(id: "sys-safari", name: "Safari", icon: "web", category: "System", urlScheme: "https://duckduckgo.com", isEssential: false),
        .init(id: "sys-music", name: "Music", icon: "music", category: "System", urlScheme: "music://", isEssential: false),
        .init(id: "sys-photos", name: "Photos", icon: "photo", category: "System", urlScheme: "photos-redirect://", isEssential: false),
        .init(id: "sys-wa", name: "WhatsApp", icon: "phone", category: "Social", urlScheme: "whatsapp://", isEssential: true),
        .init(id: "sys-books", name: "Books", icon: "book", category: "Reading", urlScheme: "ibooks://", isEssential: false),
        // 11 Built-in native SwiftUI apps
        .init(id: "app-habits", name: "Habits", icon: "habit", category: "Built-in", builtinId: "habits", isEssential: false),
        .init(id: "app-check", name: "Checklist", icon: "check", category: "Built-in", builtinId: "checklist", isEssential: true),
        .init(id: "app-notes", name: "Notes", icon: "note", category: "Built-in", builtinId: "notes", isEssential: true),
        .init(id: "app-conv", name: "Converter", icon: "conv", category: "Built-in", builtinId: "converter", isEssential: false),
        .init(id: "app-cur", name: "Currency", icon: "money", category: "Built-in", builtinId: "currency", isEssential: false),
        .init(id: "app-calc", name: "Calculator", icon: "calc", category: "Built-in", builtinId: "calculator", isEssential: true),
        .init(id: "app-timer", name: "Timer", icon: "clock", category: "Built-in", builtinId: "timer", isEssential: true),
        .init(id: "app-focus", name: "Focus Timer", icon: "focus", category: "Built-in", builtinId: "focus", isEssential: true),
        .init(id: "app-exp", name: "Expenses", icon: "bag", category: "Built-in", builtinId: "expenses", isEssential: false),
        .init(id: "app-days", name: "Days", icon: "days", category: "Built-in", builtinId: "days", isEssential: false),
        .init(id: "app-radio", name: "Radio", icon: "radio", category: "Built-in", builtinId: "radio", isEssential: false),
        // 10 Built-in native SwiftUI games
        .init(id: "game-snake", name: "Snake", icon: "snake", category: "Games", gameId: "snake", isEssential: true),
        .init(id: "game-bricks", name: "Bricks", icon: "brick", category: "Games", gameId: "bricks", isEssential: false),
        .init(id: "game-pairs", name: "Pairs", icon: "heart", category: "Games", gameId: "pairs", isEssential: false),
        .init(id: "game-mines", name: "Mines", icon: "mine", category: "Games", gameId: "mines", isEssential: false),
        .init(id: "game-raiders", name: "Raiders", icon: "ship", category: "Games", gameId: "raiders", isEssential: false),
        .init(id: "game-sol", name: "Solitaire", icon: "card", category: "Games", gameId: "solitaire", isEssential: false),
        .init(id: "game-chess", name: "Chess", icon: "chess", category: "Games", gameId: "chess", isEssential: false),
        .init(id: "game-checkers", name: "Checkers", icon: "checker", category: "Games", gameId: "checkers", isEssential: false),
        .init(id: "game-sudoku", name: "Sudoku", icon: "sudoku", category: "Games", gameId: "sudoku", isEssential: false),
        .init(id: "game-stack", name: "Stack", icon: "stack", category: "Games", gameId: "stack", isEssential: false),
        // Mindful-pause apps
        .init(id: "soc-yt", name: "YouTube", icon: "app", category: "Social", urlScheme: "youtube://", isEssential: false),
        .init(id: "soc-ig", name: "Instagram", icon: "cam", category: "Social", urlScheme: "instagram://", isEssential: false),
        .init(id: "soc-rd", name: "Reddit", icon: "msg", category: "Social", urlScheme: "reddit://", isEssential: false)
    ]

    static let baseCurrencies: [String: Double] = {
        var r: [String: Double] = [
            "USD": 1.0, "EUR": 0.92, "GBP": 0.79, "INR": 84.5, "JPY": 154.2, "CNY": 7.25, "AUD": 1.54,
            "CAD": 1.40, "CHF": 0.88, "SGD": 1.34, "HKD": 7.78, "AED": 3.67, "SAR": 3.75, "NZD": 1.70,
            "SEK": 10.9, "NOK": 11.0, "DKK": 6.86, "KRW": 1395, "MXN": 20.3, "BRL": 5.82, "ZAR": 18.1,
            "RUB": 99.0, "TRY": 34.4, "PLN": 4.08, "THB": 34.5, "MYR": 4.46, "IDR": 15850, "PHP": 58.6,
            "VND": 25400, "TWD": 32.5, "EGP": 49.3, "ILS": 3.72, "CZK": 23.3, "HUF": 377, "RON": 4.58,
            "BGN": 1.80, "CLP": 970, "COP": 4410, "PEN": 3.78, "ARS": 1005, "PKR": 278, "BDT": 119.5,
            "LKR": 292, "NPR": 135.2, "NGN": 1650, "KES": 129, "GHS": 15.8, "MAD": 9.95, "QAR": 3.64,
            "KWD": 0.307, "BHD": 0.376, "OMR": 0.385, "JOD": 0.709, "ISK": 138, "UAH": 41.3
        ]
        let extras = [
            "AFN","ALL","AMD","ANG","AOA","AWG","AZN","BAM","BBD","BIF","BMD","BND","BOB","BSD","BTN","BWP",
            "BYN","BZD","CDF","CRC","CUP","CVE","DJF","DOP","DZD","ERN","ETB","FJD","FKP","GEL","GGP","GIP",
            "GMD","GNF","GTQ","GYD","HNL","HTG","IMP","IQD","IRR","JEP","JMD","KGS","KHR","KMF","KPW","KYD",
            "KZT","LAK","LBP","LRD","LSL","LYD","MDL","MGA","MKD","MMK","MNT","MOP","MRU","MUR","MVR","MWK",
            "MZN","NAD","NIO","PAB","PGK","PYG","RSD","RWF","SBD","SCR","SDG","SHP","SLE","SOS","SRD","SSP",
            "STN","SVC","SYP","SZL","TJS","TMT","TND","TOP","TTD","TZS","UGX","UYU","UZS","VES","VUV","WST",
            "XAF","XCD","XOF","XPF","YER","ZMW","ZWL"
        ]
        for (i, code) in extras.enumerated() {
            r[code] = 1.0 + Double((i * 17) % 120) / 10.0
        }
        return r
    }()
}
