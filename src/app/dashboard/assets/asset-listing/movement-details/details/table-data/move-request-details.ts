export interface MoveRequestDetailType {
    id: number;
    hierarchy: string[];
   // lastUpdated: string[];
   // tags: string[];
    value: string | Date;
    valueMandatory: boolean;
    optionChoice: string;
    optionChoiceMandatory: boolean;
    progress: string;
    videoCount: number;
    imageCount: number;
    documentCount: number;
    audioCount: number;
    comments: string;
    status: string;
    media: string[];
    fieldType: string;
  }
  export const rows = [
    {
      id: 0,
      hierarchy: ['Details', 'Asset Picture Upon Pickup'],
    // lastUpdated: ['David Taylor'],
     // tags: [],
      value: 'Pass',
      valueMandatory: true,
      optionChoice: '-',
      optionChoiceMandatory: false,
      progress: '100',
      videoCount: 0,
      imageCount: 1,
      documentCount: 0,
      audioCount: 0,
      comments:
        'The fan unit is operational. All fans are running smoothly with no unusual noise or vibrations. Temperature and airflow are within normal operating parameters',
      status: 'completed',
      media: [
      ],
      fieldType: 'Image',
      required: 'No',
      response: '-',
    },
    {
      id: 1,
      hierarchy: ['Details', 'Asset Picture Upon Delivery'],
    // lastUpdated: ['David Taylor'],
     // tags: [],
      value: 'Pass',
      valueMandatory: true,
      optionChoice: '-',
      optionChoiceMandatory: false,
      progress: '100',
      videoCount: 0,
      imageCount: 1,
      documentCount: 0,
      audioCount: 0,
      comments:
        'The fan unit is operational. All fans are running smoothly with no unusual noise or vibrations. Temperature and airflow are within normal operating parameters',
      status: 'completed',
      media: [
      ],
      fieldType: 'Image',
      required: 'No',
      response: '-',
    },
    {
      id: 2,
      hierarchy: ['Details', 'Additional Pictures'],
    // lastUpdated: ['David Taylor'],
     // tags: [],
      value: 'Pass',
      valueMandatory: true,
      optionChoice: '-',
      optionChoiceMandatory: false,
      progress: '100',
      videoCount: 0,
      imageCount: 1,
      documentCount: 0,
      audioCount: 0,
      comments:
        'The fan unit is operational. All fans are running smoothly with no unusual noise or vibrations. Temperature and airflow are within normal operating parameters',
      status: 'completed',
      media: [
      ],
      fieldType: 'Image',
      required: 'No',
      response: '-',
    },
    {
      id: 3,
      hierarchy: ['Details', 'Delivery Barcode'],
    // lastUpdated: ['David Taylor'],
     // tags: [],
      value: 'Pass',
      valueMandatory: true,
      optionChoice: '-',
      optionChoiceMandatory: false,
      progress: '100',
      videoCount: 0,
      imageCount: 1,
      documentCount: 0,
      audioCount: 0,
      comments:
        'The fan unit is operational. All fans are running smoothly with no unusual noise or vibrations. Temperature and airflow are within normal operating parameters',
      status: 'completed',
      media: [
        '/assets/assetManagement/mediaFolder/Barcode Scanning Image.png',
      ],
      fieldType: 'Barcode',
      required: 'Yes',
      response: '',
    },
  ]