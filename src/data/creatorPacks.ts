export interface CreatorPackTrack {
  id: string;
  title: string;
  previewUrl: string;
}

export interface CreatorPack {
  id: string;
  name: string;
  price: number;
  coverUrl: string;
  creemUrl: string;
  subtitle: string;
  tracks: CreatorPackTrack[];
}

export const CREATOR_PACK_SUBTITLE =
  'ROYALTY-FREE MUSIC FOR VIDEOS - WAV - INSTANT DOWNLOAD';

export const CREATOR_PACKS: CreatorPack[] = [
  {
    id: 'pack-calm',
    name: 'CALM',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/calmmusic%20for%20video.jpg',
    creemUrl: 'https://www.creem.io/product/prod_7AUHy9fDXMZicMw08qwMOZ',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'calm-1',
        title: 'The world is still awake',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20instrumental).mp3',
      },
      {
        id: 'calm-2',
        title: 'When the light go down',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(instrumental).mp3',
      },
      {
        id: 'calm-3',
        title: 'Under the same stars',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(instrumental).mp3',
      },
      {
        id: 'calm-4',
        title: "When you're in my arms",
        previewUrl:
          "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms(instrumental).mp3",
      },
      {
        id: 'calm-5',
        title: 'Somewhere we belong',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-cinema-western',
    name: 'CINEMA WESTERN',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/cinema%20western%20music.jpg',
    creemUrl: 'https://www.creem.io/product/prod_4bjAMksRVmI1Fs7m71bWN',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'western-1',
        title: 'Where the dust meet the sky',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Where%20the%20dust%20meet%20the%20sky%20(%20instrumental).mp3',
      },
      {
        id: 'western-2',
        title: 'The last man standing',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(instrumental).mp3',
      },
      {
        id: 'western-3',
        title: 'Run until the morning',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning(instrumental).mp3',
      },
      {
        id: 'western-4',
        title: 'No way back',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(instrumental).mp3',
      },
      {
        id: 'western-5',
        title: 'Dust on my boots',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots%20(instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-party-dance',
    name: 'PARTY DANCE',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/party%20dance%20music.jpg',
    creemUrl: 'https://www.creem.io/product/prod_7R4leoKAl50Cq2q02gRoRg',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'party-1',
        title: 'Runaway light',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(instrumental).mp3',
      },
      {
        id: 'party-2',
        title: 'Forever starts tonight',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(instrumental).mp3',
      },
      {
        id: 'party-3',
        title: 'Golden skies',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20skies%20(%20instrumental).mp3',
      },
      {
        id: 'party-4',
        title: 'Electric heart',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20hearts(%20instrumental).mp3',
      },
      {
        id: 'party-5',
        title: 'Electric tonight',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20tonight%20(instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-motivation',
    name: 'MOTIVATION',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/motivation%20music.jpg',
    creemUrl: 'https://www.creem.io/payment/prod_It4mLX2Sg7MBfDJzU1GW7',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'motivation-1',
        title: 'Nothing can stop us',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(instrumental).mp3',
      },
      {
        id: 'motivation-2',
        title: 'Into the wild',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Into%20the%20wild%20(%20instrumental).mp3',
      },
      {
        id: 'motivation-3',
        title: 'Chasing the horizon',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Chasing%20the%20horizon%20(%20instrumental).mp3',
      },
      {
        id: 'motivation-4',
        title: "On guette l'horizon",
        previewUrl:
          "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon%20(instrumental).mp3",
      },
      {
        id: 'motivation-5',
        title: 'Born for the ride',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Born%20for%20the%20ride%20(%20instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-love-romantic',
    name: 'LOVE ROMANTIC',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/love%20ramantic%20music.jpg',
    creemUrl: 'https://www.creem.io/product/prod_5wC8zugOD3A06uDtsKXTHo',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'love-1',
        title: 'Best part of my day',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(instrumental).mp3',
      },
      {
        id: 'love-2',
        title: 'Dancing into your heart',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart(%20instrumental).mp3',
      },
      {
        id: 'love-3',
        title: 'Love found us dancing',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing%20(instrumental).mp3',
      },
      {
        id: 'love-4',
        title: 'Tonight feel like forever',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20instrumental).mp3',
      },
      {
        id: 'love-5',
        title: 'I still feel you',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-happy-pop',
    name: 'HAPPY POP',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/happy%20pop%20music.jpg',
    creemUrl: 'https://www.creem.io/payment/prod_5jciJF4opQhO74oHUcEesC',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'happy-1',
        title: 'Make our own sunshine',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20instrumental).mp3',
      },
      {
        id: 'happy-2',
        title: 'Monday feel like Friday',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20instrumental).mp3',
      },
      {
        id: 'happy-3',
        title: 'One more song',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20instrumental).mp3',
      },
      {
        id: 'happy-4',
        title: 'We own this night',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night%20(%20instrumental).mp3',
      },
      {
        id: 'happy-5',
        title: 'Every little thing',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-night-drive',
    name: 'NIGHT DRIVE',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/night%20drive%20music.jpg',
    creemUrl: 'https://www.creem.io/payment/prod_2gx5ApYiCX5mjeSBNndIc7',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'nightdrive-1',
        title: 'Drive me home tonight',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20instrumental).mp3',
      },
      {
        id: 'nightdrive-2',
        title: 'Under the city lights',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(instrumental).mp3',
      },
      {
        id: 'nightdrive-3',
        title: 'Love looks good on us',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us%20(instrumental).mp3',
      },
      {
        id: 'nightdrive-4',
        title: 'You turned my world around',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(%20instrumental).mp3',
      },
      {
        id: 'nightdrive-5',
        title: 'What the road took',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20road%20took(intrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-neon-night',
    name: 'NEON NIGHT',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/neon-night%20music.jpg',
    creemUrl: 'https://www.creem.io/payment/prod_6If2kMp57EwCp0pEEXU2W5',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'neon-1',
        title: 'City after dark',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(instrumental).mp3',
      },
      {
        id: 'neon-2',
        title: 'Lost in the lights',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20lights%20(%20instrumental).mp3',
      },
      {
        id: 'neon-3',
        title: 'No sleep tonight',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20instrumental).mp3',
      },
      {
        id: 'neon-4',
        title: 'After the last dance',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(instrumental).mp3',
      },
      {
        id: 'neon-5',
        title: 'Where love leads',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(instrumental).mp3',
      },
    ],
  },
  {
    id: 'pack-fire-power',
    name: 'FIRE POWER',
    price: 50,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/fire%20power%20music.jpg',
    creemUrl: 'https://www.creem.io/payment/prod_333vsMD0Zg8IEEK076elza',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'fire-1',
        title: 'Back to the fire',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(instrumental).mp3',
      },
      {
        id: 'fire-2',
        title: 'Fire in the night',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night(%20instrumental).mp3',
      },
      {
        id: 'fire-3',
        title: 'Ashes on the highway',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(instrumental).mp3',
      },
      {
        id: 'fire-4',
        title: 'After the storm',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(instrumental).mp3',
      },
      {
        id: 'fire-5',
        title: 'Instrumental',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/instrumental.mp3',
      },
    ],
  },
  {
    id: 'pack-velvet-road',
    name: 'VELVET ROAD',
    price: 40,
    coverUrl:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/4velvet%20road.jpg',
    creemUrl: 'https://www.creem.io/payment/prod_7G4Mh8MA48YvrU7EG3rnUi',
    subtitle: CREATOR_PACK_SUBTITLE,
    tracks: [
      {
        id: 'velvet-1',
        title: 'Where the road ends',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(instrumental).mp3',
      },
      {
        id: 'velvet-2',
        title: 'Velvet signals',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(instrumental).mp3',
      },
      {
        id: 'velvet-3',
        title: 'Beyond the city lights',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Beyond%20the%20city%20lights%20(%20instrumental).mp3',
      },
      {
        id: 'velvet-4',
        title: 'Dardih chawi',
        previewUrl:
          'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3',
      },
    ],
  },
];
