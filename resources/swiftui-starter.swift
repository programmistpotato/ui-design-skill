// Apple Design Skill — Native SwiftUI 1:1 Starter (HIG 2025-2026 / Liquid Glass Ready)
// Note: For iOS 17/18 deployment targets, wrap `.glassEffect()` and `.tabBarMinimizeBehavior`
// in `#available(iOS 26, macOS 26, *)` with `.background(.ultraThinMaterial)` fallbacks.

import SwiftUI

struct AppleDesignStarterView: View {
    @State private var selectedTab: AppTab = .settings
    @State private var searchText: String = ""
    @State private var notificationsEnabled: Bool = true
    @State private var syncEnabled: Bool = true
    @State private var showWelcomeSheet: Bool = false

    enum AppTab: Hashable {
        case settings, summary, workspace, search
    }

    var body: some View {
        TabView(selection: $selectedTab) {
            Tab("Settings", systemImage: "gearshape.fill", value: .settings) {
                SettingsBlueprintView(
                    notificationsEnabled: $notificationsEnabled,
                    syncEnabled: $syncEnabled,
                    showWelcomeSheet: $showWelcomeSheet
                )
            }

            Tab("Summary", systemImage: "heart.text.square.fill", value: .summary) {
                SummaryBentoView()
            }

            Tab("Workspace", systemImage: "sidebar.left", value: .workspace) {
                MacSplitViewBlueprint()
            }

            // Detached trailing Search Role pill in iOS 26+ Floating Tab Bar
            Tab(value: .search, role: .search) {
                NavigationStack {
                    AppleEmptyStateView(query: searchText)
                        .navigationTitle("Search")
                }
                .searchable(text: $searchText, prompt: "Search settings and metrics")
            }
        }
        // Automatically shrinks floating Liquid Glass Tab Bar while scrolling down
        .tabBarMinimizeBehavior(.onScrollDown)
        .sheet(isPresented: $showWelcomeSheet) {
            AppleWelcomeSheetView()
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
    }
}

// MARK: - 1. Settings 1:1 Inset Grouped Blueprint
struct SettingsBlueprintView: View {
    @Binding var notificationsEnabled: Bool
    @Binding var syncEnabled: Bool
    @Binding var showWelcomeSheet: Bool

    var body: some View {
        NavigationStack {
            List {
                // Account Banner Section
                Section {
                    Button {
                        showWelcomeSheet = true
                    } label: {
                        HStack(spacing: 14) {
                            Image(systemName: "person.crop.circle.fill")
                                .font(.system(size: 52))
                                .symbolRenderingMode(.hierarchical)
                                .foregroundStyle(.blue)

                            VStack(alignment: .leading, spacing: 2) {
                                Text("Daniel Miller")
                                    .font(.title3.weight(.semibold))
                                    .foregroundStyle(.primary)
                                Text("Apple Account, iCloud+, and Services")
                                    .font(.footnote)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        .padding(.vertical, 4)
                    }
                }

                // Standard Inset Grouped Rows with 29x29 Squircle Icon Badges
                Section {
                    Toggle(isOn: $notificationsEnabled.animation(.snappy)) {
                        SettingsRowLabel(title: "Notifications", systemImage: "bell.badge.fill", color: .red)
                    }
                    .sensoryFeedback(.selection, trigger: notificationsEnabled)

                    Toggle(isOn: $syncEnabled.animation(.snappy)) {
                        SettingsRowLabel(title: "iCloud Sync", systemImage: "icloud.fill", color: .blue)
                    }
                    .sensoryFeedback(.selection, trigger: syncEnabled)

                    NavigationLink {
                        Text("Detail Screen")
                            .navigationTitle("Appearance")
                            .navigationBarTitleDisplayMode(.inline)
                    } label: {
                        HStack {
                            SettingsRowLabel(title: "Appearance", systemImage: "sparkles", color: .indigo)
                            Spacer()
                            Text("Liquid Glass")
                                .foregroundStyle(.secondary)
                        }
                    }
                } header: {
                    Text("General")
                } footer: {
                    Text("System controls adapt automatically to Dark Mode, Dynamic Type, and Reduce Transparency.")
                }
            }
            .listStyle(.insetGrouped)
            .navigationTitle("Settings")
            .toolbar {
                ToolbarItemGroup(placement: .topBarTrailing) {
                    Button("Welcome", systemImage: "sparkles") {
                        showWelcomeSheet = true
                    }
                }
            }
        }
    }
}

struct SettingsRowLabel: View {
    let title: String
    let systemImage: String
    let color: Color

    var body: some View {
        HStack(spacing: 15) {
            ZStack {
                RoundedRectangle(cornerRadius: 6.5, style: .continuous)
                    .fill(color.gradient)
                    .frame(width: 29, height: 29)
                Image(systemName: systemImage)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(.white)
            }
            Text(title)
                .font(.body)
        }
    }
}

// MARK: - 2. Health / Weather Concentric Bento Blueprint
struct SummaryBentoView: View {
    @State private var isExpanded = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    // Content Card: NEVER put Liquid Glass on content cards
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Label("ACTIVITY", systemImage: "flame.fill")
                                .font(.footnote.weight(.semibold))
                                .foregroundStyle(.pink)
                            Spacer()
                            Text("Today")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }

                        Text("1,420 kcal")
                            .font(.system(size: 34, weight: .bold, design: .rounded))
                            .monospacedDigit()

                        // Concentric Inner Element: R_inner = 24 - 16 = 8 (or capsule)
                        HStack {
                            Text("94% of daily Move goal")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button("Details") {
                                withAnimation(.snappy(duration: 0.35, extraBounce: 0.12)) {
                                    isExpanded.toggle()
                                }
                            }
                            .buttonStyle(.borderedProminent)
                            .buttonBorderShape(.capsule)
                            .controlSize(.small)
                        }
                        .padding(12)
                        .background(Color(.tertiarySystemFill), in: .rect(cornerRadius: 12, style: .continuous))
                    }
                    .padding(16)
                    .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 24, style: .continuous))
                }
                .padding(16)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Summary")
        }
    }
}

// MARK: - 3. Multi-Column Split View Blueprint (iPadOS / macOS)
struct MacSplitViewBlueprint: View {
    @State private var selectedFolder: String? = "All Notes"
    @State private var selectedNote: String? = "Liquid Glass Rules"
    @State private var showInspector: Bool = true

    private let folders = ["All Notes", "Design System", "Archive"]
    private let notes = ["Liquid Glass Rules", "Concentric Radius Math", "Spring Motion Specs"]

    var body: some View {
        NavigationSplitView {
            List(folders, id: \.self, selection: $selectedFolder) { folder in
                Label(folder, systemImage: "folder")
            }
            .navigationTitle("Folders")
        } content: {
            List(notes, id: \.self, selection: $selectedNote) { note in
                Text(note)
            }
            .navigationTitle(selectedFolder ?? "Notes")
        } detail: {
            if let selectedNote {
                VStack(alignment: .leading, spacing: 12) {
                    Text(selectedNote)
                        .font(.title.bold())
                    Text("Three-column workspace with a translucent sidebar, content list, and trailing inspector.")
                        .foregroundStyle(.secondary)
                    Spacer()
                }
                .padding(24)
                .frame(maxWidth: .infinity, alignment: .leading)
                .inspector(isPresented: $showInspector) {
                    Form {
                        Section("Document") {
                            LabeledContent("Typography", value: "SF Pro")
                            LabeledContent("Words", value: "64")
                        }
                    }
                    .inspectorColumnWidth(min: 240, ideal: 260, max: 300)
                }
                .toolbar {
                    ToolbarItem(placement: .primaryAction) {
                        Button("Inspector", systemImage: "sidebar.right") {
                            withAnimation(.snappy) { showInspector.toggle() }
                        }
                    }
                }
            } else {
                ContentUnavailableView(
                    "No Note Selected",
                    systemImage: "doc.text",
                    description: Text("Choose a note from the list to view or edit it.")
                )
            }
        }
    }
}

// MARK: - 4. ContentUnavailableView Empty State Blueprint
struct AppleEmptyStateView: View {
    let query: String

    var body: some View {
        if query.isEmpty {
            ContentUnavailableView(
                "Search Anything",
                systemImage: "magnifyingglass",
                description: Text("Find settings, metrics, or design tokens across the app.")
            )
        } else {
            ContentUnavailableView.search(text: query)
        }
    }
}

// MARK: - 5. Iconic Apple Welcome Onboarding Sheet Blueprint
struct AppleWelcomeSheetView: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(spacing: 28) {
            Spacer(minLength: 12)

            Text("Welcome to Apple Design")
                .font(.largeTitle.bold())
                .multilineTextAlignment(.center)

            VStack(alignment: .leading, spacing: 20) {
                WelcomeFeatureRow(
                    symbol: "sparkles",
                    color: .blue,
                    title: "Liquid Glass Chrome",
                    subtitle: "Floating navigation layers adapt naturally to content beneath."
                )
                WelcomeFeatureRow(
                    symbol: "square.on.square.squircle.dashed",
                    color: .indigo,
                    title: "Concentric Geometry",
                    subtitle: "Nested containers align cleanly around a single curvature center."
                )
                WelcomeFeatureRow(
                    symbol: "hand.tap.fill",
                    color: .green,
                    title: "Interruptible Motion",
                    subtitle: "Spring physics and haptics respond 1:1 to every gesture."
                )
            }
            .padding(.horizontal, 8)

            Spacer()

            VStack(spacing: 12) {
                Text("Designed around Clarity, Deference, and Depth.")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                Button {
                    dismiss()
                } label: {
                    Text("Continue")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .frame(height: 50)
                }
                .buttonStyle(.borderedProminent)
                .buttonBorderShape(.capsule)
            }
        }
        .padding(24)
    }
}

struct WelcomeFeatureRow: View {
    let symbol: String
    let color: Color
    let title: String
    let subtitle: String

    var body: some View {
        HStack(alignment: .top, spacing: 16) {
            Image(systemName: symbol)
                .font(.system(size: 30, weight: .semibold))
                .foregroundStyle(color)
                .frame(width: 40, height: 40)

            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.subheadline.weight(.semibold))
                Text(subtitle)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }
}
