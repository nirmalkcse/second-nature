import SwiftUI

// A settings card with the usual problems: fixed sizes, literal colours, a tiny icon button.
struct SettingsCard: View {
    @State private var expanded = false

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Notifications")
                .font(.system(size: 13, weight: .semibold))
                .foregroundColor(Color(red: 0.6, green: 0.6, blue: 0.6))
                .background(Color.white)
            Text("Fine print")
                .font(.system(size: 9))
            Button(action: { expanded.toggle() }) {
                Image(systemName: "xmark")
                    .frame(width: 24, height: 24)
            }
            Button {
                withAnimation(.spring()) { expanded.toggle() }
            } label: {
                Image(systemName: "chevron.down")
            }
            .frame(width: 32, height: 32)
            Text("Body")
                .font(.custom("Avenir", fixedSize: 15))
        }
        .padding(13)
        .background(Color(hex: "#F4F4F4"))
    }
}
