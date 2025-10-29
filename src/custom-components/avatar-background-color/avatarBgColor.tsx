export interface AvatarBackgroundColor {
  id: number|string;
  color: string;
  lighterColor: string;
}

export const bgColor: AvatarBackgroundColor[] = [
  { id: 1, color: '#FFDDC1', lighterColor: '#FFE8D3' }, // Peach
  { id: 2, color: '#F9EBB2', lighterColor: '#FBF3C3' }, // Light Yellow
  { id: 3, color: '#FFD1DC', lighterColor: '#FFE5E8' }, // Light Pink
  { id: 4, color: '#C9E4E7', lighterColor: '#D3EBEC' }, // Pale Turquoise
  { id: 5, color: '#D4A5A5', lighterColor: '#DDB3B3' }, // Light Pink
  { id: 6, color: '#F2D7D5', lighterColor: '#F7E0E7' }, // Pale Rose
  { id: 7, color: '#FFE5B4', lighterColor: '#FFF0C1' }, // Moccasin
  { id: 8, color: '#B5EAD7', lighterColor: '#C3F0E1' }, // Mint Green
  { id: 9, color: '#FFDAC1', lighterColor: '#FFE8D3' }, // Apricot
  { id: 10, color: '#B5D8EB', lighterColor: '#C3E2F4' }, // Powder Blue
  { id: 11, color: '#F0E68C', lighterColor: '#F6F1A1' }, // Khaki
  { id: 12, color: '#FFC3A0', lighterColor: '#FFD0B3' }, // Light Salmon
  { id: 13, color: '#D8A48F', lighterColor: '#E2B6A2' }, // Dusty Rose
  { id: 14, color: '#ADD8E6', lighterColor: '#B7E5F0' }, // Light Blue
  { id: 15, color: '#FFE4E1', lighterColor: '#FFECEE' }, // Misty Rose
  { id: 16, color: '#98FB98', lighterColor: '#A4FCA6' }, // Pale Green
  { id: 17, color: '#FFDAB9', lighterColor: '#FFE5C9' }, // Peachpuff
  { id: 18, color: '#FFB6C1', lighterColor: '#FFC3AF' }, // Light Pink
  { id: 19, color: '#87CEEB', lighterColor: '#9FD6F2' }, // Sky Blue
  { id: 20, color: '#FFA07A', lighterColor: '#FFBAA3' }, // Light Salmon
  { id: 21, color: '#D8BFD8', lighterColor: '#E2C8E0' }, // Thistle
  { id: 22, color: '#DDA0DD', lighterColor: '#E8BCE8' }, // Plum
  { id: 23, color: '#FF6347', lighterColor: '#FF7861' }, // Tomato
  { id: 24, color: '#87CEFA', lighterColor: '#9FD6F2' }, // Light Sky Blue
  { id: 25, color: '#B0E0E6', lighterColor: '#BCE8F2' }, // Powder Blue
];

export const getRandomColor = () => {
  const randomIndex = Math.floor(Math.random() * bgColor.length);
  return bgColor[randomIndex].lighterColor;
};

export const getColorByIndex = (index: number) => {
  const validIndex = index % bgColor.length;
  return bgColor[validIndex].color;
};

export const getLighterColorByIndex = (index: number) => {
  const validIndex = index % bgColor.length;
  return bgColor[validIndex].lighterColor;
};
