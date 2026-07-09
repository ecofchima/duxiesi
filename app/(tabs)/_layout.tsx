import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerTitleAlign: 'center' }}>
      <Tabs.Screen name="index" options={{ title: '首页' }} />
      <Tabs.Screen name="library" options={{ title: '图书馆' }} />
    </Tabs>
  );
}
