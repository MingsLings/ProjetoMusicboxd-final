import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { UserDiaryModal } from '../../components/UserDiaryModal';
import { ThemeColors } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { observarPerfis } from '../../services/userProfiles';
import { UserProfile } from '../../types';

export default function DiscoverScreen() {
  const { user, profileSyncError } = useAuth();
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [search, setSearch] = useState('');
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    return observarPerfis(
      (nextProfiles) => {
        setProfiles(nextProfiles);
        setLoading(false);
        setLoadError(false);
      },
      (error) => {
        console.error('Erro ao carregar usuários:', error);
        setLoading(false);
        setLoadError(true);
      },
    );
  }, []);

  const filteredProfiles = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR');
    return profiles.filter((profile) =>
      profile.id !== user?.uid && profile.displayName.toLocaleLowerCase('pt-BR').includes(normalizedSearch),
    );
  }, [profiles, search, user?.uid]);

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.kicker}>CONECTE-SE PELA MÚSICA</Text>
        <Text style={styles.title}>Descobrir</Text>
        <Text style={styles.subtitle}>Encontre pessoas e conheça seus diários musicais.</Text>
      </View>

      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={21} color={colors.textSecondary} />
        <TextInput
          accessibilityLabel="Buscar usuários por nome"
          style={styles.searchInput}
          placeholder="Buscar por nome"
          placeholderTextColor={colors.placeholder}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => setSearch('')}>
            <MaterialIcons name="close" size={19} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {profileSyncError ? (
        <Text style={styles.error}>Não foi possível disponibilizar seu perfil. Confira a conexão e as regras do Firestore.</Text>
      ) : null}
      <View style={styles.listHeading}>
        <Text style={styles.listTitle}>Pessoas</Text>
        {!loading && !loadError ? <Text style={styles.count}>{filteredProfiles.length} usuários</Text> : null}
      </View>

      {loading ? (
        <View style={styles.emptyState}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : loadError ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="wifi-off" size={32} color={colors.textSecondary} />
          <Text style={styles.emptyText}>Não foi possível carregar os usuários. Confira a conexão e as regras do Firestore.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProfiles}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ver diário de ${item.displayName}`}
              style={styles.userRow}
              onPress={() => setSelectedUser(item)}
            >
              <MaterialIcons name="account-circle" size={48} color={colors.primary} />
              <View style={styles.userInfo}>
                <Text style={styles.userName} numberOfLines={1}>{item.displayName}</Text>
                <Text style={styles.userHint}>Ver diário musical</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
            </Pressable>
          )}
          ListEmptyComponent={(
            <View style={styles.emptyState}>
              <MaterialIcons name="people-outline" size={32} color={colors.textSecondary} />
              <Text style={styles.emptyText}>{search.trim() ? 'Nenhum usuário encontrado.' : 'Nenhum outro usuário disponível ainda.'}</Text>
            </View>
          )}
        />
      )}
      {selectedUser ? <UserDiaryModal user={selectedUser} onClose={() => setSelectedUser(null)} /> : null}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    heading: { paddingHorizontal: 22, paddingTop: 22, paddingBottom: 17 },
    kicker: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
    title: { color: colors.text, fontSize: 33, fontWeight: '900', marginTop: 4 },
    subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
    searchBox: {
      minHeight: 48, marginHorizontal: 22, paddingHorizontal: 12, flexDirection: 'row',
      alignItems: 'center', gap: 9, borderWidth: 1, borderColor: colors.border,
      borderRadius: 8, backgroundColor: colors.surface,
    },
    searchInput: { flex: 1, minWidth: 0, color: colors.inputText, fontSize: 14, paddingVertical: 10 },
    error: { color: colors.error, marginHorizontal: 22, marginTop: 12, fontSize: 13 },
    listHeading: {
      paddingHorizontal: 22, paddingTop: 24, paddingBottom: 8,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    },
    listTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
    count: { color: colors.textSecondary, fontSize: 12 },
    list: { paddingHorizontal: 22, paddingBottom: 24 },
    userRow: {
      minHeight: 78, flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, gap: 12,
    },
    userInfo: { flex: 1, minWidth: 0 },
    userName: { color: colors.text, fontSize: 15, fontWeight: '800' },
    userHint: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
    emptyState: { minHeight: 180, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', gap: 10 },
    emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
  });
}
