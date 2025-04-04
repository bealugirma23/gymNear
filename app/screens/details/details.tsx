import {
  View,
  Image,
  StyleSheet,
  ScrollView,
  
  Linking,
} from "react-native";
import React from "react";
import { useLocalSearchParams } from "expo-router";
import { Text, Title, Paragraph } from "react-native-paper";

export default function details() {
  const { item } = useLocalSearchParams();
  const items = JSON.parse(item);
  const openhour = items.openingHours;
  // const renderItem = ({ item }) => (
  //   <View>
  //     <Text style={styles.dayText}>{item.day}</Text>
  //     <Text style={styles.hoursText}>{item.hours}</Text>
  //   </View>
  // );
  const URL = items.searchPageLoadedUrl;
  return (
    <ScrollView style={styles.container}>
      <Image
        source={{
          uri:
            items.imageUrls[0] ||
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0ZzXyHZsB8zbJbdSjPVnhudXgXWnDbJIdOQ&s",
        }}
        style={styles.image}
      />
      <View style={styles.detailsContainer}>
        <View style={{  flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Title style={styles.title}>{items.title}</Title>

          <Text
            style={{ color: "red", fontWeight: "bold" }}
            onPress={() => Linking.openURL(URL)}
          >
            Google Link
          </Text>
        </View>
        {/* <View onPress={() => Linking.openURL(URL)}>
          <Ionicons name="map" size={20} color="red" />
        </View> */}

        <Title style={styles.subtitle}>Address</Title>
        <Paragraph>{items.address}</Paragraph>
        <Title style={styles.subtitle}>Opening Hours</Title>
        {openhour.map((hour) => {
          return (
            <>
              <View>
                <Text style={styles.dayText}>{hour.day}</Text>
                <Text style={styles.hoursText}>{hour.hours}</Text>
              </View>
            </>
          );
        })}

        <Paragraph style={styles.paragraph}>{items.description}</Paragraph>
        {/* <Button
          mode="contained"
          onPress={() => navigation.goBack()}
          style={styles.button}
        >
          Back to Search
        </Button> */}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  dayText: {
    fontSize: 16,

    marginBottom: 4,
  },
  hoursText: {
    fontSize: 14,
    color: "#666",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  image: {
    width: "100%",
    height: 200,
  },
  detailsContainer: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",

    marginVertical: 8,
  },
  paragraph: {
    fontSize: 16,
    marginVertical: 8,
  },
  card: {
    flex: 1,
    marginVertical: 8,
  },
  button: {
    marginVertical: 16,
  },
});
