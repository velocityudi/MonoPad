import SwiftUI

enum ColorMode: String, CaseIterable, Codable {
    case light, dark, sun
    var label: String { self == .sun ? "Follow Sun" : rawValue.capitalized }
}

struct ThemeColors {
    let bg: Color
    let surface: Color
    let fg: Color
    let bezel: Color
    let bezelBorder: Color
    let isDark: Bool
    let colorIcons: Bool
    let hasPocketFrame: Bool

    var fgSoft: Color { fg.opacity(0.6) }
    var border: Color { fg.opacity(0.35) }
}

enum SPTheme: String, CaseIterable, Codable, Identifiable {
    case classic, amber, backlight, ice, paper, terminal, crash, pocket, midnight, color
    var id: String { rawValue }

    var name: String { rawValue.capitalized }
    var isFree: Bool { self == .classic }
    var tintable: Bool { [.classic, .amber, .backlight, .ice, .terminal, .pocket].contains(self) }
    var colorIcons: Bool { self == .color }
    var hasPocketFrame: Bool { self == .pocket }

    func resolved(isDark: Bool, tint: Double) -> ThemeColors {
        let base: (String, String, String, String, String) = {
            switch (self, isDark) {
            case (.classic, false):   return ("#c8d0be", "#bdc6b2", "#1d261a", "#2b2f2a", "#444943")
            case (.classic, true):    return ("#1e241d", "#262d24", "#c8d4bc", "#141713", "#2d332c")
            case (.amber, false):     return ("#f2dfba", "#e7d0a3", "#3b2406", "#2d1e0b", "#4c3314")
            case (.amber, true):      return ("#120b02", "#1d1205", "#ffb238", "#0b0702", "#332008")
            case (.backlight, false): return ("#bce8dc", "#a7ded0", "#0c3029", "#182b27", "#2a4a43")
            case (.backlight, true):  return ("#07221d", "#0c2f28", "#5ff0cf", "#041411", "#164d42")
            case (.ice, false):       return ("#dce7f2", "#cbd9e8", "#102135", "#1c2633", "#334459")
            case (.ice, true):        return ("#0e1722", "#162233", "#b9d8f7", "#080e16", "#273a54")
            case (.paper, false):     return ("#f2f0eb", "#e7e4dc", "#161616", "#222222", "#444444")
            case (.paper, true):      return ("#161616", "#222222", "#eceae4", "#0c0c0c", "#353535")
            case (.terminal, false):  return ("#d4ebd4", "#c1e0c1", "#0c330c", "#132413", "#264426")
            case (.terminal, true):   return ("#051205", "#0a1f0a", "#52ff60", "#030a03", "#184218")
            case (.crash, false):     return ("#d8e0f5", "#c4d0ee", "#0b227a", "#141d3c", "#283972")
            case (.crash, true):      return ("#0827a8", "#0e32c4", "#e2e6ee", "#05145c", "#2b4ed4")
            case (.pocket, false):    return ("#9bbc0f", "#8bac0f", "#0f380f", "#b2b2b8", "#6d6d75")
            case (.pocket, true):     return ("#1b2b0a", "#243a0d", "#9bbc0f", "#686870", "#44444a")
            case (.midnight, false):  return ("#ededed", "#dfdfdf", "#000000", "#101010", "#303030")
            case (.midnight, true):   return ("#000000", "#0f0f0f", "#ffffff", "#000000", "#2b2b2b")
            case (.color, false):     return ("#d4d6dc", "#c5c8d0", "#1e222a", "#2b2e36", "#484d59")
            case (.color, true):      return ("#191c22", "#22262f", "#dfe4ee", "#101216", "#353a46")
            }
        }()

        let f = (tint - 25.0) / 100.0
        var bg = Color(hex: base.0)
        var surface = Color(hex: base.1)
        var fg = Color(hex: base.2)
        if self == .classic && abs(f) > 0.01 {
            if !isDark {
                bg = f >= 0 ? Color.mix(base.0, "#9dbb47", f * 0.72) : Color.mix(base.0, "#d7d7d7", min(1, abs(f) * 2.2))
                surface = f >= 0 ? Color.mix(base.1, "#8da93c", f * 0.72) : Color.mix(base.1, "#c8c8c8", min(1, abs(f) * 2.2))
                fg = f >= 0 ? Color.mix(base.2, "#132a0e", f * 0.7) : Color.mix(base.2, "#1a1a1a", min(1, abs(f) * 1.5))
            } else {
                bg = f >= 0 ? Color.mix(base.0, "#1c2b0e", f * 0.8) : Color.mix(base.0, "#1a1a1a", min(1, abs(f) * 2.0))
                fg = f >= 0 ? Color.mix(base.2, "#b7e05c", f * 0.7) : Color.mix(base.2, "#e0e0e0", min(1, abs(f) * 2.0))
            }
        }
        return ThemeColors(
            bg: bg,
            surface: surface,
            fg: fg,
            bezel: Color(hex: base.3),
            bezelBorder: Color(hex: base.4),
            isDark: isDark,
            colorIcons: colorIcons,
            hasPocketFrame: hasPocketFrame
        )
    }
}

extension Color {
    init(hex: String) {
        let clean = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var val: UInt64 = 0
        Scanner(string: clean).scanHexInt64(&val)
        self.init(
            red: Double((val >> 16) & 0xFF) / 255.0,
            green: Double((val >> 8) & 0xFF) / 255.0,
            blue: Double(val & 0xFF) / 255.0
        )
    }

    static func mix(_ h1: String, _ h2: String, _ t: Double) -> Color {
        func rgb(_ h: String) -> (Double, Double, Double) {
            var val: UInt64 = 0
            Scanner(string: h.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)).scanHexInt64(&val)
            return (Double((val >> 16) & 0xFF) / 255.0, Double((val >> 8) & 0xFF) / 255.0, Double(val & 0xFF) / 255.0)
        }
        let a = rgb(h1), b = rgb(h2), k = max(0, min(1, t))
        return Color(red: a.0 + (b.0 - a.0) * k, green: a.1 + (b.1 - a.1) * k, blue: a.2 + (b.2 - a.2) * k)
    }
}
