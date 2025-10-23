import React from 'react';
import { View, Text, Image } from 'react-native';
import tw from 'twrnc';
import { Ionicons } from '@expo/vector-icons';

type IPData = {
  ip?: string;
  city?: string;
  region?: string;
  country?: string;
  flag?: { emoji?: string };
  connection?: { isp?: string; org?: string };
  timezone?: { id?: string; utc?: string; current_time?: string };
};

export default function IPCard({ data }: { data?: IPData }) {
  if (!data) return null;

  const ip = data.ip ?? 'N/A';
  const city = data.city ?? '';
  const region = data.region ?? '';
  const country = data.country ?? '';
  const location = [city, region, country].filter(Boolean).join(', ') || 'Unknown location';
  const flagUri = data.flag?.emoji;
  const isp = data.connection?.isp ?? data.connection?.org ?? 'Unknown ISP';
  const timezone = data.timezone?.id ?? 'Unknown timezone';
  const utc = data.timezone?.utc ?? '';
  const currentTime = data.timezone?.current_time
    ? new Date(data.timezone.current_time).toLocaleString()
    : '';

  return (
    <View style={tw`bg-white p-4 rounded-xl shadow mb-4`}>
      {/* Header */}
      <View style={tw`flex-row items-center justify-between mb-3`}>
        <Text style={tw`text-lg font-bold text-gray-900`}>IP: {ip}</Text>
        <Text style={tw`text-[30px]`}>{flagUri}</Text>
      </View>

      {/* Location */}
      <View style={tw`flex-row items-center mb-2`}>
        <Ionicons name="location-outline" size={16} color="#059669" style={tw`mr-1`} />
        <Text style={tw`text-sm text-gray-800`}>{location}</Text>
      </View>

      {/* ISP */}
      <View style={tw`flex-row items-center mb-2`}>
        <Ionicons name="business-outline" size={16} color="#7C3AED" style={tw`mr-1`} />
        <Text style={tw`text-sm text-gray-800`}>ISP: {isp}</Text>
      </View>

      {/* Timezone */}
      <View style={tw`flex-row items-center`}>
        <Ionicons name="time-outline" size={16} color="#D97706" style={tw`mr-1`} />
        <View>
          <Text style={tw`text-sm text-gray-800`}>
            {timezone}
            {utc ? ` (${utc})` : ''}
          </Text>
          {currentTime ? (
            <Text style={tw`text-xs text-gray-500`}>Local time: {currentTime}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}
