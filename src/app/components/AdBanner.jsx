
import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { openAd } from "../services/ads";

export default function AdBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return null;
  }

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={openAd}
      style={styles.banner}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="megaphone-outline" size={24} color="#FFFFFF" />
      </View>

      <View style={styles.content}>
        <Text style={styles.adLabel}>ADVERTISEMENT</Text>
        <Text style={styles.title}>Discover something new</Text>
        <Text style={styles.subtitle}>Tap to learn more</Text>
      </View>

      <TouchableOpacity
        onPress={(event) => {
          event.stopPropagation();
          setVisible(false);
        }}
        hitSlop={10}
        style={styles.closeButton}
      >
        <Ionicons name="close" size={22} color="#FFFFFF" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#160626",
    borderWidth: 1,
    borderColor: "#412A6F",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 12,
    marginVertical: 8,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#412A6F",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    marginLeft: 10,
  },
  adLabel: {
    color: "#B9A9D8",
    fontSize: 9,
    fontWeight: "700",
    marginBottom: 3,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  subtitle: {
    color: "#B9A9D8",
    fontSize: 11,
    marginTop: 3,
  },
  closeButton: {
    padding: 4,
    marginLeft: 6,
  },
});
