import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { apiClient } from "../../src/api/api";
import AppButton from "../../src/components/AppButton";
import AppInput from "../../src/components/AppInput";

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState("Test");            
  const [email, setEmail] = useState("test@test.lt");
  const [password, setPassword] = useState("test123");
  const [busy, setBusy] = useState(false);

  const onRegister = async () => {
    try {
      setBusy(true);
      await apiClient.register({ name, email, password }); 
      Alert.alert("OK", "Užregistruota. Dabar prisijunk.");
      router.replace("/auth/login");
    } catch (e: any) {
      Alert.alert("Klaida", e?.response?.data?.message ?? e?.message ?? "Nepavyko užsiregistruoti");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registracija</Text>

      <AppInput value={name} onChangeText={setName} label="Vardas" />
      <AppInput value={email} onChangeText={setEmail} label="El. paštas" autoCapitalize="none" />
      <AppInput value={password} onChangeText={setPassword} label="Slaptažodis" secureTextEntry />

      <AppButton title={busy ? "Kuriama..." : "Registruotis"} onPress={onRegister} disabled={busy} />

      <Pressable onPress={() => router.replace("/auth/login")}>
        <Text style={styles.link}>Turi paskyrą? Prisijungimas</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", gap: 12 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  link: { textAlign: "center", marginTop: 8 },
});
