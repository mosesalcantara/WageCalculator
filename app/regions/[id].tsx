import React, { useEffect, useRef } from "react";
import { Text, TouchableOpacity, ScrollView, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NavBar from "@/components/NavBar";

const regions = [
  "National Capital Region (NCR)",
  "Cordillera Administrative Region (CAR)",
  "Region I – Ilocos Region",
  "Region II – Cagayan Valley",
  "Region III – Central Luzon",
  "Region IV-A – CALABARZON",
  "MIMAROPA Region",
  "Region V – Bicol Region",
  "Region VI – Western Visayas",
  "Region VII – Central Visayas",
  "Region VIII – Eastern Visayas",
  "Region IX – Zamboanga Peninsula",
  "Region X – Northern Mindanao",
  "Region XI – Davao Region",
  "Region XII – SOCCSKSARGEN",
  "Region XIII – Caraga",
  "Bangsamoro Autonomous Region in Muslim Mindanao (BARMM)",
];

const RegionsPage = () => {
  // Create an array of animated values, one for each region
  const animatedValues = useRef(
    regions.map(() => ({
      opacity: new Animated.Value(0),
      translateY: new Animated.Value(20),
    }))
  ).current;

  useEffect(() => {
    // Maps each region's values into an individual animation timeline
    const animations = animatedValues.map((val) => {
      return Animated.parallel([
        Animated.timing(val.opacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(val.translateY, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
      ]);
    });

    // Staggers the animations so they slide up one by one
    Animated.stagger(40, animations).start();
  }, [animatedValues]);

  const handleRegionPress = (region: string) => {
    console.log(`Pressed: ${region}`);
    // Add your navigation or action logic here
  };

  return (
    <SafeAreaView className="flex-1 bg-primary">
      <NavBar />

      {/* ScrollView provides scrolling capabilities and a native scrollbar */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={true}
      >
        <Text className="mb-3 font-b text-xl text-center">Regions of the Philippines</Text>

        {regions.map((region, index) => (
          /* Animated.View applies the layout and style modifications securely */
          <Animated.View
            key={region}
            style={{
              opacity: animatedValues[index].opacity,
              transform: [{ translateY: animatedValues[index].translateY }],
            }}
          >
            {/* TouchableOpacity captures click events and gives pressing feedback */}
            <TouchableOpacity
              onPress={() => handleRegionPress(region)}
              activeOpacity={0.7}
              className="mb-2 rounded-lg bg-white p-4 active:scale-[0.98]"
            >
              <Text className="font-m text-base">{region}</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default RegionsPage;
