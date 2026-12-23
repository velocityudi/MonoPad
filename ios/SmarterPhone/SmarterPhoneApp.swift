import SwiftUI

@main
struct SmarterPhoneApp: App {
    @State private var store = AppStore()

    var body: some Scene {
        WindowGroup {
            RootContainerView()
                .environment(store)
                .statusBarHidden(true)
        }
    }
}

struct RootContainerView: View {
    @Environment(AppStore.self) private var store
    @State private var tickSec = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    @State private var tickMin = Timer.publish(every: 60, on: .main, in: .common).autoconnect()

    var body: some View {
        let palette = store.activePalette
        ZStack {
            (palette.hasPocketFrame ? palette.bezel : palette.bg)
                .ignoresSafeArea()

            VStack(spacing: 0) {
                StatusBarView()
                Group {
                    switch store.route {
                    case .home:
                        HomeView()
                            .transition(.opacity.combined(with: .offset(y: 4)))
                    case .apps:
                        AppsDrawerView()
                            .transition(.opacity.combined(with: .offset(y: 22)))
                    case .insights:
                        InsightsView()
                            .transition(.opacity)
                    case .extras:
                        ExtrasView()
                            .transition(.opacity)
                    case .settings:
                        SettingsView()
                            .transition(.opacity)
                    case .builtin(let id):
                        BuiltInAppsHostView(appId: id)
                            .transition(.opacity)
                    case .game(let id):
                        GamesHostView(gameId: id)
                            .transition(.opacity)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .animation(store.animations ? .easeOut(duration: 0.16) : nil, value: store.route)

                if store.route == .home {
                    BottomBarView()
                }
            }
            .background(palette.bg)
            .foregroundStyle(palette.fg)
            .contrast(store.contrast / 100.0)
            .overlay {
                if store.lcdGrid {
                    LCDGridOverlay(color: palette.fg)
                        .allowsHitTesting(false)
                }
            }
            .overlay {
                if store.flashActive {
                    palette.fg.opacity(0.75)
                        .ignoresSafeArea()
                        .allowsHitTesting(false)
                }
            }
            .padding(palette.hasPocketFrame ? 16 : 0)
            .border(palette.hasPocketFrame ? palette.bezelBorder : .clear, width: palette.hasPocketFrame ? 6 : 0)

            if store.showShade {
                ShadeOverlayView()
                    .transition(.opacity.combined(with: .offset(y: -20)))
            }
            if let pending = store.pauseApp {
                PauseKeypadOverlay(app: pending)
                    .transition(.opacity)
            }
            if let editing = store.editingApp {
                AppContextOverlay(app: editing)
                    .transition(.opacity)
            }
            if store.showLockPreview {
                LockScreenPreviewOverlay()
                    .transition(.opacity)
            }
            if store.showPager {
                PagerModeOverlay()
                    .transition(.opacity)
            }
            if let msg = store.toastMessage {
                VStack {
                    Spacer()
                    Text(msg)
                        .font(.lcd(13, bold: true))
                        .padding(.horizontal, 14).padding(.vertical, 8)
                        .background(palette.fg)
                        .foregroundStyle(palette.bg)
                        .border(palette.fg, width: 2)
                        .padding(.bottom, 74)
                }
                .allowsHitTesting(false)
            }
        }
        .font(.lcd(15 * store.textScale))
        .preferredColorScheme(palette.isDark ? .dark : .light)
        .onReceive(tickSec) { _ in store.tickClockAndFocus() }
        .onReceive(tickMin) { _ in store.recordScreenMinute() }
    }
}

extension Font {
    static func lcd(_ size: CGFloat, bold: Bool = false) -> Font {
        let name = bold ? "SmarterLCD-Bold" : "SmarterLCD-Regular"
        return .custom(name, size: size)
    }
}
