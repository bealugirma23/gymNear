import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    ImageBackground,
  } from "react-native";
  import React from "react";
  import { router } from "expo-router";
  
  export default function GymsListCard(props: any) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          router.push({
            pathname: "/details",
            params: { item: JSON.stringify(props.gyms) },
          })
        }
      >
        <ImageBackground
          style={styles.image}
          source={{
            uri:
              props.gyms.imageUrls[0] ||
              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0ZzXyHZsB8zbJbdSjPVnhudXgXWnDbJIdOQ&s",
          }}
          onError={(e) =>
            console.log("Image loading error: ", e.nativeEvent.error)
          }
        />
        <View>
          <Text style={styles.address}>{props.gyms.neighborhood}</Text>
          <Text style={styles.title}>{props.gyms.title}</Text>
          <Text style={styles.rating}>Rating: {props.gyms.reviewsCount}</Text>
        </View>
      </TouchableOpacity>
    );
  }
  
  const styles = StyleSheet.create({
    title: {
      fontSize: 18,
      fontWeight: "bold",
      marginBottom: 5,
    },
    card: {
      display: "flex",
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: "#fff",
      width: "100%",
      borderRadius: 10,
      padding: 10,
      margin: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.8,
      shadowRadius: 2,
      elevation: 5,
    },
    image: {
      width: 100, // Set width to 100% to fill the card
      height: 100,
      backgroundColor: 'red',
      marginRight: 20,
      borderRadius: 10,
      marginBottom: 10,
    },
    address: {
      fontSize: 12,
      fontWeight: "bold",
      marginBottom: 5,
    },
    rating: {
      fontSize: 14,
      color: "#888",
    },
  });
  