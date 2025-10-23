import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, ActivityIndicator, TouchableOpacity } from 'react-native';
import tw from 'twrnc';
import IPCard from '../components/IPCard';
import ImageSlider from '../components/ImageSlider';
import { useNavigation } from '@react-navigation/native';
import { RootTabParamList } from '../navigation/TabNavigator';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type HomeNavProp = NativeStackNavigationProp<RootTabParamList, 'Home'>;

const LOCAL_IMAGES = [
  'https://picsum.photos/600/400?image=80',
  'https://picsum.photos/600/400?image=20',
  'https://picsum.photos/600/400?image=60',
  'https://picsum.photos/600/400?image=50',
];

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const [queryIP, setQueryIP] = useState('');
  const [ipData, setIpData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // On mount detect user's IP by calling ipwho.is without parameter
    fetchIP();
  }, []);

  async function fetchIP(ip?: string) {
    try {
      setLoading(true);
      const url = ip ? `https://ipwho.is/${ip}` : `https://ipwho.is/`;
      const res = await fetch(url);
      const json = await res.json();
      setIpData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectImage(uri: string) {
    // navigate to Details and pass current ipData + image
    navigation.navigate('Details', { ipData, imageUri: uri });
  }

  return (
    <View style={tw`flex-1 bg-gray-100 px-4 pb-4 pt-[70px]`}>
      <Text style={tw`text-2xl font-bold mb-4`}>IP & ISP Finder</Text>

      <View style={tw`mb-4`}>
        <TextInput
          placeholder="Enter IP (or leave empty to detect)"
          style={tw`bg-white p-3 rounded-lg`}
          value={queryIP}
          onChangeText={setQueryIP}
          placeholderTextColor={'#858585'}
        />
        <View style={tw`mt-3`}>
          <Button title="Lookup IP" onPress={() => fetchIP(queryIP || undefined)} />
        </View>
      </View>

      {loading ? <ActivityIndicator /> : <IPCard data={ipData} />}

      <Text style={tw`text-lg font-semibold mt-2`}>Image Slider (tap to send to Details)</Text>
      <ImageSlider images={LOCAL_IMAGES} onSelect={handleSelectImage} />

      <View style={tw`mt-6 mb-10`}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Details', { ipData })}
          style={tw`bg-blue-600 py-3 rounded-lg items-center`}
        >
          <Text style={tw`text-white font-semibold`}>Go to Details (view current data)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
