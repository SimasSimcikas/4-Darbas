import { Stack, usePathname, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { useAuthStore } from "../store/authStore";

function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== "web") return <>{children}</>;

  return (
    <View style={styles.webBg}>
      <View style={styles.phone}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();

  const hydrate = useAuthStore((s) => s.hydrate);
  const token = useAuthStore((s) => s.token);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await hydrate();
      setReady(true);
    })();
  }, [hydrate]);

  useEffect(() => {
    if (!ready) return;

    const inAuth = pathname.startsWith("/auth");
    const inMain = pathname.startsWith("/main");

    if (!token && !inAuth) router.replace("/auth/login");
    if (token && !inMain) router.replace("/main/home");
  }, [ready, token, pathname, router]);

  if (!ready) {
    return (
      <PhoneFrame>
        <View style={styles.loading}>
          <ActivityIndicator />
        </View>
      </PhoneFrame>
    );
  }

  return (
    <PhoneFrame>
      <Stack screenOptions={{ headerShown: false }} />
    </PhoneFrame>
  );
}

const styles = StyleSheet.create({
  webBg: {
    flex: 1,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  phone: {
    width: 390,
    height: 844,
    backgroundColor: "#fff",
    borderRadius: 24,
    overflow: "hidden",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
