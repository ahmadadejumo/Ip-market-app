import React from 'react';
import { View, FlatList, Image, TouchableOpacity, Dimensions } from 'react-native';
import tw from 'twrnc';

const { width } = Dimensions.get('window');

export default function ImageSlider({
  images,
  onSelect,
}: {
  images: string[];
  onSelect: (uri: string) => void;
}) {
  return (
    <View style={tw`mt-4`}>
      <FlatList
        data={images}
        horizontal
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12 }}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            testID={`image-${index}`}
            onPress={() => onSelect(item)}
            style={tw`mr-3`}
          >
            <Image
              source={{ uri: item }}
              style={{ width: width * 0.6, height: 160, borderRadius: 12 }}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
