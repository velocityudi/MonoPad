import WidgetKit
import SwiftUI

struct LCDEntry: TimelineEntry {
    let date: Date
}

struct LCDProvider: TimelineProvider {
    func placeholder(in context: Context) -> LCDEntry { LCDEntry(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (LCDEntry) -> Void) { completion(LCDEntry(date: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<LCDEntry>) -> Void) {
        let now = Date()
        let next = Calendar.current.date(byAdding: .minute, value: 1, to: now) ?? now.addingTimeInterval(60)
        completion(Timeline(entries: [LCDEntry(date: now)], policy: .after(next)))
    }
}

struct SmarterPhoneWidgetView: View {
    var entry: LCDEntry
    private let bg = Color(red: 200/255, green: 208/255, blue: 190/255)
    private let fg = Color(red: 29/255, green: 38/255, blue: 26/255)

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("SMARTERPHONE").font(.system(size: 10, weight: .bold, design: .monospaced))
                Spacer()
                Text("LCD").font(.system(size: 10, weight: .bold, design: .monospaced))
            }
            Text(entry.date, style: .time)
                .font(.system(size: 36, weight: .bold, design: .monospaced))
            Text(entry.date, format: .dateTime.weekday(.abbreviated).month(.abbreviated).day())
                .font(.system(size: 13, weight: .semibold, design: .monospaced))
            Spacer()
            Text("Stay calm. Tap to open.")
                .font(.system(size: 11, design: .monospaced))
                .opacity(0.75)
        }
        .foregroundStyle(fg)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding()
        .containerBackground(bg, for: .widget)
    }
}

@main
struct SmarterPhoneWidget: Widget {
    let kind: String = "SmarterPhoneWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: LCDProvider()) { entry in
            SmarterPhoneWidgetView(entry: entry)
        }
        .configurationDisplayName("SmarterPhone LCD")
        .description("Minimalist two-tone retro LCD clock widget for your iPad Home Screen.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
