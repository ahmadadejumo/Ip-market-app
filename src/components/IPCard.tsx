import React from 'react';
import { View, Text } from 'react-native';
import tw from 'twrnc';

export default function IPCard({ data }: { data?: IPData }) {
  if (!data) return null;
  return (
    <View style={tw`bg-white p-4 rounded-xl shadow mb-4`}>
      <Text style={tw`text-lg font-bold mb-2`}>IP: {data.ip}</Text>
      <Text style={tw`mb-1`}>ISP: {data.isp ?? 'Unknown'}</Text>
      <Text style={tw`text-sm text-gray-600`}>
        {data.city ?? ''} {data.region ?? ''} {data.country ?? ''}
      </Text>
    </View>
  );
}
