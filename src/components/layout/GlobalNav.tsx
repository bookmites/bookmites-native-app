import { Ionicons } from "@expo/vector-icons";
import { router, usePathname, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/components/ui/AppText";
import { color } from "@/const/color";
import { space, text } from "@/const/layout";

import { LastBookNavItem } from "./LastBookNavItem";
import { useLastOpenedBook } from "./useLastOpenedBook";

type StandardNavItemConfig = {
  key: string;
  label: string;
  href: Href;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  match: (pathname: string) => boolean;
};

const HOME_HREF = "/" as Href;
const LIBRARY_HREF = "/bookmites-library" as Href;
const NOTEBOOK_HREF = "/notebook" as Href;

function normalizePath(pathname: string): string {
  if (pathname === "" || pathname === "/") {
    return "/";
  }
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function isHomePath(pathname: string): boolean {
  const normalized = normalizePath(pathname);
  return normalized === "/" || normalized === "/index";
}

function NavItem({
  label,
  active,
  icon,
  iconActive,
  onPress,
}: {
  label: string;
  active: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const iconTint = active ? color.light.icon.brand.bold.selected : color.light.icon.neutral.subtle.default;
  const labelTint = active ? color.light.text.brand.bold.selected : color.light.text.neutral.subtle.default;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.navItem}
    >
      <Ionicons name={active ? iconActive : icon} size={22} color={iconTint} />
      <AppText variant="caption" style={[styles.navLabel, { color: labelTint }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const standardItems: StandardNavItemConfig[] = [
  {
    key: "home",
    label: "Home",
    href: HOME_HREF,
    icon: "home-outline",
    iconActive: "home",
    match: isHomePath,
  },
  {
    key: "library",
    label: "Library",
    href: LIBRARY_HREF,
    icon: "library-outline",
    iconActive: "library",
    match: (path) => normalizePath(path) === "/bookmites-library",
  },
  {
    key: "notebook",
    label: "Notebook",
    href: NOTEBOOK_HREF,
    icon: "document-text-outline",
    iconActive: "document-text",
    match: (path) => normalizePath(path) === "/notebook",
  },
];

export function GlobalNav() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { lastBook } = useLastOpenedBook();

  function onStandardNavPress(item: StandardNavItemConfig) {
    const normalizedPath = normalizePath(pathname);
    if (item.match(normalizedPath)) {
      return;
    }
    router.replace(item.href);
  }

  function openLastBook() {
    if (!lastBook) {
      return;
    }
    router.push({
      pathname: "/reader",
      params: { bookId: lastBook.bookId },
    });
  }

  return (
    <View
      style={[
        styles.bar,
        {
          paddingBottom: Math.max(insets.bottom, space.xs),
        },
      ]}
    >
      {standardItems.map((item) => (
        <NavItem
          key={item.key}
          label={item.label}
          active={item.match(pathname)}
          icon={item.icon}
          iconActive={item.iconActive}
          onPress={() => onStandardNavPress(item)}
        />
      ))}
      {lastBook ? (
        <LastBookNavItem
          bookId={lastBook.bookId}
          title={lastBook.title}
          onPress={openLastBook}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "stretch",
    borderTopColor: color.light.border.neutral.subtle.default,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: color.light.background.neutral.subtlest.default,
    paddingTop: space.xs,
    paddingHorizontal: space.md,
    overflow: "visible",
    zIndex: 10,
    elevation: 10,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space.xs,
    paddingVertical: space.xs,
  },
  navLabel: {
    ...text.label.sm,
  },
});