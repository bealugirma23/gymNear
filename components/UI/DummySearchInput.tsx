import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { Link } from "expo-router";
import { Feather } from "@expo/vector-icons";

export default function DummySearchInput() {
  return (
    <Link href={"/(tabs)/search"} style={styles.linkse}>
      <View style={styles.searchBar}>
        <Text style={styles.placeholde}>Street,Address,City...</Text>
        <Feather name="filter" color="#000" size={20} />
      </View>
    </Link>
  );
}

const styles = StyleSheet.create({
  placeholde: {
    color: "#999",
    fontSize: 15,
    paddingLeft: 0,
    marginRight: 160,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    padding: 5,
  },
  linkse: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
  },
});
