import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { Video as ExpoVideo, ResizeMode } from 'expo-av';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { COLORS, QUERY_KEYS } from '../constants';
import type { Video } from '../types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  video: Video;
  isActive: boolean;
  onUserPress: () => void;
  onCommentPress: () => void;
}

export const VideoItem: React.FC<Props> = ({
  video,
  isActive,
  onUserPress,
  onCommentPress,
}) => {
  const videoRef = useRef<ExpoVideo>(null);
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(video.is_liked);
  const [likeCount, setLikeCount] = useState(video.like_count);

  // Auto play/pause khi active thay đổi
  useEffect(() => {
    if (isActive) {
      videoRef.current?.playAsync();
    } else {
      videoRef.current?.pauseAsync();
    }
  }, [isActive]);

  // Mutation để like video
  const likeMutation = useMutation({
    mutationFn: () => apiService.likeVideo(video.id),
    onSuccess: () => {
      setIsLiked(!isLiked);
      setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.FEED] });
    },
  });

  const handleLike = () => {
    likeMutation.mutate();
  };

  return (
    <View style={styles.container}>
      <ExpoVideo
        ref={videoRef}
        source={{ uri: video.video_url }}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        isLooping
        shouldPlay={isActive}
        isMuted={false}
      />

      {/* Overlay với thông tin */}
      <View style={styles.overlay}>
        <View style={styles.sidebar}>
          {/* Avatar người đăng */}
          <TouchableOpacity onPress={onUserPress} style={styles.avatarContainer}>
            {video.user.avatar_url ? (
              <Image
                source={{ uri: video.user.avatar_url }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {video.user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Nút Like */}
          <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
            <Text style={styles.actionIcon}>{isLiked ? '❤️' : '🤍'}</Text>
            <Text style={styles.actionText}>{likeCount}</Text>
          </TouchableOpacity>

          {/* Nút Comment */}
          <TouchableOpacity onPress={onCommentPress} style={styles.actionButton}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionText}>{video.comment_count}</Text>
          </TouchableOpacity>

          {/* Views */}
          <View style={styles.actionButton}>
            <Text style={styles.actionIcon}>👁️</Text>
            <Text style={styles.actionText}>{video.view_count}</Text>
          </View>
        </View>

        {/* Thông tin video */}
        <View style={styles.info}>
          <TouchableOpacity onPress={onUserPress}>
            <Text style={styles.username}>@{video.user.username}</Text>
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={2}>
            {video.title}
          </Text>
          {video.description && (
            <Text style={styles.description} numberOfLines={2}>
              {video.description}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: COLORS.background,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
  },
  sidebar: {
    position: 'absolute',
    right: 12,
    bottom: 100,
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 24,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.text,
  },
  avatarPlaceholder: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 24,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  actionText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },
  info: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    maxWidth: SCREEN_WIDTH - 80,
  },
  username: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 15,
    marginBottom: 4,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});