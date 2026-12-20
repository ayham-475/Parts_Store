import { UserSavedRoom } from '../types';

export const DEFAULT_SAVED_ROOMS: UserSavedRoom[] = [
  {
    id: 'room-demo-1',
    nickname: 'صالة المعيشة الرئيسية',
    roomType: 'living',
    widthCm: 600,
    lengthCm: 450,
    heightCm: 310,
    style: 'مودرن إيطالي',
    isDefault: true,
  },
  {
    id: 'room-demo-2',
    nickname: 'غرفة النوم الماستر',
    roomType: 'bedroom',
    widthCm: 480,
    lengthCm: 420,
    heightCm: 300,
    style: 'مودرن دافئ',
  },
  {
    id: 'room-demo-3',
    nickname: 'المجلس الرسمي للضيوف',
    roomType: 'majlis',
    widthCm: 720,
    lengthCm: 520,
    heightCm: 340,
    style: 'عربي معاصر',
  },
];
