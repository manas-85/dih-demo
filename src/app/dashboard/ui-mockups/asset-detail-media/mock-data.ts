export type MockMediaType = 'Image' | 'Document' | 'Video';

export interface MockMediaItem {
  id: string;
  fileName: string;
  fileTypeDisplay: MockMediaType;
  fieldName: string;
  uploadedByName: string;
  createdAt: string;
  formattedSize: string;
  downloadUrl: string;
  previewUrl: string;
}

const uploaders = [
  'Aisha Khan',
  'Noah Carter',
  'Liam Patel',
  'Mia Thompson',
  'Olivia Rivera',
  'Ethan Brooks',
];

const fields = ['Inspection Photo', 'Work Order Attachment', 'Safety Proof', 'Verification Doc', 'Status Recording'];

const imagePreview =
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=60';
const videoPreview =
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=60';
const docPreview = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

const formatSize = (index: number): string => {
  if (index % 7 === 0) return '0 KB';
  if (index % 5 === 0) return `${(index % 19) + 1} MB`;
  return `${(index % 900) + 100} KB`;
};

const buildItem = (index: number): MockMediaItem => {
  const t = index % 3;
  const mediaType: MockMediaType = t === 0 ? 'Image' : t === 1 ? 'Document' : 'Video';
  const uploader = uploaders[index % uploaders.length];
  const date = new Date(2025, index % 12, (index % 28) + 1, index % 24, (index * 7) % 60, 0);
  const longName =
    index % 41 === 0
      ? `Very long media title to verify overflow behavior in cards and grid row ${index} with extra descriptor content`
      : '';
  const fileBase = longName || `Asset file ${index + 1}`;
  const extension = mediaType === 'Image' ? 'jpg' : mediaType === 'Video' ? 'mp4' : 'pdf';

  return {
    id: `mock-media-${index + 1}`,
    fileName: `${fileBase}.${extension}`,
    fileTypeDisplay: mediaType,
    fieldName: fields[index % fields.length],
    uploadedByName: uploader,
    createdAt: date.toISOString(),
    formattedSize: formatSize(index),
    downloadUrl: mediaType === 'Image' ? imagePreview : mediaType === 'Video' ? videoPreview : docPreview,
    previewUrl: mediaType === 'Image' ? imagePreview : mediaType === 'Video' ? videoPreview : docPreview,
  };
};

export const mockAssetMediaData: MockMediaItem[] = Array.from({ length: 260 }, (_, index) => buildItem(index));
