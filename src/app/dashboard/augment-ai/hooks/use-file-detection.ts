import { useState, useCallback } from 'react';
import { augmentAiApi } from 'src/app/api/augment-ai';

export interface DetectionState {
  results: Record<string, unknown> | null;
  imagePreview: string | null;
  analyzedImage: string | null;
  filename: string;
  isProcessing: boolean;
}

const initialState: DetectionState = {
  results: null,
  imagePreview: null,
  analyzedImage: null,
  filename: '',
  isProcessing: false,
};

export function useFileDetection() {
  const [safety, setSafety] = useState<DetectionState>(initialState);
  const [asset, setAsset] = useState<DetectionState>(initialState);
  const [lease, setLease] = useState<DetectionState>(initialState);

  const clearSafety = useCallback(() => setSafety(initialState), []);
  const clearAsset = useCallback(() => setAsset(initialState), []);
  const clearLease = useCallback(() => setLease(initialState), []);

  const processSafety = useCallback(async (file: File) => {
    setSafety(prev => ({ ...prev, isProcessing: true }));
    try {
      const result = await augmentAiApi.uploadSafety(file);

      if (result.results && result.results.length > 0) {
        const reportData = result.results[0].report;
        const fileName = result.results[0].filename;

        const baseUrl = augmentAiApi.getBaseUrl();
        const imagePath = `/UI/static/results/results_${fileName}`;
        const fullImageUrl = `${baseUrl}${imagePath}`;

        setSafety(prev => ({
          ...prev,
          results: reportData,
          filename: fileName,
          analyzedImage: fullImageUrl,
        }));

        const reader = new FileReader();
        reader.onload = e => {
          setSafety(prev => ({ ...prev, imagePreview: e.target?.result as string }));
        };
        reader.readAsDataURL(file);
      }
    } catch (err: unknown) {
      // silently handled
    } finally {
      setSafety(prev => ({ ...prev, isProcessing: false }));
    }
  }, []);

  const processAsset = useCallback(async (file: File) => {
    setAsset(prev => ({ ...prev, isProcessing: true }));
    try {
      const result = await augmentAiApi.uploadAssets(file);

      if (result.results && result.results.length > 0) {
        const extractedData = result.results[0].extracted_data;
        const fileName = result.results[0].filename;
        const resultImagePath = result.results[0].result_image_path;

        const processedImage = resultImagePath.split(/[\\/]/).pop() || '';
        const baseUrl = augmentAiApi.getBaseUrl();
        const imagePath = `/UI/static/results/${processedImage}`;
        const fullImageUrl = `${baseUrl}${imagePath}`;

        setAsset(prev => ({
          ...prev,
          results: extractedData,
          filename: fileName,
          analyzedImage: fullImageUrl,
        }));

        const reader = new FileReader();
        reader.onload = e => {
          setAsset(prev => ({ ...prev, imagePreview: e.target?.result as string }));
        };
        reader.readAsDataURL(file);
      }
    } catch (err: unknown) {
      // silently handled
    } finally {
      setAsset(prev => ({ ...prev, isProcessing: false }));
    }
  }, []);

  const processLease = useCallback(async (file: File) => {
    setLease(prev => ({ ...prev, isProcessing: true }));
    try {
      const result = await augmentAiApi.uploadLease(file);

      if (result.results && result.results.length > 0) {
        const extractedData = result.results[0].extracted_data;
        const fileName = result.results[0].filename;
        const resultImagePath = result.results[0].result_image_path;

        const processedImage = resultImagePath.split(/[\\/]/).pop() || '';
        const baseUrl = augmentAiApi.getBaseUrl();
        const imagePath = `/UI/static/results/${processedImage}`;
        const fullImageUrl = `${baseUrl}${imagePath}`;

        setLease(prev => ({
          ...prev,
          results: extractedData,
          filename: fileName,
          analyzedImage: fullImageUrl,
        }));

        const reader = new FileReader();
        reader.onload = e => {
          setLease(prev => ({ ...prev, imagePreview: e.target?.result as string }));
        };
        reader.readAsDataURL(file);
      }
    } catch (err: unknown) {
      // silently handled
    } finally {
      setLease(prev => ({ ...prev, isProcessing: false }));
    }
  }, []);

  return {
    safety, clearSafety, processSafety,
    asset, clearAsset, processAsset,
    lease, clearLease, processLease,
  };
}
