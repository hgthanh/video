import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { COLORS, QUERY_KEYS } from '../constants';
import type {
  UserProfileScreenNavigationProp,
  UserProfileScreenRouteProp,
} from '../navigation/types';

interface Props {
  navigation: UserProfileScreenNavigationProp;
  route: UserProfileScreenRouteProp;
}

export const UserProfileScreen: React.FC<Props> = ({ route }) => {
  const { userId } = route.params;
  const queryClient = useQueryClient();
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Query user profile
  const { data: user, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.USER_PROFILE, userId],
    queryFn: () => apiService.getUserProfile(userId),
  });

  // Mutation để subscribe
  const subscribeMutation = useMutation({
    mutationFn: () =>
      isSubscribed
        ? apiService.unsubscribeUser(userId)
        : apiService.subscribeUser(userId),
    onSuccess: () => {
      setIsSubscribed(!isSubscribed);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER_PROFILE, userId] });
    },
  });

  const handleSubscribe = () => {
    subscribeMutation.mutate();
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Không tìm thấy người dùng</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {/* Avatar */}
        {user.avatar_url ? (
          <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        {/* Tên & Username */}
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.username}>@{user.username}</Text>

        {/* Bio */}
        {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user.video_count}</Text>
            <Text style={styles.statLabel}>Video</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user.subscriber_count}</Text>
            <Text style={styles.statLabel}>Người theo dõi</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user.total_views}</Text>
            <Text style={styles.statLabel}>Lượt xem</Text>
          </View>
        </View>

        {/* Subscribe Button */}
        <TouchableOpacity
          style={[
            styles.subscribeButton,
            isSubscribed && styles.subscribedButton,
          ]}
          onPress={handleSubscribe}
          disabled={subscribeMutation.isPending}
        >
          {subscribeMutation.isPending ? (
            <ActivityIndicator
              size="small"
              color={isSubscribed ? COLORS.primary : COLORS.text}
            />
          ) : (
            <Text
              style={[
                styles.subscribeText,
                isSubscribed && styles.subscribedText,
              ]}
            >
              {isSubscribed ? 'Đang theo dõi' : 'Theo dõi'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Social Links */}
        {user.social_links && (
          <View style={styles.socialLinks}>
            {user.social_links.facebook && (
              <TouchableOpacity style={styles.socialButton}>
                <Text style={styles.socialIcon}>📘</Text>
              </TouchableOpacity>
            )}
            {user.social_links.twitter && (
              <TouchableOpacity style={styles.socialButton}>
                <Text style={styles.socialIcon}>🐦</Text>
              </TouchableOpacity>
            )}
            {user.social_links.instagram && (
              <TouchableOpacity style={styles.socialButton}>
                <Text style={styles.socialIcon}>📷</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Video Grid */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Video</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🎬</Text>
          <Text style={styles.emptyText}>Chưa có video nào</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  errorText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  avatarPlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 40,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  username: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  bio: {
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 24,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  subscribeButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 48,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 150,
    alignItems: 'center',
    marginBottom: 16,
  },
  subscribedButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  subscribeText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  subscribedText: {
    color: COLORS.primary,
  },
  socialLinks: {
    flexDirection: 'row',
  },
  socialButton: {
    marginHorizontal: 8,
  },
  socialIcon: {
    fontSize: 32,
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});