import React from 'react';
import { View, Text, Image, ScrollView } from 'react-native';
import tw from 'twrnc';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootTabParamList } from '../navigation/TabNavigator';
import IPCard from '../components/IPCard';

type DetailsRouteProp = RouteProp<RootTabParamList, 'Details'>;

export default function DetailsScreen() {
  const route = useRoute<DetailsRouteProp>();
  const { ipData, imageUri } = route.params ?? {};

  return (
    <View style={tw`flex-1 bg-gray-50 pt-[50px] android:pt-[70px]`}>
      <ScrollView contentContainerStyle={tw`px-4 pb-4`}>
        <Text style={tw`text-2xl font-bold mb-4`}>Details</Text>
        <IPCard data={ipData} />

        {imageUri ? (
          <View style={tw`mt-4 items-center`}>
            <Image
              source={{ uri: imageUri }}
              style={{ width: '100%', height: 220, borderRadius: 12 }}
            />
            <Text style={tw`mt-2 text-sm text-gray-600`}>Selected image from the Home slider</Text>
          </View>
        ) : (
          <Text style={tw`mt-4 text-gray-500`}>No image selected yet.</Text>
        )}

        <View style={tw`mt-6`}>
          <Text style={tw`font-semibold mb-2`}>Raw IP response:</Text>
          <View style={tw`bg-white p-3 rounded`}>
            <Text style={tw`text-xs`}>{JSON.stringify(ipData, null, 2)}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
