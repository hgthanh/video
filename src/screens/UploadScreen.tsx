import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import { COLORS, QUERY_KEYS } from '../constants';

export const UploadScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Chọn video từ thư viện
  const pickVideo = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Lỗi', 'Cần cấp quyền truy cập thư viện ảnh');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setVideoUri(asset.uri);
        
        // Lấy duration từ asset nếu có
        if (asset.duration) {
          setVideoDuration(Math.floor(asset.duration / 1000));
        }
      }
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Lỗi', 'Không thể chọn video');
    }
  };

  // Mutation để upload video
  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!videoUri || !title) {
        throw new Error('Thiếu thông tin');
      }

      setIsUploading(true);
      setUploadProgress(0);

      try {
        // Bước 1: Lấy signature từ server
        const signature = await apiService.getUploadSignature();
        setUploadProgress(10);

        // Bước 2: Upload lên Cloudinary
        const cloudinaryResponse = await apiService.uploadToCloudinary(
          signature.upload_url,
          signature.upload_params,
          videoUri,
          (progress) => {
            setUploadProgress(10 + (progress * 0.7)); // 10-80%
          }
        );
        
        setUploadProgress(85);

        // Bước 3: Tạo video record trên server
        const videoData = await apiService.createVideo({
          cloudinary_url: cloudinaryResponse.secure_url,
          cloudinary_public_id: cloudinaryResponse.public_id,
          title,
          description,
          duration: videoDuration || Math.floor(cloudinaryResponse.duration || 0),
        });

        setUploadProgress(100);
        return videoData;
      } finally {
        setIsUploading(false);
      }
    },
    onSuccess: () => {
      Alert.alert('Thành công', 'Video đã được đăng tải!');
      // Reset form
      setVideoUri(null);
      setTitle('');
      setDescription('');
      setUploadProgress(0);
      // Invalidate feed để reload
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.FEED] });
    },
    onError: (error: any) => {
      const message = error.message || 'Không thể tải lên video';
      Alert.alert('Lỗi', message);
      setUploadProgress(0);
    },
  });

  const handleUpload = () => {
    if (!videoUri) {
      Alert.alert('Lỗi', 'Vui lòng chọn video');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tiêu đề');
      return;
    }

    uploadMutation.mutate();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Đăng tải video</Text>

      {/* Video preview */}
      {videoUri ? (
        <View style={styles.previewContainer}>
          <Video
            source={{ uri: videoUri }}
            style={styles.videoPreview}
            useNativeControls
            resizeMode="contain"
            isLooping
          />
          <TouchableOpacity
            style={styles.changeButton}
            onPress={pickVideo}
            disabled={isUploading}
          >
            <Text style={styles.changeButtonText}>Chọn video khác</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.selectButton} onPress={pickVideo}>
          <Text style={styles.selectIcon}>📹</Text>
          <Text style={styles.selectText}>Chọn video từ thư viện</Text>
        </TouchableOpacity>
      )}

      {/* Form nhập thông tin */}
      {videoUri && (
        <View style={styles.form}>
          <Text style={styles.label}>Tiêu đề *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập tiêu đề video"
            placeholderTextColor={COLORS.textSecondary}
            value={title}
            onChangeText={setTitle}
            editable={!isUploading}
          />

          <Text style={styles.label}>Mô tả</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả về video của bạn..."
            placeholderTextColor={COLORS.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            editable={!isUploading}
          />

          {/* Progress Bar */}
          {isUploading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${uploadProgress}%` }]}
                />
              </View>
              <Text style={styles.progressText}>{Math.round(uploadProgress)}%</Text>
            </View>
          )}

          {/* Upload Button */}
          <TouchableOpacity
            style={[styles.uploadButton, isUploading && styles.buttonDisabled]}
            onPress={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? (
              <ActivityIndicator color={COLORS.text} />
            ) : (
              <Text style={styles.uploadButtonText}>Đăng tải</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 24,
  },
  selectButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  selectIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  selectText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    marginBottom: 24,
  },
  videoPreview: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  changeButton: {
    marginTop: 12,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    alignItems: 'center',
  },
  changeButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  form: {
    marginTop: 8,
  },
  label: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  progressText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  uploadButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
});