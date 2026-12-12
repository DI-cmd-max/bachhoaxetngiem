export type InstrumentPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

// Supplied by the site owner in this conversation. Keep the original files intact.
export const instrumentPhotos: Record<string, InstrumentPhoto> = {
  au680: {
    src: '/images/instruments/au680.png', width: 1200, height: 1128,
    alt: 'Máy sinh hoá Beckman Coulter AU680',
    caption: 'Beckman Coulter AU680.',
  },
  'cobas-e-801': {
    src: '/images/instruments/cobas-8000-e801.png', width: 1920, height: 480,
    alt: 'Hệ thống Roche cobas 8000 với mô-đun cobas e 801 ở ngoài cùng bên phải',
    caption: 'Hệ thống cobas 8000; mô-đun cobas e 801 nằm ngoài cùng bên phải.',
  },
  'alinity-i': {
    src: '/images/instruments/alinity-i.png', width: 554, height: 554,
    alt: 'Máy miễn dịch Abbott Alinity i',
    caption: 'Abbott Alinity i.',
  },
  atellica: {
    src: '/images/instruments/atellica-im.png', width: 1408, height: 1056,
    alt: 'Siemens Healthineers Atellica Solution với mô-đun miễn dịch IM',
    caption: 'Atellica Solution · cấu hình miễn dịch IM.',
  },
  'bc-6800': {
    src: '/images/instruments/mindray-bc-6800.png', width: 259, height: 194,
    alt: 'Máy huyết học Mindray BC-6800',
    caption: 'Mindray BC-6800.',
  },
  dxh: {
    src: '/images/instruments/dxh-600.png', width: 246, height: 480,
    alt: 'Máy huyết học Beckman Coulter DxH 600',
    caption: 'Beckman Coulter DxH 600.',
  },
};
