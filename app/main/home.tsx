import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { apiClient, clearToken } from "../../src/api/api";
import AppButton from "../../src/components/AppButton";
import AppInput from "../../src/components/AppInput";
import { useAuthStore } from "../../src/store/authStore";

type Project = { id: string; name: string; description?: string | null };
type Task = { id: string; projectId: string; title: string; description?: string | null; status: "NEW" | "DONE" };

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logoutStore = useAuthStore((s) => s.logout);

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [appError, setAppError] = useState("");

  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  const visibleTasks = useMemo(
    () => tasks.filter((t) => !selectedProjectId || t.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );
  const activeTasks = useMemo(() => visibleTasks.filter((t) => t.status !== "DONE"), [visibleTasks]);
  const doneTasks = useMemo(() => visibleTasks.filter((t) => t.status === "DONE"), [visibleTasks]);

  async function loadData() {
    setAppError("");
    setLoading(true);
    try {
      const [p, t] = await Promise.all([apiClient.getProjects(), apiClient.getTasks()]);
      setProjects(p);
      setTasks(t);
      if (!selectedProjectId && p.length) setSelectedProjectId(p[0].id);
    } catch (e: any) {
      setAppError(e?.response?.data?.message ?? e?.message ?? "Nepavyko užkrauti duomenų");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function onLogout() {
    await clearToken();
    await logoutStore();
    router.replace("/auth/login");
  }

  async function createProject() {
    setAppError("");
    try {
      if (newProjectName.trim().length < 2) {
        setAppError("Projekto pavadinimas per trumpas");
        return;
      }
      const p = await apiClient.createProject({ name: newProjectName.trim(), description: newProjectDesc || null });
      setNewProjectName("");
      setNewProjectDesc("");
      setProjects((prev) => [p, ...prev]);
      setSelectedProjectId(p.id);
    } catch (e: any) {
      setAppError(e?.response?.data?.message ?? e?.message ?? "Nepavyko sukurti projekto");
    }
  }

  async function createTask() {
    setAppError("");
    if (!selectedProjectId) {
      setAppError("Pirma pasirink projektą");
      return;
    }
    try {
      if (newTaskTitle.trim().length < 2) {
        setAppError("Užduoties pavadinimas per trumpas");
        return;
      }
      const t = await apiClient.createTask({
        projectId: selectedProjectId,
        title: newTaskTitle.trim(),
        description: newTaskDesc || null,
      });
      setNewTaskTitle("");
      setNewTaskDesc("");
      setTasks((prev) => [t, ...prev]);
    } catch (e: any) {
      setAppError(e?.response?.data?.message ?? e?.message ?? "Nepavyko sukurti užduoties");
    }
  }

  async function toggleDone(task: Task) {
    setAppError("");
    try {
      const nextStatus: Task["status"] = task.status === "DONE" ? "NEW" : "DONE";
      const updated = await apiClient.updateTask(task.id, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (e: any) {
      setAppError(e?.response?.data?.message ?? e?.message ?? "Nepavyko atnaujinti užduoties");
    }
  }

  return (
    <View style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.hTitle}>Darbai ir užduotys</Text>
        <View style={styles.headerRight}>
          <Text style={styles.userText}>{user?.email ?? "Prisijungta"}</Text>
          <Pressable style={styles.ghostBtn} onPress={onLogout}>
            <Text>Logout</Text>
          </Pressable>
        </View>
      </View>

      {appError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{appError}</Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>

        {/* Projektai */}
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>Projektai</Text>
            <Pressable style={styles.ghostBtn} onPress={loadData} disabled={loading}>
              <Text>{loading ? "..." : "Refresh"}</Text>
            </Pressable>
          </View>

          <AppInput value={newProjectName} onChangeText={setNewProjectName} label="Projekto pavadinimas" />
          <AppInput value={newProjectDesc} onChangeText={setNewProjectDesc} label="Aprašymas (nebūtina)" />
          <AppButton title="Sukurti projektą" onPress={createProject} />

          <View style={{ marginTop: 12, gap: 8 }}>
            {projects.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => setSelectedProjectId(p.id)}
                style={[styles.item, p.id === selectedProjectId && styles.itemActive]}
              >
                <Text style={{ fontWeight: "700" }}>{p.name}</Text>
                <Text style={{ fontSize: 12, opacity: 0.75 }}>{p.description || "-"}</Text>
              </Pressable>
            ))}
            {!projects.length ? <Text style={{ opacity: 0.7 }}>Nėra projektų</Text> : null}
          </View>
        </View>

        {/* Uzduotys */}
        <View style={styles.card}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>Užduotys</Text>
            <Text style={{ fontSize: 12, opacity: 0.75 }}>
              Projektas: <Text style={{ fontWeight: "700" }}>{selectedProject?.name || "-"}</Text>
            </Text>
          </View>

          <AppInput value={newTaskTitle} onChangeText={setNewTaskTitle} label="Užduoties pavadinimas" />
          <AppInput value={newTaskDesc} onChangeText={setNewTaskDesc} label="Aprašymas (nebūtina)" />
          <AppButton title="Sukurti užduotį" onPress={createTask} />

          <View style={{ marginTop: 14, gap: 10 }}>
            <Text style={styles.sectionTitle}>Aktyvios</Text>

            {activeTasks.map((t) => (
              <View key={t.id} style={styles.task}>
                <Pressable onPress={() => toggleDone(t)} style={styles.taskRow}>
                  <Text style={styles.checkbox}>☐</Text>
                  <Text style={styles.taskTitle}>{t.title}</Text>
                </Pressable>
                <Text style={styles.taskDesc}>{t.description || "-"}</Text>
              </View>
            ))}
            {!activeTasks.length ? <Text style={{ opacity: 0.7 }}>Nėra aktyvių užduočių</Text> : null}

            <Text style={[styles.sectionTitle, { marginTop: 6 }]}>Atliktos</Text>

            {doneTasks.map((t) => (
              <View key={t.id} style={styles.task}>
                <Pressable onPress={() => toggleDone(t)} style={styles.taskRow}>
                  <Text style={styles.checkbox}>☑</Text>
                  <Text style={[styles.taskTitle, { textDecorationLine: "line-through", opacity: 0.7 }]}>{t.title}</Text>
                </Pressable>
                <Text style={[styles.taskDesc, { opacity: 0.7 }]}>{t.description || "-"}</Text>
              </View>
            ))}
            {!doneTasks.length ? <Text style={{ opacity: 0.7 }}>Nėra atliktų užduočių</Text> : null}
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 12, backgroundColor: "#fff" },

  header: {
    borderWidth: 1, borderColor: "#ddd", borderRadius: 12,
    padding: 10, backgroundColor: "#fff", marginBottom: 12,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10,
  },
  hTitle: { fontSize: 18, fontWeight: "800" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  userText: { fontSize: 13, opacity: 0.8 },

  ghostBtn: {
    borderWidth: 1, borderColor: "#ccc", borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 8, backgroundColor: "#fff",
  },

  card: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 12, backgroundColor: "#fff", marginBottom: 12 },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  cardTitle: { fontSize: 16, fontWeight: "800" },

  item: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 10, backgroundColor: "#fff" },
  itemActive: { borderColor: "#111", backgroundColor: "#f6f6f6" },

  sectionTitle: { fontWeight: "800", opacity: 0.9 },

  task: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 12, backgroundColor: "#fafafa" },
  taskRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkbox: { width: 18, textAlign: "center" },
  taskTitle: { fontWeight: "800", flex: 1 },
  taskDesc: { fontSize: 13, opacity: 0.85, marginTop: 4 },

  errorBox: { backgroundColor: "#ffe9e9", borderWidth: 1, borderColor: "#ffb3b3", padding: 10, borderRadius: 10, marginBottom: 12 },
  errorText: { color: "#7a0000" },
});
