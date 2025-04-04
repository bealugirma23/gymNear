import {
    View,
    Text,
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
          imageStyle={styles.imageStyle}
          source={{
            uri:
              props.gyms.imageUrls[0] ||
              "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT0ZzXyHZsB8zbJbdSjPVnhudXgXWnDbJIdOQ&s",
          }}
          onError={(e) =>
            console.log("Image loading error: ", e.nativeEvent.error)
          }
        />
        <View style={styles.textContainer}>
          <Text style={styles.address} numberOfLines={1} ellipsizeMode="tail">
            {props.gyms.neighborhood}
          </Text>
          <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {props.gyms.title}
          </Text>
          <Text style={styles.rating}>Rating: {props.gyms.reviewsCount}</Text>
        </View>
      </TouchableOpacity>
    );
  }
  
  const styles = StyleSheet.create({
    card: {
      flexDirection: "row",
      backgroundColor: "#fff",
      width: "100%",
      borderRadius: 10,
      padding: 10,
      marginVertical: 5,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 3,
    },
    image: {
      width: 100,
      height: 100,
      marginRight: 10,
    },
    imageStyle: {
      borderRadius: 10,
    },
    textContainer: {
      flex: 1,
      justifyContent: "center",
    },
    title: {
      fontSize: 16,
      fontWeight: "bold",
      marginBottom: 5,
    },
    address: {
      fontSize: 12,
      color: "#666",
      marginBottom: 3,
    },
    rating: {
      fontSize: 14,
      color: "#888",
    },
  });