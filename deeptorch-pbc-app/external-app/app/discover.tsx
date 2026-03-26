import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { api } from '../lib/api';
import { Search, ExternalLink, Zap } from '../lib/icons';

interface DiscoverArticle {
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
  source?: string;
}

// Curated placeholder topics to show when API fails
const PLACEHOLDER_ARTICLES: DiscoverArticle[] = [
  {
    title: 'The State of AI in 2026: What\'s Changed',
    description: 'A comprehensive look at how AI models have evolved and what frontiers are being explored now.',
    source: 'MIT Technology Review',
    url: 'https://technologyreview.com',
  },
  {
    title: 'Open Source AI Gains Momentum',
    description: 'Community-driven models are challenging the dominance of proprietary systems.',
    source: 'The Verge',
    url: 'https://theverge.com',
  },
  {
    title: 'How Search Is Being Reinvented',
    description: 'From keyword matching to reasoning engines — the new era of information retrieval.',
    source: 'Wired',
    url: 'https://wired.com',
  },
  {
    title: 'India\'s AI Startup Ecosystem Boom',
    description: 'Indian founders are building world-class AI products with lean teams.',
    source: 'Economic Times',
    url: 'https://economictimes.com',
  },
];

const TOPICS = ['All', 'Tech', 'Finance', 'Science', 'Sports'];

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const [articles, setArticles] = useState<DiscoverArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('All');
  const insets = useSafeAreaInsets();

  const loadArticles = useCallback(async () => {
    try {
      const topic = selectedTopic === 'All' ? '' : selectedTopic.toLowerCase();
      const data = await api.get(
        `/api/discover${topic ? `?topic=${topic}` : ''}`,
      );
      
      let items: any[] = [];
      if (Array.isArray(data)) {
        items = data;
      } else {
        items = data.articles || data.results || data.data || data.items || data.news || [];
      }
      
      setArticles(items.length > 0 ? items : PLACEHOLDER_ARTICLES);
    } catch {
      // API doesn't exist — show placeholders gracefully
      setArticles(PLACEHOLDER_ARTICLES);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedTopic]);

  useEffect(() => {
    setLoading(true);
    loadArticles();
  }, [selectedTopic]);

  const renderArticle = ({ item }: { item: DiscoverArticle }) => (
    <TouchableOpacity
      onPress={() => item.url && Linking.openURL(item.url)}
      style={[
        styles.articleCard,
        {
          borderColor: colors.border,
        },
      ]}
      activeOpacity={0.7}
    >
      {item.thumbnail ? (
        <Image
          source={{ uri: item.thumbnail }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
      ) : null}
      <View style={styles.articleContent}>
        <Text
          style={[styles.articleTitle, { color: colors.textForeground }]}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        {item.description && (
          <Text
            style={[styles.articleDesc, { color: colors.textQuiet }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        )}
        <View style={styles.articleMeta}>
          {item.source && (
            <Text style={[styles.articleSource, { color: colors.textQuiter }]}>
              {item.source}
            </Text>
          )}
          <ExternalLink size={12} color={colors.textQuiter} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderSeparator = () => (
    <View style={[styles.separator, { backgroundColor: colors.border }]} />
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 16) }]}>
      {/* Header */}
      <View style={styles.header}>
        <Zap size={22} color={colors.accent} />
        <Text style={[styles.headerTitle, { color: colors.textForeground }]}>
          Discover
        </Text>
        <TouchableOpacity style={styles.searchBtn} activeOpacity={0.7}>
          <Search size={20} color={colors.textQuiet} />
        </TouchableOpacity>
      </View>

      {/* Topic chips */}
      <View style={styles.topicsRow}>
        {TOPICS.map((topic) => {
          const isActive = selectedTopic === topic;
          return (
            <TouchableOpacity
              key={topic}
              onPress={() => setSelectedTopic(topic)}
              style={[
                styles.topicChip,
                {
                  backgroundColor: isActive ? colors.accent : colors.backgroundSubtle,
                  borderColor: isActive ? colors.accent : colors.border,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.topicText,
                  {
                    color: isActive ? '#fff' : colors.textQuiet,
                    fontWeight: isActive ? '600' : '400',
                  },
                ]}
              >
                {topic}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Articles */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={articles}
          renderItem={renderArticle}
          keyExtractor={(item, index) => item.url || String(index)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={renderSeparator}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadArticles();
              }}
              tintColor={colors.accent}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    flex: 1,
  },
  searchBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topicChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  topicText: {
    fontSize: 13,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
  },
  articleCard: {
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: 180,
  },
  articleContent: {
    padding: 16,
    gap: 6,
  },
  articleTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  articleDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  articleSource: {
    fontSize: 11,
    fontWeight: '500',
  },
});
