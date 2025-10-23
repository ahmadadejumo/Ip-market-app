import React from 'react';
import { View, Text, Image, ScrollView } from 'react-native';
import tw from 'twrnc';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootTabParamList } from '../navigation/TabNavigator';
import { Ionicons } from '@expo/vector-icons';

type DetailsRouteProp = RouteProp<RootTabParamList, 'Details'>;

export default function DetailsScreen() {
  const route = useRoute<DetailsRouteProp>();
  const { ipData, imageUri } = route.params ?? {};

  // defensive accessors with fallbacks
  const ip = ipData?.ip ?? 'N/A';
  const city = ipData?.city ?? ipData?.location?.city ?? '';
  const region = ipData?.region ?? ipData?.region_name ?? '';
  const country = ipData?.country ?? '';
  const locationParts = [city, region, country].filter(Boolean).join(' • ') || 'Unknown location';

  const timezoneId = ipData?.timezone?.id ?? ipData?.timezone ?? 'Unknown timezone';
  const timezoneUtc = ipData?.timezone?.utc ?? ipData?.timezone?.utc_offset ?? '';
  const timezoneCurrent = ipData?.timezone?.current_time ?? ipData?.timezone?.currentTime ?? '';

  const isp = ipData?.connection?.isp ?? ipData?.connection?.org ?? ipData?.isp ?? 'Unknown ISP';

  return (
    <View style={tw`flex-1 bg-gray-50 pt-[70px] android:pt-[80px]`}>
      <ScrollView contentContainerStyle={tw`px-4 pb-8`} showsVerticalScrollIndicator={false}>
        <Text style={tw`text-2xl font-bold mb-4`}>Details</Text>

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
          <Text style={tw`font-semibold mb-3`}>IP Summary</Text>

          <View style={tw`bg-white p-4 rounded-xl shadow`}>
            {/* IP row */}
            <View style={tw`flex-row items-center mb-3`}>
              <View style={tw`w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3`}>
                <Ionicons name="globe-outline" size={20} color="#2563EB" />
              </View>
              <View style={tw`flex-1`}>
                <Text style={tw`text-xs text-gray-500`}>IP Address</Text>
                <Text style={tw`text-base font-semibold`}>{ip}</Text>
              </View>
            </View>

            {/* Location row */}
            <View style={tw`flex-row items-center mb-3`}>
              <View style={tw`w-10 h-10 rounded-full bg-green-50 items-center justify-center mr-3`}>
                <Ionicons name="location-outline" size={20} color="#059669" />
              </View>
              <View style={tw`flex-1`}>
                <Text style={tw`text-xs text-gray-500`}>Location</Text>
                <Text style={tw`text-base font-semibold`}>{locationParts}</Text>
              </View>
            </View>

            {/* Timezone row */}
            <View style={tw`flex-row items-center mb-3`}>
              <View
                style={tw`w-10 h-10 rounded-full bg-yellow-50 items-center justify-center mr-3`}
              >
                <Ionicons name="time-outline" size={20} color="#D97706" />
              </View>
              <View style={tw`flex-1`}>
                <Text style={tw`text-xs text-gray-500`}>Timezone</Text>
                <Text style={tw`text-base font-semibold`}>
                  {timezoneId}
                  {timezoneUtc ? ` (${timezoneUtc})` : ''}
                </Text>
                {timezoneCurrent ? (
                  <Text style={tw`text-xs text-gray-400 mt-1`}>
                    Local time: {new Date(timezoneCurrent).toLocaleString()}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* ISP row */}
            <View style={tw`flex-row items-center`}>
              <View
                style={tw`w-10 h-10 rounded-full bg-purple-50 items-center justify-center mr-3`}
              >
                <Ionicons name="business-outline" size={20} color="#7C3AED" />
              </View>
              <View style={tw`flex-1`}>
                <Text style={tw`text-xs text-gray-500`}>ISP</Text>
                <Text style={tw`text-base font-semibold`}>{isp}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
