import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";

const SearchBar = ({ disbled, onSearch }) => {
  const [searchText, setSearchText] = useState("");

  const handleSearch = () => {
    onSearch(searchText);
  };



  return (
    <View style={styles.container}>
      <View style={styles.contasearch}>
        <TextInput
          style={styles.searchBar}
          placeholder="Street,Address,City..."
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          editable={disbled ? false : true}
        />
        {/* <TouchableOpacity onPress={handleSearch}>
          <MaterialCommunityIcons name="hubspot" size={24} color="#888" />
        </TouchableOpacity> */}
      </View>
      {/* <TouchableOpacity
        style={styles.filterButton}
        onPress={() => router.push("/modal")}
      >
        <Ionicons name="filter" size={24} color="white" />
      </TouchableOpacity> */}
    </View>
  );
};

const styles = StyleSheet.create({
  contasearch: {
    flex: 1,
  },
  searchBar: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    backgroundColor: "white",
    borderRadius: 10,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 11,
  },

  input: {
    flex: 1,
    height: 40,
    fontSize: 16,
    paddingHorizontal: 8,
  },
  filterButton: {
    marginLeft: 10,
    backgroundColor: "red",
    padding: 6,
    borderRadius: 5,
  },
});

export default SearchBar;
