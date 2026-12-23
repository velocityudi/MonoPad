import SwiftUI
import AudioToolbox

/// Retro piezo click & LCD chime feedback using native iOS AudioToolbox / UIImpactFeedbackGenerator.
enum RetroAudio {
    static var enabled: Bool = true

    static func click() {
        guard enabled else { return }
        AudioServicesPlaySystemSound(1104)
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
    }

    static func key() {
        guard enabled else { return }
        AudioServicesPlaySystemSound(1103)
    }

    static func ok() {
        guard enabled else { return }
        AudioServicesPlaySystemSound(1057)
        UINotificationFeedbackGenerator().notificationOccurred(.success)
    }

    static func err() {
        guard enabled else { return }
        AudioServicesPlaySystemSound(1073)
        UINotificationFeedbackGenerator().notificationOccurred(.error)
    }

    static func chime() {
        guard enabled else { return }
        AudioServicesPlaySystemSound(1005)
        UINotificationFeedbackGenerator().notificationOccurred(.success)
    }
}
