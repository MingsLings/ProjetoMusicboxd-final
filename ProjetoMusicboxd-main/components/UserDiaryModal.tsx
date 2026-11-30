import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ThemeColors } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { observarDiarioMusical } from '../services/musicDiary';
import { MusicLog, UserProfile } from '../types';

export function UserDiaryModal({ user, onClose }: { user: UserProfile; onClose: () => void }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [logs, setLogs] = useState<MusicLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLogs([]);
    setLoading(true);
    setLoadError(false);
    return observarDiarioMusical(user.id, (nextLogs) => {
      setLogs(nextLogs);
      setLoading(false);
    }, (error) => {
      console.error('Erro ao carregar diário do usuário:', error);
      setLoadError(true);
      setLoading(false);
    });
  }, [user.id]);

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.kicker}>DIÁRIO MUSICAL</Text>
              <Text style={styles.title} numberOfLines={2}>{user.displayName}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar diário" onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>
          {loading ? (
            <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
          ) : loadError ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>Não foi possível carregar este diário. Confira a conexão e as regras do Firestore.</Text>
            </View>
          ) : (
            <FlatList
              data={logs}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>Este usuário ainda não registrou músicas.</Text></View>}
              renderItem={({ item }) => (
                <View style={styles.logRow}>
                  <View style={styles.album}>
                    {item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.album} /> : (
                      <MaterialIcons name="music-note" size={25} color={colors.primary} />
                    )}
                  </View>
                  <View style={styles.logContent}>
                    <Text style={styles.trackTitle}>{item.title}</Text>
                    <Text style={styles.artist}>{item.artist}</Text>
                    <View style={styles.meta}>
                      <View style={styles.stars}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <MaterialIcons key={star} name={star <= item.rating ? 'star' : 'star-border'} size={16} color={star <= item.rating ? '#F5B942' : colors.border} />
                        ))}
                      </View>
                      <Text style={styles.date}>{item.listenedAt.toLocaleDateString('pt-BR')}</Text>
                    </View>
                    {item.review ? <Text style={styles.review}>{item.review}</Text> : null}
                  </View>
                </View>
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
    sheet: { height: '85%', backgroundColor: colors.background, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 22, borderBottomWidth: 1, borderBottomColor: colors.border },
    headerText: { flex: 1, minWidth: 0 },
    kicker: { color: colors.primary, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
    title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
    closeButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    center: { minHeight: 180, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
    emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
    list: { paddingHorizontal: 22, paddingBottom: 26 },
    logRow: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, gap: 13 },
    album: { width: 50, height: 50, borderRadius: 7, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
    logContent: { flex: 1, minWidth: 0 },
    trackTitle: { color: colors.text, fontSize: 15, fontWeight: '800' },
    artist: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
    stars: { flexDirection: 'row', gap: 1 },
    date: { color: colors.textSecondary, fontSize: 11 },
    review: { color: colors.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 8 },
  });
}
