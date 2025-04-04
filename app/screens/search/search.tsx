import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
} from "react";
import {
  View,
  TextInput,
  FlatList,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import axios from "axios";
import { useNavigation } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { debounce } from "lodash";
import GymsListCard from "@/components/card/GymsListCard";

const SearchScreen = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const [gyms, setGyms] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  useEffect(() => {
    const fetchmap = async () => {
      try {
        const response = await axios.get(
          "https://api.apify.com/v2/datasets/2oysjTs3b5snRLVhG/items?token=apify_api_JRHx6M4cstoR1qEJ62UbOa9DQbXcHb0lP6jP"
        );
        setGyms(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchmap();
  }, []);

  const handleSearch = useCallback(
    debounce(() => {
      if (query.trim() === "") {
        setResults([]);
        setHasSearched(false);
        return;
      }
      setHasSearched(true);
      setLoading(true);
      const filteredGyms = gyms.filter(
        (gym) =>
          gym.neighborhood &&
          gym.neighborhood.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filteredGyms);
      setLoading(false);
    }, 300),
    [query, gyms]
  );

  useEffect(() => {
    handleSearch();
  }, [query, handleSearch]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: "",
      headerTransparent: true,
      headerBackground: () => <View style={[styles.header]}></View>,
      headerRight: () => (
        <View style={{ width: 340, display: "flex", justifyContent: "center" }}>
          <View style={styles.containers}>
            <View style={styles.contasearch}>
              <TextInput
                style={styles.searchBar}
                placeholder="SubCity..."
                value={query}
                onChangeText={setQuery}
                editable={true}
              />
            </View>
          </View>
        </View>
      ),
      headerLeft: () => (
        <TouchableOpacity
          style={styles.roundButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={"#000"} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, query]);

  return (
    <View style={styles.container}>
      {loading ? (
        <Text>Loading...</Text>
      ) : (
        <ResultComp results={results} hasSearched={hasSearched} />
      )}
    </View>
  );
};

const ResultComp = ({ results, hasSearched }) => {
  if (!hasSearched) {
    return null;
  }
  return results.length > 0 ? (
    <FlatList
      data={results}
      keyExtractor={(item, index) => index.toString()}
      renderItem={({ item }) => (
        <View style={styles.resultItem}>
          <GymsListCard gyms={item} />
        </View>
      )}
    />
  ) : (
    <Text>Sorry! No Gyms There</Text>
  );
};

const styles = StyleSheet.create({
  searchBar: {
    flex: 1,
    height: 40,
    paddingHorizontal: 10,
    backgroundColor: "white",
    borderRadius: 10,
  },
  contasearch: {
    flex: 1,
  },
  containers: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 50,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    color: "#43f",
  },
  header: {
    backgroundColor: "#fff",
    height: 100,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  container: {
    marginTop: 40,
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  resultItem: {},
  resultText: {
    fontSize: 16,
  },
});

export default SearchScreen;
