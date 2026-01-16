import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { apiClient, setToken } from "../../src/api/api";
import AppButton from "../../src/components/AppButton";
import AppInput from "../../src/components/AppInput";
import { useAuthStore } from "../../src/store/authStore";

export default function LoginScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("test@test.lt");     
  const [password, setPassword] = useState("test123");     
  const [busy, setBusy] = useState(false);

  const onLogin = async () => {
    try {
      setBusy(true);
      const res = await apiClient.login({ email, password }); 
      await setToken(res.token);
      await setAuth(res.token, res.user);
      router.replace("/main/home");
    } catch (e: any) {
      Alert.alert("Klaida", e?.response?.data?.message ?? e?.message ?? "Nepavyko prisijungti");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Darbai ir užduotys</Text>

      <AppInput
        value={email}
        onChangeText={setEmail}
        label="El. paštas"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      
      <AppInput value={password} onChangeText={setPassword} label="Slaptažodis" secureTextEntry />

      <AppButton title={busy ? "Jungiamasi..." : "Prisijungti"} onPress={onLogin} disabled={busy} />

      <Pressable onPress={() => router.push("/auth/register")}>
        <Text style={styles.link}>Neturi paskyros? Registracija</Text>
      </Pressable>

      <Text style={styles.hint}>
        Backend: http://localhost:4000 (kviečiam /api/*)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", gap: 12 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  link: { textAlign: "center", marginTop: 8 },
  hint: { marginTop: 10, fontSize: 12, opacity: 0.7, textAlign: "center" },
});
