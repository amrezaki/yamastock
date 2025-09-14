import { useNavigation } from '@react-navigation/native';
import { Text, View } from 'react-native';
import Header from '../../components/Header'; // adapte le chemin selon ton dossier

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  return (
    <View style={{ flex: 1 }}>
      <Header onPressPanier={() => navigation.navigate('cart')} />
      <View style={{ padding: 16 }}>
        <Text>Bienvenue sur la page d'accueil</Text>
      </View>
    </View>
  );
}
