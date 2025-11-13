import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from 'react-native';
import { Video } from 'expo-av';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { apiService } from '../services/api';
import { COLORS, QUERY_KEYS } from '../constants';
import type { Comment } from '../types';
import type {
  VideoDetailScreenNavigationProp,
  VideoDetailScreenRouteProp,
} from '../navigation/types';

interface Props {
  navigation: VideoDetailScreenNavigationProp;
  route: VideoDetailScreenRouteProp;
}

export const VideoDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { videoId } = route.params;
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');

  // Query video detail
  const { data: video, isLoading: videoLoading } = useQuery({
    queryKey: [QUERY_KEYS.VIDEO_DETAIL, videoId],
    queryFn: () => apiService.getVideoDetail(videoId),
  });

  // Query comments
  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: [QUERY_KEYS.COMMENTS, videoId],
    queryFn: () => apiService.getComments(videoId),
  });

  // Mutation để đăng comment
  const commentMutation = useMutation({
    mutationFn: (text: string) =>
      apiService.createComment(videoId, { comment_text: text }),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COMMENTS, videoId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.VIDEO_DETAIL, videoId] });
    },
  });

  const handlePostComment = () => {
    if (commentText.trim()) {
      commentMutation.mutate(commentText);
    }
  };

  const renderComment = ({ item }: { item: Comment }) => (
    <View style={styles.commentItem}>
      <TouchableOpacity
        onPress={() => navigation.navigate('UserProfile', { userId: item.user_id })}
      >
        {item.user.avatar_url ? (
          <Image
            source={{ uri: item.user.avatar_url }}
            style={styles.commentAvatar}
          />
        ) : (
          <View style={[styles.commentAvatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {item.user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </TouchableOpacity>
      <View style={styles.commentContent}>
        <TouchableOpacity
          onPress={() => navigation.navigate('UserProfile', { userId: item.user_id })}
        >
          <Text style={styles.commentUsername}>{item.user.username}</Text>
        </TouchableOpacity>
        <Text style={styles.commentText}>{item.comment_text}</Text>
        <Text style={styles.commentTime}>
          {format(new Date(item.created_at), 'PPp', { locale: vi })}
        </Text>
      </View>
    </View>
  );

  if (videoLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!video) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Không tìm thấy video</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <ScrollView style={styles.scrollView}>
        {/* Video Player */}
        <Video
          source={{ uri: video.video_url }}
          style={styles.video}
          useNativeControls
          resizeMode="contain"
          shouldPlay
        />

        {/* Video Info */}
        <View style={styles.info}>
          <Text style={styles.title}>{video.title}</Text>
          <View style={styles.meta}>
            <Text style={styles.metaText}>
              {video.view_count} lượt xem • {format(new Date(video.created_at), 'PPP', { locale: vi })}
            </Text>
          </View>

          {/* User Info */}
          <TouchableOpacity
            style={styles.userContainer}
            onPress={() => navigation.navigate('UserProfile', { userId: video.user_id })}
          >
            {video.user.avatar_url ? (
              <Image
                source={{ uri: video.user.avatar_url }}
                style={styles.userAvatar}
              />
            ) : (
              <View style={[styles.userAvatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {video.user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{video.user.name}</Text>
              <Text style={styles.userUsername}>@{video.user.username}</Text>
            </View>
          </TouchableOpacity>

          {/* Description */}
          {video.description && (
            <View style={styles.description}>
              <Text style={styles.descriptionText}>{video.description}</Text>
            </View>
          )}

          {/* Stats */}
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>❤️</Text>
              <Text style={styles.statText}>{video.like_count}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>💬</Text>
              <Text style={styles.statText}>{video.comment_count}</Text>
            </View>
          </View>
        </View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>
            Bình luận ({commentsData?.data.length || 0})
          </Text>
          
          {commentsLoading ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={commentsData?.data || []}
              renderItem={renderComment}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              ListEmptyComponent={
                <Text style={styles.emptyComments}>
                  Chưa có bình luận nào. Hãy là người đầu tiên!
                </Text>
              }
            />
          )}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.commentInput}>
        <TextInput
          style={styles.input}
          placeholder="Viết bình luận..."
          placeholderTextColor={COLORS.textSecondary}
          value={commentText}
          onChangeText={setCommentText}
          multiline
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            !commentText.trim() && styles.sendButtonDisabled,
          ]}
          onPress={handlePostComment}
          disabled={!commentText.trim() || commentMutation.isPending}
        >
          {commentMutation.isPending ? (
            <ActivityIndicator size="small" color={COLORS.text} />
          ) : (
            <Text style={styles.sendIcon}>➤</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  scrollView: {
    flex: 1,
  },
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surface,
  },
  info: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  meta: {
    marginBottom: 16,
  },
  metaText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarPlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  userUsername: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  description: {
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  stats: {
    flexDirection: 'row',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  statIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  statText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  commentsSection: {
    padding: 16,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  commentText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
    lineHeight: 20,
  },
  commentTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyComments: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 14,
    paddingVertical: 24,
  },
  commentInput: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendIcon: {
    fontSize: 20,
    color: COLORS.text,
  },
});