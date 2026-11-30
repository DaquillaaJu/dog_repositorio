import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from "react-native";

const API = "https://dog.ceo/api";
const COLS = 2;
const SIZE = Dimensions.get("window").width / COLS - 16;

// ---------- Componentes auxiliares ----------
function Loading({ text = "Carregando..." }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#8b5a2b" />
      <Text style={styles.muted}>{text}</Text>
    </View>
  );
}

function ErrorBox({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorText}>😕 {message}</Text>
      <TouchableOpacity style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  );
}

// ---------- Tela 1: lista de raças ----------
function BreedList({ onSelect }) {
  const [breeds, setBreeds] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/breeds/list/all`);
      if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
      const json = await res.json();

      const list = [];
      Object.entries(json.message).forEach(([breed, subs]) => {
        if (subs.length === 0) {
          list.push({ label: breed, path: breed });
        } else {
          subs.forEach((sub) =>
            list.push({ label: `${sub} ${breed}`, path: `${breed}/${sub}` })
          );
        }
      });
      setBreeds(list);
    } catch (e) {
      setError("Não foi possível carregar as raças. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading text="Buscando raças..." />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const filtered = breeds.filter((b) =>
    b.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        style={styles.input}
        placeholder="Buscar raça (ex: poodle)"
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.path}
        ListEmptyComponent={<Text style={styles.muted}>Nenhuma raça encontrada.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => onSelect(item)}>
            <Text style={styles.cardText}>🐶 {item.label}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

// ---------- Tela 2: galeria da raça ----------
function Gallery({ breed, onBack }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/breed/${breed.path}/images/random/20`);
      if (!res.ok) throw new Error(`Erro HTTP ${res.status}`);
      const json = await res.json();
      setImages(json.message);
    } catch (e) {
      setError("Não foi possível carregar as fotos.");
    } finally {
      setLoading(false);
    }
  }, [breed.path]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.galleryHeader}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.back}>‹ Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.galleryTitle}>{breed.label}</Text>
        <TouchableOpacity onPress={load}>
          <Text style={styles.back}>🔄</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <Loading text="Carregando fotos..." />
      ) : error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : (
        <FlatList
          data={images}
          keyExtractor={(uri) => uri}
          numColumns={COLS}
          contentContainerStyle={{ padding: 8 }}
          renderItem={({ item }) => (
            <Image source={{ uri: item }} style={styles.photo} />
          )}
        />
      )}
    </View>
  );
}

// ---------- Tela principal (Expo Router) ----------
export default function Index() {
  const [selected, setSelected] = useState(null);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8b5a2b" />
      {!selected && (
        <View style={styles.header}>
          <Text style={styles.title}>🐕 Galeria de Cães</Text>
        </View>
      )}
      {selected ? (
        <Gallery breed={selected} onBack={() => setSelected(null)} />
      ) : (
        <BreedList onSelect={setSelected} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#faf6f0", paddingTop: StatusBar.currentHeight || 0 },
  header: { backgroundColor: "#8b5a2b", padding: 16 },
  title: { color: "#fff", fontSize: 22, fontWeight: "bold", textAlign: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  muted: { color: "#777", marginTop: 12, textAlign: "center" },
  errorText: { fontSize: 16, color: "#b00020", textAlign: "center", marginBottom: 16 },
  button: { backgroundColor: "#8b5a2b", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  input: {
    backgroundColor: "#fff", margin: 12, padding: 12, borderRadius: 10,
    borderWidth: 1, borderColor: "#ddd", fontSize: 16,
  },
  card: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#fff", marginHorizontal: 12, marginBottom: 8,
    padding: 16, borderRadius: 10, elevation: 2,
  },
  cardText: { fontSize: 16, textTransform: "capitalize" },
  arrow: { fontSize: 22, color: "#8b5a2b" },
  galleryHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    backgroundColor: "#8b5a2b", padding: 14,
  },
  galleryTitle: { color: "#fff", fontSize: 18, fontWeight: "bold", textTransform: "capitalize" },
  back: { color: "#fff", fontSize: 18 },
  photo: { width: SIZE, height: SIZE, margin: 4, borderRadius: 10, backgroundColor: "#e5ddd2" },
});