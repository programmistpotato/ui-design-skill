// Apple Design Skill — Native SwiftUI 1:1 Starter (HIG 2025–2026 / Liquid Glass Ready)
// Note: For iOS 17/18 deployment targets, wrap `.glassEffect()` and `.tabBarMinimizeBehavior`
// in `#available(iOS 26, macOS 26, *)` with `.background(.ultraThinMaterial)` fallbacks.

import SwiftUI

struct AppleDesignStarterView: View {
    @State private var selectedTab: AppTab = .settings
    @State private var searchText: String = ""
    @State private var notificationsEnabled: Bool = true
    @State private var syncEnabled: Bool = true
    @State private var showSheet: Bool = false

    enum AppTab: Hashable {
        case settings, summary, search
    }

    var body: some View {
        TabView(selection: $selectedTab) {
            Tab("Настройки", systemImage: "gearshape.fill", value: .settings) {
                SettingsBlueprintView(
                    notificationsEnabled: $notificationsEnabled,
                    syncEnabled: $syncEnabled,
                    showSheet: $showSheet
                )
            }

            Tab("Сводка", systemImage: "heart.text.square.fill", value: .summary) {
                SummaryBentoView()
            }

            // Isolated trailing Search Role pill in iOS 26+ Floating Tab Bar
            Tab(value: .search, role: .search) {
                NavigationStack {
                    ContentUnavailableView.search(text: searchText)
                        .navigationTitle("Поиск")
                }
                .searchable(text: $searchText, prompt: "Поиск разделов")
            }
        }
        // Automatically shrinks floating Liquid Glass Tab Bar while scrolling down
        .tabBarMinimizeBehavior(.onScrollDown)
        .sheet(isPresented: $showSheet) {
            AppleSheetDetailView()
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
    }
}

// MARK: - 1. Settings 1:1 Inset Grouped Blueprint
struct SettingsBlueprintView: View {
    @Binding var notificationsEnabled: Bool
    @Binding var syncEnabled: Bool
    @Binding var showSheet: Bool

    var body: some View {
        NavigationStack {
            List {
                // Account Banner Section
                Section {
                    Button {
                        showSheet = true
                    } label: {
                        HStack(spacing: 14) {
                            Image(systemName: "person.crop.circle.fill")
                                .font(.system(size: 52))
                                .symbolRenderingMode(.hierarchical)
                                .foregroundStyle(.blue)

                            VStack(alignment: .leading, spacing: 2) {
                                Text("Даниил Михайловский")
                                    .font(.title3.weight(.semibold))
                                    .foregroundStyle(.primary)
                                Text("Аккаунт Apple, iCloud и сервисы")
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
                        SettingsRowLabel(title: "Уведомления", systemImage: "bell.badge.fill", color: .red)
                    }
                    .sensoryFeedback(.selection, trigger: notificationsEnabled)

                    Toggle(isOn: $syncEnabled.animation(.snappy)) {
                        SettingsRowLabel(title: "Синхронизация", systemImage: "icloud.fill", color: .blue)
                    }
                    .sensoryFeedback(.selection, trigger: syncEnabled)

                    NavigationLink {
                        Text("Детальный экран")
                            .navigationTitle("Оформление")
                            .navigationBarTitleDisplayMode(.inline)
                    } label: {
                        HStack {
                            SettingsRowLabel(title: "Оформление", systemImage: "sparkles", color: .indigo)
                            Spacer()
                            Text("Liquid Glass")
                                .foregroundStyle(.secondary)
                        }
                    }
                } header: {
                    Text("Основные")
                } footer: {
                    Text("Системные компоненты автоматически адаптируются к светлой теме, тёмной теме и Reduce Transparency.")
                }
            }
            .listStyle(.insetGrouped)
            .navigationTitle("Настройки")
            .toolbar {
                // Grouped functional glass actions in Navigation Bar
                ToolbarItemGroup(placement: .topBarTrailing) {
                    Button("Добавить", systemImage: "plus") {
                        showSheet = true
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

// MARK: - 2. Health/Weather Concentric Bento Blueprint
struct SummaryBentoView: View {
    @State private var isExpanded = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    // Content Card: NEVER put Liquid Glass on content cards!
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Label("АКТИВНОСТЬ", systemImage: "flame.fill")
                                .font(.footnote.weight(.semibold))
                                .foregroundStyle(.pink)
                            Spacer()
                            Text("Сегодня")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }

                        Text("1 420 ккал")
                            .font(.system(size: 34, weight: .bold, design: .rounded))
                            .monospacedDigit()

                        // Concentric Inner Element: R_inner = 24 - 16 = 8 (or capsule)
                        HStack {
                            Text("Цель выполнена на 94%")
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button("Детали") {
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
            .navigationTitle("Сводка")
        }
    }
}

// MARK: - 3. Modal Sheet Blueprint
struct AppleSheetDetailView: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                Image(systemName: "checkmark.seal.fill")
                    .font(.system(size: 56))
                    .foregroundStyle(.blue)
                    .symbolEffect(.bounce)

                Text("Готово к работе")
                    .font(.title2.weight(.bold))

                Text("Лист использует стандартный Grabber, системные отступы и плавную пружину .smooth.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)

                Spacer()

                Button {
                    dismiss()
                } label: {
                    Text("Продолжить")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .frame(height: 50)
                }
                .buttonStyle(.borderedProminent)
                .buttonBorderShape(.capsule)
            }
            .padding(24)
            .navigationTitle("Новый модуль")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Закрыть", systemImage: "xmark") {
                        dismiss()
                    }
                }
            }
        }
    }
}
