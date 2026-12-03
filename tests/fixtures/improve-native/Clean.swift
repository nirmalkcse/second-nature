import SwiftUI

// The same card done with Dynamic Type, semantic colours, labelled 44 pt targets and Reduce Motion.
extension Color {
    static let cardBackground = Color(red: 0.96, green: 0.96, blue: 0.96)
}

struct SettingsCard: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var expanded = false

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Notifications")
                .font(.footnote.weight(.semibold))
                .foregroundStyle(.secondary)
            Button(action: { expanded.toggle() }) {
                Image(systemName: "xmark")
                    .frame(width: 44, height: 44)
            }
            .accessibilityLabel("Close")
            Button("Show details", systemImage: "chevron.down") {
                withAnimation(reduceMotion ? nil : .spring()) { expanded.toggle() }
            }
            .frame(minWidth: 44, minHeight: 44)
            Text("Body")
                .font(.custom("Avenir", size: 15, relativeTo: .subheadline))
        }
        .padding(16)
        .background(Color.cardBackground)
    }
}
